// Asks for the file and the salt, and calculates the commitment on the device.
import { useState } from 'react'
import { isHash, type Hex } from 'viem'
import { ActionButton } from './ActionButton'
import { computeCommitment, hashFile } from './commitment'

interface VerifyFormProps {
  initialSalt: string
  onCalculated: (commitment: Hex | undefined) => void
}

export async function calculateCommitment(file: File | undefined, salt: string): Promise<Hex> {
  if (!file) {
    throw new Error('Select the registered file.')
  }
  if (!isHash(salt)) {
    throw new Error('The salt is not complete. It starts with 0x, followed by 64 digits and letters from a to f.')
  }
  return computeCommitment(await hashFile(file), salt)
}

export function VerifyForm({ initialSalt, onCalculated }: VerifyFormProps) {
  const [file, setFile] = useState<File>()
  const [salt, setSalt] = useState(initialSalt)

  // A new file or salt clears the result, so it never belongs to another file than the selected one.
  function change(newFile: File | undefined, newSalt: string) {
    setFile(newFile)
    setSalt(newSalt)
    onCalculated(undefined)
  }

  return (
    <>
      <label htmlFor="file">Registered file</label>
      <input id="file" type="file" onChange={(event) => change(event.target.files?.[0], salt)} />
      <label htmlFor="salt">Salt from the certificate</label>
      <input id="salt" type="text" value={salt} onChange={(event) => change(file, event.target.value.trim())} />
      <ActionButton
        label="Verify the file"
        busyLabel="Calculating…"
        action={async () => onCalculated(await calculateCommitment(file, salt))}
      />
    </>
  )
}
