// Shown when the document is registered: the values that are needed to verify it later.
import type { Registration } from './registration'
import type { RegisteredDocument } from './registry'

interface RegistrationReceiptProps {
  registration: Registration
  registered: RegisteredDocument
  onSaved: () => void
}

export function RegistrationReceipt({ registration, registered, onSaved }: RegistrationReceiptProps) {
  return (
    <>
      <h2>The document is registered</h2>
      <dl>
        <dt>Commitment</dt>
        <dd><code>{registration.commitment}</code></dd>
        <dt>Salt</dt>
        <dd><code>{registration.salt}</code></dd>
        <dt>Transaction</dt>
        <dd><code>{registered.transactionHash}</code></dd>
      </dl>
      <p className="notice">
        Save these values. Without the salt nobody can verify the document, and it is only stored in this
        browser until you press the button.
      </p>
      <button onClick={onSaved}>I have saved the certificate</button>
    </>
  )
}
