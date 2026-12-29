// Explains the likely causes when no registration matches, so that it is not taken as proof of tampering.
export function NotFoundHelp() {
  return (
    <>
      <h2>Not found: no registration matches</h2>
      <p>This does not prove that anyone has changed the document. The most likely causes are:</p>
      <ul>
        <li>The file has been opened and saved again. Even an invisible change gives another fingerprint.</li>
        <li>The file has been converted, compressed or scanned again. Look for the original copy.</li>
        <li>The salt is wrong. Compare every character with the certificate, or scan its QR code.</li>
      </ul>
    </>
  )
}
