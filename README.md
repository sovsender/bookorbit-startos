<p align="center">
  <img src="icon.svg" alt="BookOrbit Logo" width="21%">
</p>

# BookOrbit on StartOS

> Everything not listed in this document should behave the same as upstream BookOrbit.
> If a feature, setting, or behavior is not mentioned here, the upstream
> documentation is accurate and fully applicable — see the Documentation section of
> `instructions.md` for links.

[BookOrbit](https://github.com/bookorbit/bookorbit) is a library and reading server for ebooks, PDFs, audiobooks and comics. This package runs it with a private PostgreSQL database, generates every secret it needs, and reads books from StartOS shared volumes.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

Two upstream images, both unmodified and both run through their own entrypoints.

| Image                         | Architectures   | Subcontainer    | Purpose                                                       |
| ----------------------------- | --------------- | --------------- | ------------------------------------------------------------- |
| `ghcr.io/bookorbit/bookorbit` | x86_64, aarch64 | `bookorbit-sub` | The `primary` daemon: web interface, API and background jobs  |
| `pgvector/pgvector`           | x86_64, aarch64 | `postgres-sub`  | The `postgres` daemon: PostgreSQL with the `vector` extension |

BookOrbit's entrypoint starts as root, gives `/data` to uid and gid 1000, applies database migrations, and then runs the server as uid 1000. It never changes the owner of files on a shared volume.

PostgreSQL listens on `127.0.0.1` only, so no other service on the server can reach it. To query it:

```bash
start-cli package attach bookorbit -n postgres-sub -- psql -U bookorbit -d bookorbit
```

## Volume and Data Layout

Three volumes of its own, plus every shared volume granted to it.

| Volume         | Mount point           | Purpose                                                                                                       |
| -------------- | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `main`         | `/data`               | `covers/`, `book-bucket/`, `book-dock/` (Library Dock), `users/` (avatars, fonts), `fonts/`, `icons/`, caches |
| `db`           | `/var/lib/postgresql` | The PostgreSQL cluster, in `18/docker`                                                                        |
| `startos`      | not mounted           | `store.json`                                                                                                  |
| shared volumes | `/mnt/volumes/<name>` | The books. Every shared volume granted to BookOrbit, read-only or read-write as granted                       |

**Books are read from shared volumes only.** BookOrbit's folder picker opens at `/mnt/volumes` and can't leave it. Other packages that mount shared volumes at `/mnt/volumes/<name>`, such as Chaptarr and Kavita, see the same file at the same path.

**A rename moves the mount point.** Renaming a shared volume mounts it at the new name on the next start, while BookOrbit's libraries still name the old path and report their books as missing. Renaming the volume back and scanning restores them. To keep the new name, the new folder has to be added to each library beside the old one, scanned, and only then the old one removed (see `instructions.md`). Replacing the folder in one step deletes its rows from the database, and the books' progress, notes, highlights and ratings with them, because BookOrbit ties every book to its library folder.

**A read-write grant is writable as uid 1000.** Files another service stored under a different owner without group or world write access can be read but not changed by BookOrbit.

## File Models

One model, `store.json` on the `startos` volume. BookOrbit has no configuration file: the package configures it through environment variables on every start, and everything else lives in its database.

| `store.json` key                                      | Set by          | Delivered as                                                                                       |
| ----------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------- |
| `dbPassword`                                          | Install         | `POSTGRES_PASSWORD`, for both daemons                                                              |
| `jwtSecret`                                           | Install         | `JWT_SECRET`, which signs sessions                                                                 |
| `setupToken`                                          | Install         | `SETUP_BOOTSTRAP_TOKEN`                                                                            |
| `emailKey`, `migrationKey`, `bookRequestKey`, `aiKey` | Install         | `EMAIL_`, `MIGRATION_`, `BOOK_REQUEST_` and `AI_ENCRYPTION_KEY`                                    |
| `primaryUrl`                                          | Set Primary URL | `APP_URL` and `CLIENT_URL`, as an origin. A new port on the same host is followed. While it is unset or its host is gone, the preferred address is used |

Generated values are written once and never rotated. **Do not edit them by hand:** the encryption keys are the only way to read the email, import, download-client and AI credentials stored in the database, and PostgreSQL keeps the password it was created with.

The package also sets these, the same on every install:

| Variable                                       | Value                                  | Why                                                                                                              |
| ---------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `LIBRARY_BROWSE_ROOT`, `MIGRATION_IMPORT_ROOT` | `/mnt/volumes`                         | Library folders, and backup files to import from Audiobookshelf or Calibre-Web Automated                         |
| `NODE_EXTRA_CA_CERTS`                          | `/usr/local/share/startos-root-ca.crt` | The server's root CA, written on every start, so BookOrbit can reach other services on it over HTTPS             |
| `OIDC_ALLOW_LOCAL_ISSUERS`                     | `true`                                 | A single sign-on provider on the same server or network has a private address, which upstream refuses by default |
| `HOST`                                         | `::`                                   | Listen on IPv6 as well as IPv4                                                                                   |

## Dependencies

None.

## Network Access and Interfaces

One HTTP interface serves everything BookOrbit offers.

| Interface | Id   | Type | Port | Purpose                                                                       |
| --------- | ---- | ---- | ---- | ----------------------------------------------------------------------------- |
| Web UI    | `ui` | ui   | 3000 | Web interface, API (`/api/v1`), phone apps, Kobo sync, KOReader sync and OPDS |

BookOrbit builds Kobo sync links from the address the request came in on, and email, password-reset and single sign-on links from the primary URL.

## Installation and First-Run Flow

Install generates the secrets and raises the critical Show Setup Token task, so BookOrbit does not start until the token has been shown. The user then creates the first account on BookOrbit's own setup page, which refuses to create it without the token. Once an account exists, that page is closed and the token has no further use.

The first start creates the database and applies every migration, which takes longer than a normal start.

## Actions

Three actions.

### Show Setup Token

- **When:** once, before creating the first account.
- **What it changes:** nothing.
- **Repeat safety:** always returns the same token, which is useless once an account exists.
- **Outputs:** the token, masked and copyable.

### Reset Password

- **When:** someone can't sign in and BookOrbit can't email a reset link, or an account is locked after too many failed attempts.
- **What it changes:** the chosen account's password. The package inserts a single-use reset token into the database and hands it to BookOrbit's own `/api/v1/auth/reset-password`, which stores the new password, unlocks the account and ends its sessions.
- **Cost:** seconds, with no restart.
- **Repeat safety:** safe; each run replaces the password again. BookOrbit accepts five resets a minute.
- **Outputs:** the username, and the new password, which is not stored and can't be shown again.
- **Not offered:** single sign-on, shared and disabled accounts, which BookOrbit refuses to reset.

### Set Primary URL

- **When:** the address people use changes, or before setting up email or single sign-on.
- **What it changes:** `primaryUrl` in `store.json`.
- **Cost:** a restart, if the address differs from the one in use.
- **Repeat safety:** safe. A single sign-on provider needs its redirect address updated to match.

## Tasks

Two tasks, both on this service's own page.

| Task             | Raised when                                                      | Severity | Cleared by                                                                          |
| ---------------- | ---------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------- |
| Show Setup Token | Fresh install. Never on an update or a restore                   | critical | Running the action                                                                  |
| Set Primary URL  | No primary URL is chosen, or its host is no longer one of the interface's addresses. A new port alone doesn't raise it | optional | Choosing an address, or the chosen host returning. It comes back if the host goes |

## Health Checks

Two checks are shown. PostgreSQL's own check is hidden, and BookOrbit waits for it.

| Check          | Probes                                                              | Failure means                                                                                                                                                  |
| -------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web Interface  | `GET /api/v1/health` on port 3000                                   | Within the first two minutes, BookOrbit is starting or migrating its database. After that, read the service log: a failed migration or full disk stops it here |
| Shared Volumes | Whether any shared volume is granted, and each one mounted at start | No volume is granted, so there is nowhere to read books from, or a granted volume is offline; the message names it. BookOrbit keeps running either way         |

## Backups and Restore

The database is dumped with `pg_dump` and replayed into a new cluster on restore; the `db` volume's files are never copied. The `startos` volume is copied whole, and `main` is copied without `.kepub-cache/` and `.delivery-cache/` (converted copies BookOrbit makes again), `upload-sessions/` and `tmp/` (unfinished work).

**The books are not included.** They live on shared volumes, and each shared volume is its own item in a StartOS backup.

A restore brings back accounts, libraries, reading progress, covers, settings and every secret. A restored shared volume is a new volume without grants, so BookOrbit has to be given access again. If the volume has the same name, the libraries find their books at the same path.

Uninstalling removes BookOrbit's grants, so a volume that was never lost needs its access given back too. StartOS can give the restored service a different port and does not restore its domains: the primary URL follows a new port by itself, but apps, e-readers and a sign-on provider keep the old address.

## Limitations and Differences

1. **No generated read-aloud and no Kokoro voices.** Upstream runs these as separate worker containers, which this package does not include. Books that already contain their narration are unaffected.
2. **Network shares must be read-only.** Upstream does not support writing to SMB or CIFS shares. Grant such a volume read-only and turn on BookOrbit's **Read-only library** setting for it. On any read-only volume, a library that has file updates switched on (they are off by default) and not this setting saves an edit in the database but fails to write it into the file, with `EROFS` in the service log and no message to the user.
3. **The Library Dock's folder can't be reached from outside.** It is on the package's own volume, so files enter it by upload or from a book request, not by copying them into a folder.
4. **Download clients and indexers are not connected automatically.** qBittorrent, NZBGet, Prowlarr and others are added by hand in BookOrbit, by IP address or domain. mDNS (`.local`) names do not resolve inside the container.
5. **The version is changed by updating the service in StartOS.** BookOrbit's own notice about a new version can appear before the package has it.
6. **Renaming a shared volume is not followed.** Libraries keep the old path until the new folder is added by hand, and replacing the old folder in one step loses reading data (see [Volume and Data Layout](#volume-and-data-layout)).
7. **Upstream options that exist only as environment variables can't be changed.** These include `TZ`, so the server's time zone is UTC: scheduled library scans and the hours story guides may be built in run on UTC. The Cloudflare Turnstile check on magic links and the public demo mode are not available either.

---

## Quick Reference for AI Consumers

```yaml
package_id: 'bookorbit'
image:
  bookorbit: 'ghcr.io/bookorbit/bookorbit'
  postgres: 'pgvector/pgvector'
architectures: [x86_64, aarch64]
subcontainers: [bookorbit-sub, postgres-sub]
volumes:
  main: '/data'
  db: '/var/lib/postgresql'
  startos: 'store.json (not mounted)'
shared_volumes: '/mnt/volumes/<name>, every granted one, read-only or read-write as granted'
file_models: [store.json]
startos_managed_env_vars:
  - HOST
  - PORT
  - POSTGRES_HOST
  - POSTGRES_PORT
  - POSTGRES_USER
  - POSTGRES_PASSWORD
  - POSTGRES_DB
  - JWT_SECRET
  - SETUP_BOOTSTRAP_TOKEN
  - EMAIL_ENCRYPTION_KEY
  - MIGRATION_ENCRYPTION_KEY
  - BOOK_REQUEST_ENCRYPTION_KEY
  - AI_ENCRYPTION_KEY
  - LIBRARY_BROWSE_ROOT
  - MIGRATION_IMPORT_ROOT
  - OIDC_ALLOW_LOCAL_ISSUERS
  - NODE_EXTRA_CA_CERTS
  - APP_URL
  - CLIENT_URL
dependencies: none
interfaces:
  ui: { type: ui, port: 3000 }
actions: [show-setup-token, reset-password, set-primary-url]
tasks:
  - { action: show-setup-token, severity: critical }
  - { action: set-primary-url, severity: optional }
health_checks: [primary, shared-volumes]
```
