// Lets the testator select the signed file and calculates its commitment on the device.
import { useState, type ChangeEvent } from 'react'
import type { Hex } from 'viem'
import { computeCommitment, createSalt, hashFile } from './commitment'

export interface SelectedDocument {
  fileName: string
  fileHash: Hex
  salt: Hex
  commitment: Hex
}

async function readDocument(file: File): Promise<SelectedDocument> {
  const fileHash = await hashFile(file)
  const salt = createSalt()
  return { fileName: file.name, fileHash, salt, commitment: computeCommitment(fileHash, salt) }
}

export function DocumentStep({ onSelect }: { onSelect: (document: SelectedDocument | null) => void }) {
  const [isReading, setIsReading] = useState(false)
  const [error, setError] = useState('')

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    onSelect(null)
    setError('')
    setIsReading(true)
    try {
      onSelect(file ? await readDocument(file) : null)
    } catch {
      setError('The file could not be read. Check that it still exists and select it again.')
    }
    setIsReading(false)
  }

  return (
    <>
      <label htmlFor="document">Signed and scanned document</label>
      <input id="document" type="file" disabled={isReading} onChange={handleFileChange} />
      {error && <p role="alert">{error}</p>}
    </>
  )
}

export function DocumentSummary({ document }: { document: SelectedDocument }) {
  return (
    <dl>
      <dt>File</dt>
      <dd>{document.fileName}</dd>
      <dt>File hash (SHA-256)</dt>
      <dd><code>{document.fileHash}</code></dd>
      <dt>Salt, needed to verify the document later</dt>
      <dd><code>{document.salt}</code></dd>
      <dt>Commitment, the only value that will be registered</dt>
      <dd><code>{document.commitment}</code></dd>
    </dl>
  )
}
