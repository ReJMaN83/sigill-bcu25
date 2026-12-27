// Lets the testator select the signed file and calculates its commitment on the device.
import { useState, type ChangeEvent } from 'react'
import type { Hex } from 'viem'
import { computeCommitment, createSalt, hashFile } from './commitment'

interface SelectedDocument {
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

export function DocumentStep() {
  const [selected, setSelected] = useState<SelectedDocument>()
  const [isReading, setIsReading] = useState(false)
  const [error, setError] = useState('')

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setSelected(undefined)
    setError('')
    if (!file) {
      return
    }

    setIsReading(true)
    try {
      setSelected(await readDocument(file))
    } catch {
      setError('The file could not be read. Check that it still exists and select it again.')
    }
    setIsReading(false)
  }

  return (
    <section>
      <label htmlFor="document">Signed and scanned document</label>
      <input id="document" type="file" disabled={isReading} onChange={handleFileChange} />
      {isReading && <p>Calculating the fingerprint…</p>}
      {error && <p role="alert">{error}</p>}
      {selected && <DocumentSummary document={selected} />}
    </section>
  )
}

function DocumentSummary({ document }: { document: SelectedDocument }) {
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
