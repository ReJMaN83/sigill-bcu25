// Verify page: public, works without login, with a file and salt or a certificate link.
import { useState } from 'react'
import { useLocation } from 'react-router'
import type { Hex } from 'viem'
import { RecordView } from '../RecordView'
import { VerifyForm } from '../VerifyForm'
import { parseVerifyHash } from '../verifyLink'

export function VerifyPage() {
  const { hash } = useLocation()

  return (
    <>
      <h1>Verify a document</h1>
      <p>
        Select the registered file and enter the salt from the certificate, or scan the QR code on the
        certificate. The file never leaves your device.
      </p>
      <Verification key={hash} hash={hash} />
    </>
  )
}

function Verification({ hash }: { hash: string }) {
  const linked = parseVerifyHash(hash)
  const [calculated, setCalculated] = useState<Hex>()
  const commitment = calculated ?? linked.commitment

  return (
    <>
      <VerifyForm initialSalt={linked.salt ?? ''} onCalculated={setCalculated} />
      {commitment && !calculated && (
        <p className="notice">
          Below is the registration that the link points to. No file has been checked yet: select the file
          above to check that it is the registered one.
        </p>
      )}
      {commitment && <RecordView commitment={commitment} />}
    </>
  )
}
