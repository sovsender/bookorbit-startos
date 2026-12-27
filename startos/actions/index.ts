import { sdk } from '../sdk'
import { resetPassword } from './resetPassword'
import { primaryUrl } from './setPrimaryUrl'
import { showSetupToken } from './showSetupToken'

export const actions = sdk.Actions.of()
  .addAction(showSetupToken)
  .addAction(resetPassword)
  .addAction(primaryUrl.action)
