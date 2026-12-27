import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'bookorbit',
  title: 'BookOrbit',
  license: 'AGPL-3.0',
  packageRepo: 'https://github.com/sovsender/bookorbit-startos',
  upstreamRepo: 'https://github.com/bookorbit/bookorbit',
  marketingUrl: 'https://bookorbit.app',
  donationUrl: 'https://ko-fi.com/neonbookorbit',
  description: { short, long },
  volumes: ['main', 'db', 'startos'],
  sharedVolumes: true,
  images: {
    bookorbit: {
      source: {
        dockerTag:
          'ghcr.io/bookorbit/bookorbit:3.13.0@sha256:35efa51e56a50dc37df2d864da497395f3900cf8dd747ce8d8dc12e721b3d898',
      },
      arch: ['x86_64', 'aarch64'],
    },
    postgres: {
      source: {
        dockerTag:
          'pgvector/pgvector:1.0.0-pg18-trixie@sha256:63e9cea029fb69c2afb405eadc3e39e40d0619028d7745d203c04fd3352d3f2d',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
