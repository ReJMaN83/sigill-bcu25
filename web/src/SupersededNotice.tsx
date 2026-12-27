// Leads from a replaced document to the newer one.
import { Link } from 'react-router'
import type { Hex } from 'viem'
import { createVerifyPath } from './verifyLink'

export function SupersededNotice({ newerCommitment }: { newerCommitment: Hex }) {
  return (
    <p className="notice">
      This is not the latest version.{' '}
      <Link to={createVerifyPath({ commitment: newerCommitment })}>See the newer registration</Link>
    </p>
  )
}
