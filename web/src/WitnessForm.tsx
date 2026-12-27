// Lets a witness sign, or explains why it is not possible.
import { useConnection } from 'wagmi'
import { ActionButton } from './ActionButton'
import { signAttestation } from './attestation'
import { submitSignature, type Session } from './sessionApi'
import { getWitnessStatus } from './witnessStatus'

const messages = {
  signed: 'Thank you. Your signature has been saved and you can close this page.',
  full: 'Two witnesses have already signed. No more signatures are needed.',
  expired: 'The time for signing has passed. Ask the testator to start again and send you a new link.',
  loggedOut: 'Log in above to sign.',
  testator: 'You are logged in as the testator. The witnesses must be two other people.',
}

interface WitnessFormProps {
  sessionId: string
  session: Session
  onSigned: () => Promise<unknown>
}

export function WitnessForm({ sessionId, session, onSigned }: WitnessFormProps) {
  const { address } = useConnection()
  const status = getWitnessStatus(session, address)

  async function handleSign() {
    const signature = await signAttestation(session)
    await submitSignature(sessionId, { witness: address!, signature })
    await onSigned()
  }

  if (status !== 'ready') {
    return <p role="status">{messages[status]}</p>
  }
  return (
    <>
      <p>Signing is free. It is a signature, not a payment.</p>
      <ActionButton label="Sign as witness" busyLabel="Waiting for your wallet…" action={handleSign} />
    </>
  )
}
