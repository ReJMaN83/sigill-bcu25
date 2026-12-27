// The printable certificate, with everything that is needed to verify the document later.
import { QRCodeSVG } from 'qrcode.react'
import { baseSepolia } from 'viem/chains'
import type { Registration } from './registration'
import type { RegisteredDocument } from './registry'
import { createVerifyPath } from './verifyLink'

interface CertificateProps {
  registration: Registration
  registered: RegisteredDocument
}

export function Certificate({ registration, registered }: CertificateProps) {
  const { commitment, salt } = registration
  const verifyLink = window.location.origin + createVerifyPath({ commitment, salt })

  return (
    <article className="certificate">
      <h2>Certificate of registration</h2>
      <CertificateValues registration={registration} registered={registered} />
      <QRCodeSVG value={verifyLink} size={200} title="QR code with the link to verify the document" />
      <p>Scan the code to verify the document, or enter the salt at {window.location.origin}/verify.</p>
      <p className="notice">
        <strong>Keep the registered file unchanged, preferably in more than one place.</strong> If it is opened
        and re-saved, converted, compressed or scanned again, it can no longer be verified.
      </p>
      <p>
        Attach this certificate to the signed paper original. The registration does not create or replace a
        valid will.
      </p>
    </article>
  )
}

function CertificateValues({ registration, registered }: CertificateProps) {
  return (
    <dl>
      <dt>Date of registration</dt>
      <dd>{new Date(registered.registeredAt * 1000).toLocaleString(undefined, { timeZoneName: 'short' })}</dd>
      <dt>Commitment (fingerprint of the file and the salt)</dt>
      <dd><code>{registration.commitment}</code></dd>
      <dt>Salt</dt>
      <dd><code>{registration.salt}</code></dd>
      <dt>Witnesses</dt>
      <dd><code>{registered.witnesses[0]}</code></dd>
      <dd><code>{registered.witnesses[1]}</code></dd>
      <dt>Transaction</dt>
      <dd><code>{registered.transactionHash}</code></dd>
      <dt>Contract</dt>
      <dd><code>{import.meta.env.VITE_CONTRACT_ADDRESS}</code></dd>
      <dt>Network</dt>
      <dd>{baseSepolia.name} (chain ID {baseSepolia.id})</dd>
    </dl>
  )
}
