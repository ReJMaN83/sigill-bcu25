// The values the witnesses sign, shown both to the testator and to the witnesses.
import type { Attestation } from './attestation'

export function AttestationDetails({ attestation }: { attestation: Attestation }) {
  return (
    <dl>
      <dt>Fingerprint of the document (commitment)</dt>
      <dd><code>{attestation.commitment}</code></dd>
      <dt>Wallet address of the testator, who registers the document</dt>
      <dd><code>{attestation.testator}</code></dd>
      <dt>The document must be registered before</dt>
      <dd>{new Date(attestation.deadline * 1000).toLocaleString(undefined, { timeZoneName: 'short' })}</dd>
    </dl>
  )
}
