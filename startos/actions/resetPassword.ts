import { createHash } from 'node:crypto'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { localApi, newSecret, newUserPassword, runSql } from '../utils'

const { InputSpec, Value } = sdk

// BookOrbit refuses a reset for single sign-on, shared and disabled accounts.
const resettable = `active and provisioning_method in ('local', 'manual')`

export const inputSpec = InputSpec.of({
  account: Value.dynamicSelect(async ({ effects }) => {
    const accounts = await runSql(
      effects,
      `select id, username from users where ${resettable} order by id`,
    )
    return {
      name: i18n('Account'),
      description: i18n(
        'Accounts that sign in with a password. Single sign-on and disabled accounts are not listed.',
      ),
      default: accounts[0]?.[0] ?? null,
      values: Object.fromEntries(accounts) as Record<string, string>,
      disabled: accounts.length
        ? false
        : i18n('There is no account yet. Create it on the setup page first.'),
    }
  }),
})

export const resetPassword = sdk.Action.withInput(
  'reset-password',
  async () => ({
    name: i18n('Reset Password'),
    description: i18n(
      'Generate a new random password for a BookOrbit account you can no longer sign in to',
    ),
    warning: i18n(
      "Replaces the account's current password and signs it out everywhere.",
    ),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => null,
  async ({ effects, input }) => {
    const id = Number(input.account)
    if (!Number.isInteger(id)) throw new Error('No account was selected')

    // The same single-use token BookOrbit's "forgot password" email carries, so
    // BookOrbit itself hashes the password, unlocks the account and ends its sessions.
    const token = newSecret()
    const tokenHash = createHash('sha256').update(token).digest('hex')
    const [row] = await runSql(
      effects,
      `with t as (
         insert into password_reset_tokens (user_id, token_hash, expires_at)
         select id, '${tokenHash}', now() + interval '5 minutes'
         from users where id = ${id} and ${resettable}
         returning user_id
       ) select username from users join t on users.id = t.user_id`,
    )
    if (!row) throw new Error('That account can not be reset')

    const password = newUserPassword()
    const res = await fetch(`${localApi}/auth/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, newPassword: password }),
      signal: AbortSignal.timeout(20_000),
    })
    if (!res.ok) {
      throw new Error(
        `BookOrbit refused the new password (${res.status}): ${await res.text()}`,
      )
    }

    return {
      version: '1',
      title: i18n('New Password'),
      message: i18n('Save this password. It is not shown again.'),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: row[0],
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
