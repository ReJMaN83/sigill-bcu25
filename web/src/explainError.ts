// Turns an error from the wallet, the contract or the API into a message for the user.
import {
  BaseError,
  ChainMismatchError,
  ContractFunctionRevertedError,
  InsufficientFundsError,
  UserRejectedRequestError,
} from 'viem'

const contractMessages: Record<string, string> = {
  CommitmentAlreadyRegistered: 'This document has already been registered. Check it on the verify page.',
  DeadlineExpired: 'The time for registering has passed. Start over and ask the witnesses to sign again.',
  WitnessesNotDistinct: 'Both signatures come from the same witness. Two different witnesses are needed.',
  WitnessIsTestator: 'The testator cannot be a witness.',
  RecordNotActive: 'The earlier document is no longer active, so it cannot be replaced or revoked.',
  NotRecordOwner: 'Only the owner of the earlier document can replace or revoke it.',
  InvalidSignature: 'A witness signature is not valid for this document and this wallet.',
}

export function explainError(error: unknown): string {
  if (!(error instanceof Error)) {
    return 'Something went wrong. Try again.'
  }
  return error instanceof BaseError ? explainBlockchainError(error) : error.message
}

function explainBlockchainError(error: BaseError): string {
  if (error.walk((cause) => cause instanceof UserRejectedRequestError)) {
    return 'You rejected the request in your wallet. Nothing was signed or sent. Try again when you are ready.'
  }
  if (error.walk((cause) => cause instanceof ChainMismatchError)) {
    return 'Your wallet uses the wrong network. Switch to Base Sepolia and try again.'
  }
  if (error.walk((cause) => cause instanceof InsufficientFundsError) || /insufficient funds/i.test(error.message)) {
    return 'Your wallet does not have enough ETH on Base Sepolia to pay the network fee. Add some and try again.'
  }
  const reverted = error.walk((cause) => cause instanceof ContractFunctionRevertedError)
  if (reverted instanceof ContractFunctionRevertedError) {
    return contractMessages[reverted.data?.errorName ?? ''] ?? error.shortMessage
  }
  return error.shortMessage
}
