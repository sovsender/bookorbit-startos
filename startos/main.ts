import { mkdir, writeFile } from 'node:fs/promises'
import { primaryUrl } from './actions/setPrimaryUrl'
import { store } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  dbName,
  dbUser,
  localApi,
  rootCaPath,
  sharedVolumePath,
  sharedVolumesDir,
  uiPort,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting BookOrbit!'))

  // The primary URL is left out: `bestUsable` below follows it.
  const secrets = await store
    .read(({ primaryUrl, ...secrets }) => secrets)
    .const(effects)
  if (
    !secrets?.dbPassword ||
    !secrets.jwtSecret ||
    !secrets.setupToken ||
    !secrets.emailKey ||
    !secrets.migrationKey ||
    !secrets.bookRequestKey ||
    !secrets.aiKey
  ) {
    throw new Error('BookOrbit secrets are missing from store.json')
  }

  const url = await primaryUrl.bestUsable(effects).const()
  const appUrl = url ? new URL(url).origin : null

  const postgresSub = sdk.SubContainer.of(
    effects,
    { imageId: 'postgres' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.db,
      subpath: null,
      mountpoint: '/var/lib/postgresql',
      readonly: false,
    }),
    'postgres-sub',
  )
  const bookorbitSub = sdk.SubContainer.of(
    effects,
    { imageId: 'bookorbit' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.main,
      subpath: null,
      mountpoint: '/data',
      readonly: false,
    }),
    'bookorbit-sub',
  )

  // Lets BookOrbit reach other services on this server over HTTPS.
  const rootfs = await bookorbitSub.rootfs
  await writeFile(`${rootfs}${rootCaPath}`, await sdk.getRootCa(effects))
  // The folder picker starts here, so it must exist before a volume is granted.
  await mkdir(`${rootfs}${sharedVolumesDir}`, { recursive: true })

  // Granting, revoking, renaming or changing a shared volume re-runs main.
  const granted = await sdk.getSharedVolumes(effects).const()
  const available: string[] = []
  const unavailable: string[] = []
  for (const { id, name, readonly } of granted) {
    const outcome = await bookorbitSub.tryMountSharedVolume({
      id,
      mountpoint: sharedVolumePath(name),
      readonly,
    })
    ;(outcome.kind === 'mounted' ? available : unavailable).push(name)
  }

  return sdk.Daemons.of(effects)
    .addDaemon('postgres', {
      subcontainer: postgresSub,
      exec: {
        command: sdk.useEntrypoint(['-c', 'listen_addresses=127.0.0.1']),
        env: {
          POSTGRES_USER: dbUser,
          POSTGRES_DB: dbName,
          POSTGRES_PASSWORD: secrets.dbPassword,
        },
      },
      ready: {
        display: null,
        fn: async () => {
          const { exitCode } = await postgresSub.exec([
            'pg_isready',
            '-q',
            '-h',
            '127.0.0.1',
            '-U',
            dbUser,
            '-d',
            dbName,
          ])
          return exitCode === 0
            ? { result: 'success', message: null }
            : { result: 'loading', message: '' }
        },
      },
      requires: [],
    })
    .addDaemon('primary', {
      subcontainer: bookorbitSub,
      exec: {
        command: sdk.useEntrypoint(),
        runAsInit: true,
        env: {
          HOST: '::',
          PORT: String(uiPort),
          POSTGRES_HOST: '127.0.0.1',
          POSTGRES_PORT: '5432',
          POSTGRES_USER: dbUser,
          POSTGRES_PASSWORD: secrets.dbPassword,
          POSTGRES_DB: dbName,
          JWT_SECRET: secrets.jwtSecret,
          SETUP_BOOTSTRAP_TOKEN: secrets.setupToken,
          EMAIL_ENCRYPTION_KEY: secrets.emailKey,
          MIGRATION_ENCRYPTION_KEY: secrets.migrationKey,
          BOOK_REQUEST_ENCRYPTION_KEY: secrets.bookRequestKey,
          AI_ENCRYPTION_KEY: secrets.aiKey,
          LIBRARY_BROWSE_ROOT: sharedVolumesDir,
          MIGRATION_IMPORT_ROOT: sharedVolumesDir,
          // A sign-on provider on this server resolves to a private address.
          OIDC_ALLOW_LOCAL_ISSUERS: 'true',
          NODE_EXTRA_CA_CERTS: rootCaPath,
          ...(appUrl ? { APP_URL: appUrl, CLIENT_URL: appUrl } : {}),
        },
      },
      ready: {
        display: i18n('Web Interface'),
        // Covers database migrations on the first start after an update.
        gracePeriod: 120_000,
        fn: () =>
          sdk.healthCheck.checkWebUrl(effects, `${localApi}/health`, {
            successMessage: i18n('The web interface is ready'),
            errorMessage: i18n('The web interface is not ready'),
          }),
      },
      requires: ['postgres'],
    })
    .addHealthCheck('shared-volumes', {
      ready: {
        display: i18n('Shared Volumes'),
        gracePeriod: 0,
        trigger: sdk.trigger.onceTrigger,
        fn: () => {
          if (!granted.length)
            return {
              result: 'failure' as const,
              message: i18n(
                'No shared volume yet. Give BookOrbit access to the volume that holds your books.',
              ),
            }
          return unavailable.length
            ? {
                result: 'failure' as const,
                message: i18n('Not available: ${names}', {
                  names: unavailable.join(', '),
                }),
              }
            : {
                result: 'success' as const,
                message: i18n('Available under /mnt/volumes: ${names}', {
                  names: available.join(', '),
                }),
              }
        },
      },
      requires: [],
    })
})
