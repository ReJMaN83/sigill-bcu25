// Follows a sent transaction: waiting, failed or registered.
import { useQuery } from '@tanstack/react-query'
import type { Hex } from 'viem'
import { explainError } from './explainError'
import { RegistrationReceipt } from './RegistrationReceipt'
import type { Registration } from './registration'
import { waitForRegistration } from './registry'

interface TransactionStatusProps {
  registration: Registration
  transactionHash: Hex
  onSendAgain: () => void
  onSaved: () => void
}

export function TransactionStatus({ registration, transactionHash, onSendAgain, onSaved }: TransactionStatusProps) {
  const { data: registered, error, refetch, isFetching } = useQuery({
    queryKey: ['transaction', transactionHash],
    queryFn: () => waitForRegistration(registration.commitment, transactionHash),
    staleTime: Infinity,
  })

  if (registered) {
    return <RegistrationReceipt registration={registration} registered={registered} onSaved={onSaved} />
  }
  if (error && !isFetching) {
    return (
      <>
        <p role="alert">The document is not registered. {explainError(error)}</p>
        <button onClick={() => refetch()}>Check again</button> <button onClick={onSendAgain}>Send again</button>
      </>
    )
  }
  return <p role="status">Waiting for the network to confirm transaction <code>{transactionHash}</code>…</p>
}
