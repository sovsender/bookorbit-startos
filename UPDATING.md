# Updating the upstream version

Two images are pinned in `startos/manifest/index.ts`, each by tag and multi-arch index digest.

## Determining the upstream version

**BookOrbit** (`images.bookorbit`) is `ghcr.io/bookorbit/bookorbit`, published by [bookorbit/bookorbit](https://github.com/bookorbit/bookorbit) for every release:

```bash
gh release view -R bookorbit/bookorbit --json tagName -q .tagName
```

Read the release notes, and compare `.env.example`, `docker-compose.yml` and `server/entrypoint.sh` between the old and new tags for changed environment variables, data folders or PostgreSQL requirements. Check that `POST /api/v1/auth/reset-password` and the `password_reset_tokens` and `users` tables are unchanged: `startos/actions/resetPassword.ts` uses them.

**PostgreSQL** (`images.postgres`) is `pgvector/pgvector`, the image upstream's `docker-compose.yml` uses. Its tags are `<pgvector version>-pg18-trixie`:

```bash
curl -s "https://hub.docker.com/v2/repositories/pgvector/pgvector/tags?page_size=100&name=pg18-trixie" | jq -r '.results[].name'
```

Stay on `pg18` and `trixie`. A new PostgreSQL major can't read the existing database without a migration, and a new Debian release changes the text sorting its indexes depend on (upstream's `docs/POSTGRES_COLLATION.md`).

## Applying the bump

1. Get the index digest, and confirm `linux/amd64` and `linux/arm64` are both listed. BookOrbit's image tags have no `v`: release `v3.13.0` is image tag `3.13.0`.

   ```bash
   docker buildx imagetools inspect ghcr.io/bookorbit/bookorbit:<version>
   ```

2. Set that image's `dockerTag` to `<image>:<tag>@sha256:<digest>`.
3. In `startos/versions/current.ts`, set `version` to `'<BookOrbit version>:0'` and write `releaseNotes` in all five locales.
4. Run `npx tsc --noEmit`.

## Releasing

Pushing `master` with a new `version` publishes it: the **Tag and Release** workflow builds the package and publishes it to `https://reg.jother.xyz`. A version already on the registry is skipped. Keep `version` a quoted string literal, because the workflow reads it from the file's text.
