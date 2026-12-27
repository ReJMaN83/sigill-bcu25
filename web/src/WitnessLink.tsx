// The link that both witnesses open, as text and as a QR code.
import { QRCodeSVG } from 'qrcode.react'

export function WitnessLink({ sessionId }: { sessionId: string }) {
  const link = `${window.location.origin}/witness/${sessionId}`

  return (
    <>
      <p>Send this link to both witnesses, or let them scan the code. They sign on their own devices.</p>
      <p>
        <a href={link}>{link}</a>
      </p>
      <QRCodeSVG value={link} size={200} title="QR code with the witness link" />
    </>
  )
}
