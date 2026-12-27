import { T, utils } from '@start9labs/start-sdk'
import { store } from './fileModels/store.json'
import { sdk } from './sdk'

export const uiHostId = 'ui'
export const uiInterfaceId = 'ui'
export const uiPort = 3000
export const localApi = `http://127.0.0.1:${uiPort}/api/v1`

export const dbName = 'bookorbit'
export const dbUser = 'bookorbit'

export const sharedVolumesDir = '/mnt/volumes'
export const sharedVolumePath = (name: string) => `${sharedVolumesDir}/${name}`

export const rootCaPath = '/usr/local/share/startos-root-ca.crt'

export const newSecret = () =>
  utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })

/** BookOrbit's encryption keys must be exactly 64 hex characters. */
export const newEncryptionKey = () =>
  utils.getDefaultString({ charset: 'a-f,0-9', len: 64 })

/** BookOrbit requires a lower-case letter, an upper-case letter and a digit. */
export function newUserPassword(): string {
  const password = utils.getDefaultString({
    charset: 'a-z,A-Z,0-9',
    len: 24,
  })
  return [/[a-z]/, /[A-Z]/, /[0-9]/].every((r) => r.test(password))
    ? password
    : newUserPassword()
}

/** Runs SQL against the running database; returns tab-separated rows. */
export async function runSql(effects: T.Effects, sql: string) {
  const password = await store.read((s) => s.dbPassword).once()
  if (!password) throw new Error('The database password is missing')
  const { stdout } = await sdk.SubContainer.withTemp(
    effects,
    { imageId: 'postgres' },
    null,
    'sql',
    (sub) =>
      sub.execFail(
        [
          'psql',
          '-h',
          '127.0.0.1',
          '-U',
          dbUser,
          '-d',
          dbName,
          '-v',
          'ON_ERROR_STOP=1',
          '-qtAF',
          '\t',
          '-c',
          sql,
        ],
        { env: { PGPASSWORD: password } },
      ),
  )
  return stdout
    .toString()
    .split('\n')
    .filter(Boolean)
    .map((row) => row.split('\t'))
}
