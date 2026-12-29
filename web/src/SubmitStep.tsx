// Sends the registration transaction when both witnesses have signed.
import { isAddressEqual, type Hex } from 'viem'
import { useConnection } from 'wagmi'
import { ActionButton } from './ActionButton'
import { LoginPanel } from './LoginPanel'
import type { Registration } from './registration'
import { sendRegistration } from './registry'
import type { WitnessSignature } from './sessionApi'

interface SubmitStepProps {
  registration: Registration
  signatures: WitnessSignature[]
  onSent: (transactionHash: Hex) => void
}

export function SubmitStep({ registration, signatures, onSent }: SubmitStepProps) {
  const { address } = useConnection()
  const isTestator = address !== undefined && isAddressEqual(address, registration.testator)

  return (
    <>
      <h2>Register the document</h2>
      <p>Both witnesses have signed. Your wallet pays a small network fee for the registration.</p>
      <LoginPanel />
      {!isTestator && <p>Log in with the wallet that started this registration: {registration.testator}</p>}
      <ActionButton
        label="Register on Base Sepolia"
        busyLabel="Waiting for your wallet…"
        disabled={!isTestator}
        action={async () => onSent(await sendRegistration(registration, signatures))}
      />
    </>
  )
}
