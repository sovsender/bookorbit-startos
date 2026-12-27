import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.13.0:0',
  releaseNotes: {
    en_US: 'Initial release of BookOrbit for StartOS.',
    es_ES: 'Lanzamiento inicial de BookOrbit para StartOS.',
    de_DE: 'Erstveröffentlichung von BookOrbit für StartOS.',
    pl_PL: 'Pierwsze wydanie BookOrbit dla StartOS.',
    fr_FR: 'Version initiale de BookOrbit pour StartOS.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
