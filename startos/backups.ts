import { store } from './fileModels/store.json'
import { sdk } from './sdk'
import { dbName, dbUser } from './utils'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.withPgDump({
    imageId: 'postgres',
    dbVolume: 'db',
    mountpoint: '/var/lib/postgresql',
    pgdataPath: '/18/docker',
    database: dbName,
    user: dbUser,
    password: async () => (await store.read((s) => s.dbPassword).once()) ?? '',
  })
    .addVolume('startos')
    // Left out: converted copies BookOrbit makes again, and unfinished work.
    .addVolume('main', {
      options: {
        delete: true,
        exclude: [
          '/.kepub-cache',
          '/.delivery-cache',
          '/upload-sessions',
          '/tmp',
        ],
      },
    }),
)
