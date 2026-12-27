// Register page: the testator logs in and selects the document to register.
import { DocumentStep } from '../DocumentStep'
import { FileGuidance } from '../FileGuidance'
import { LoginPanel } from '../LoginPanel'

export function RegisterPage() {
  return (
    <>
      <h1>Register a document</h1>
      <h2>1. Log in</h2>
      <LoginPanel />
      <h2>2. Select the signed document</h2>
      <FileGuidance />
      <DocumentStep />
    </>
  )
}
