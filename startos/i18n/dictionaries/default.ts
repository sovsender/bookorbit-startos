export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting BookOrbit!': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,
  'Shared Volumes': 4,
  'No shared volume yet. Give BookOrbit access to the volume that holds your books.': 5,
  'Not available: ${names}': 6,
  'Available under /mnt/volumes: ${names}': 7,

  // interfaces.ts
  'Web UI': 8,
  'Your library in the browser, and the address for the BookOrbit apps, Kobo, KOReader and OPDS readers': 9,

  // actions/showSetupToken.ts
  'Show Setup Token': 10,
  "BookOrbit's setup page asks for this token before it creates the first account. Once an account exists, the token is no longer used.": 11,
  'Setup Token': 12,
  'Open the BookOrbit web UI and paste this token on the setup page, together with the account details you want.': 13,

  // actions/resetPassword.ts
  'Reset Password': 14,
  'Generate a new random password for a BookOrbit account you can no longer sign in to': 15,
  "Replaces the account's current password and signs it out everywhere.": 16,
  Account: 17,
  'Accounts that sign in with a password. Single sign-on and disabled accounts are not listed.': 18,
  'There is no account yet. Create it on the setup page first.': 19,
  'New Password': 20,
  'Save this password. It is not shown again.': 21,
  Username: 22,
  Password: 23,

  // actions/setPrimaryUrl.ts
  'Set Primary URL': 24,
  'Choose the address BookOrbit puts in emails, password reset links and single sign-on. BookOrbit restarts to apply it.': 25,
  URL: 26,

  // init/tasks.ts
  'Copy the setup token you need to create your BookOrbit account': 27,
  'Choose the address BookOrbit puts in emails, password reset links and single sign-on': 28,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
