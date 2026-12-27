// Shows the testator the witness link and which signatures have been collected.
import { useQuery } from '@tanstack/react-query'
import { AttestationDetails } from './AttestationDetails'
import { explainError } from './explainError'
import type { Registration } from './registration'
import { readSession } from './sessionApi'
import { SignatureList } from './SignatureList'
import { WitnessLink } from './WitnessLink'

export function WitnessProgress({ registration }: { registration: Registration }) {
  const { data: session, error } = useQuery({
    queryKey: ['session', registration.sessionId],
    queryFn: () => readSession(registration.sessionId),
    retry: false,
    refetchInterval: (query) => (query.state.data?.signatures.length === 2 ? false : 5000),
  })

  return (
    <>
      <h2>Ask your two witnesses to sign</h2>
      <WitnessLink sessionId={registration.sessionId} />
      <SignatureList signatures={session?.signatures ?? []} />
      {error && <p role="alert">{explainError(error)}</p>}
      <h2>What the witnesses sign</h2>
      <p>Selected file: {registration.fileName}</p>
      <AttestationDetails attestation={registration} />
    </>
  )
}
