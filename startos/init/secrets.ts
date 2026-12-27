import { store } from '../fileModels/store.json'
import { sdk } from '../sdk'
import { newEncryptionKey, newSecret } from '../utils'

export const secrets = sdk.setupOnInit(async (effects) => {
  const stored = await store.read().once()
  await store.merge(effects, {
    dbPassword: stored?.dbPassword || newSecret(),
    jwtSecret: stored?.jwtSecret || newSecret(),
    setupToken: stored?.setupToken || newSecret(),
    emailKey: stored?.emailKey || newEncryptionKey(),
    migrationKey: stored?.migrationKey || newEncryptionKey(),
    bookRequestKey: stored?.bookRequestKey || newEncryptionKey(),
    aiKey: stored?.aiKey || newEncryptionKey(),
  })
})
