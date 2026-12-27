// Start page: what the service does and does not do, and links to register and verify.
import { Link } from 'react-router'

export function StartPage() {
  return (
    <>
      <h1>Prove that a will is unaltered</h1>
      <p>
        Sigill registers a digital fingerprint of a will, or another legal document, together with
        attestations from two witnesses. Anyone who has the document and its certificate can later check
        when it was registered, that it is unaltered, and whether it has been replaced or revoked.
      </p>
      <p className="notice">
        <strong>A registration in Sigill does not create or replace a valid will.</strong> Swedish law
        requires a paper original signed by you in the presence of two witnesses. Sigill does not verify
        the identity of the people who sign.
      </p>
      <h2>Your document stays with you</h2>
      <p>
        The file never leaves your device. Only the fingerprint, the time and the wallet addresses of you
        and your witnesses are stored on a public blockchain, where they cannot be erased.
      </p>
      <p className="actions">
        <Link to="/register">Register a document</Link>
        <Link to="/verify">Verify a document</Link>
      </p>
    </>
  )
}
