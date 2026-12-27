// Shows the testator the witness link and which signatures have been collected.
import { useQuery } from '@tanstack/react-query'
import type { Hex } from 'viem'
import { AttestationDetails } from './AttestationDetails'
import { explainError } from './explainError'
import type { Registration } from './registration'
import { ReplaceNotice } from './ReplaceNotice'
import { readSession } from './sessionApi'
import { SignatureList } from './SignatureList'
import { SubmitStep } from './SubmitStep'
import { WitnessLink } from './WitnessLink'

interface WitnessProgressProps {
  registration: Registration
  onSent: (transactionHash: Hex) => void
}

export function WitnessProgress({ registration, onSent }: WitnessProgressProps) {
  const { data: session, error } = useQuery({
    queryKey: ['session', registration.sessionId],
    queryFn: () => readSession(registration.sessionId),
    retry: false,
    refetchInterval: (query) => (query.state.data?.signatures.length === 2 ? false : 5000),
  })

  const signatures = session?.signatures ?? []

  return (
    <>
      {registration.supersedes && <ReplaceNotice supersedes={registration.supersedes} />}
      <h2>Ask your two witnesses to sign</h2>
      <WitnessLink sessionId={registration.sessionId} />
      <SignatureList signatures={signatures} />
      {error && <p role="alert">{explainError(error)}</p>}
      {signatures.length === 2 && <SubmitStep registration={registration} signatures={signatures} onSent={onSent} />}
      <h2>What the witnesses sign</h2>
      <p>Selected file: {registration.fileName}</p>
      <AttestationDetails attestation={registration} />
    </>
  )
}
