// The live status of the two witness signatures.
import type { WitnessSignature } from './sessionApi'

export function SignatureList({ signatures }: { signatures: WitnessSignature[] }) {
  return (
    <ol>
      {[0, 1].map((index) => (
        <li key={index}>
          {signatures[index] ? <>Signed by <code>{signatures[index].witness}</code></> : 'Waiting for signature'}
        </li>
      ))}
    </ol>
  )
}
