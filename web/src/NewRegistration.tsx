// The first part of a registration: log in, select the document and create the signing session.
import { useState } from 'react'
import type { Hex } from 'viem'
import { useConnection } from 'wagmi'
import { ActionButton } from './ActionButton'
import { DocumentStep, DocumentSummary, type SelectedDocument } from './DocumentStep'
import { FileGuidance } from './FileGuidance'
import { LoginPanel } from './LoginPanel'
import { ReplaceNotice } from './ReplaceNotice'
import { startRegistration, type Registration } from './registration'

interface NewRegistrationProps {
  supersedes?: Hex
  onCreated: (registration: Registration) => void
}

export function NewRegistration({ supersedes, onCreated }: NewRegistrationProps) {
  const { address } = useConnection()
  const [document, setDocument] = useState<SelectedDocument | null>(null)

  return (
    <>
      {supersedes && <ReplaceNotice supersedes={supersedes} />}
      <h2>1. Log in</h2>
      <LoginPanel />
      <h2>2. Select the signed document</h2>
      <FileGuidance />
      <DocumentStep onSelect={setDocument} />
      {document && <DocumentSummary document={document} />}
      <h2>3. Invite your witnesses</h2>
      <p>You need to be logged in and to have selected the document.</p>
      <ActionButton
        label="Create witness link"
        busyLabel="Creating…"
        disabled={!address || !document}
        action={async () => onCreated(await startRegistration(document!, address!, supersedes))}
      />
    </>
  )
}
