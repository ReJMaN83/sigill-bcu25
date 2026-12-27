// The last step of a registration: print the certificate and confirm that it is saved.
import { Certificate } from './Certificate'
import type { Registration } from './registration'
import type { RegisteredDocument } from './registry'

interface CertificateStepProps {
  registration: Registration
  registered: RegisteredDocument
  onSaved: () => void
}

export function CertificateStep({ registration, registered, onSaved }: CertificateStepProps) {
  return (
    <>
      <div className="screen-only">
        <p role="status">The document is registered. Print the certificate or save it as a PDF.</p>
        <button onClick={() => window.print()}>Print certificate</button>
        <p>
          The salt is only stored in this browser, and without it nobody can verify the document. It is
          removed from the browser when you confirm that the certificate is saved.
        </p>
        <button onClick={onSaved}>I have saved the certificate</button>
      </div>
      <Certificate registration={registration} registered={registered} />
    </>
  )
}
