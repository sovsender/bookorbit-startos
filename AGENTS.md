# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

- Never regenerate a stored secret in `startos/init/secrets.ts`: the four encryption keys are the only way to read the credentials BookOrbit saved with them, and PostgreSQL keeps the password it was created with.
- BookOrbit accepts an encryption key only as 64 hex characters. With any other value it logs a warning and stores credentials in plain text.
