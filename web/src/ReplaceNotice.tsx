// Reminds the testator that the new registration replaces an earlier one.
import type { Hex } from 'viem'

export function ReplaceNotice({ supersedes }: { supersedes: Hex }) {
  return (
    <p className="notice">
      This registration replaces an earlier document, which is marked as superseded when the new one is
      registered. The earlier commitment is <code>{supersedes}</code>.
    </p>
  )
}
