// Turns an error from the wallet, the contract or the API into a message for the user.
import { BaseError, UserRejectedRequestError } from 'viem'

export function explainError(error: unknown): string {
  if (error instanceof BaseError) {
    if (error.walk((cause) => cause instanceof UserRejectedRequestError)) {
      return 'You rejected the request in your wallet. Nothing was signed or sent. Try again when you are ready.'
    }
    return error.shortMessage
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Something went wrong. Try again.'
}
