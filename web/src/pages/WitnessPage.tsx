// Witness page: opened from the link that the testator sends to each witness.
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { AttestationDetails } from '../AttestationDetails'
import { explainError } from '../explainError'
import { LoginPanel } from '../LoginPanel'
import { readSession, type Session } from '../sessionApi'
import { WitnessForm } from '../WitnessForm'

export function WitnessPage() {
  const { sessionId = '' } = useParams()
  const { data: session, error, refetch } = useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => readSession(sessionId),
    retry: false,
  })

  return (
    <>
      <h1>Attest as a witness</h1>
      {!session && !error && <p>Loading…</p>}
      {error && <p role="alert">{explainError(error)}</p>}
      {session && <AttestationReview session={session} />}
      {session && <LoginPanel />}
      {session && <WitnessForm sessionId={sessionId} session={session} onSigned={refetch} />}
    </>
  )
}

function AttestationReview({ session }: { session: Session }) {
  return (
    <>
      <p>
        By signing here you confirm that you witnessed the testator sign the document with the fingerprint
        below. Check that the testator sees the same values on their screen.
      </p>
      <AttestationDetails attestation={session} />
      <p className="notice">This does not replace your signature on the paper original.</p>
    </>
  )
}
