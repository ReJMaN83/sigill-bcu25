// Tests that errors are turned into messages a user understands.
import {
  BaseError,
  ChainMismatchError,
  ContractFunctionRevertedError,
  encodeErrorResult,
  InsufficientFundsError,
  UserRejectedRequestError,
} from 'viem'
import { baseSepolia } from 'viem/chains'
import { expect, test } from 'vitest'
import { explainError } from './explainError'
import { registryAbi } from './registryAbi'

test('a rejected request says that nothing was signed or sent', () => {
  const error = new BaseError('Failed', { cause: new UserRejectedRequestError(new Error('rejected')) })

  expect(explainError(error)).toContain('You rejected the request')
})

test('too little money says that ETH is needed for the fee', () => {
  const error = new BaseError('Failed', { cause: new InsufficientFundsError() })

  expect(explainError(error)).toContain('not have enough ETH')
})

test('the wrong network says which network to use', () => {
  const cause = new ChainMismatchError({ chain: baseSepolia, currentChainId: 1 })
  const error = new BaseError('Failed', { cause })

  expect(explainError(error)).toContain('Switch to Base Sepolia')
})

test('an error from the contract is explained', () => {
  const data = encodeErrorResult({ abi: registryAbi, errorName: 'DeadlineExpired' })
  const cause = new ContractFunctionRevertedError({ abi: registryAbi, data, functionName: 'register' })

  expect(explainError(new BaseError('Failed', { cause }))).toContain('time for registering has passed')
})
