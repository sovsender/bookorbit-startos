import { primaryUrl } from '../actions/setPrimaryUrl'
import { showSetupToken } from '../actions/showSetupToken'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

// Only a fresh install has no BookOrbit account; a restore or update brings its own.
export const taskSetupToken = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  await sdk.action.createOwnTask(effects, showSetupToken, 'critical', {
    reason: i18n(
      'Copy the setup token you need to create your BookOrbit account',
    ),
  })
})

export const taskPrimaryUrl = primaryUrl.setupTask('optional', {
  reason: i18n(
    'Choose the address BookOrbit puts in emails, password reset links and single sign-on',
  ),
})
