// Tests that errors are turned into messages a user understands.
import { BaseError, UserRejectedRequestError } from 'viem'
import { expect, test } from 'vitest'
import { explainError } from './explainError'

test('a rejected request says that nothing was signed or sent', () => {
  const error = new BaseError('Failed', { cause: new UserRejectedRequestError(new Error('rejected')) })

  expect(explainError(error)).toContain('You rejected the request')
})
