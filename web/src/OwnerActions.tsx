// Lets the owner of an active record replace or revoke it.
import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { isAddressEqual, type Address, type Hex } from 'viem'
import { useConnection } from 'wagmi'
import { ActionButton } from './ActionButton'
import { LoginPanel } from './LoginPanel'
import { revokeDocument } from './registry'

export function OwnerActions({ commitment, owner }: { commitment: Hex; owner: Address }) {
  const { address } = useConnection()
  const isOwner = address !== undefined && isAddressEqual(address, owner)

  return (
    <details>
      <summary>Are you the owner? Replace or revoke this document</summary>
      <LoginPanel />
      {isOwner ? <OwnerButtons commitment={commitment} /> : <p>Log in with the wallet that registered it.</p>}
    </details>
  )
}

function OwnerButtons({ commitment }: { commitment: Hex }) {
  const queryClient = useQueryClient()

  async function handleRevoke() {
    if (window.confirm('Revoke this document? This cannot be undone.')) {
      const record = await revokeDocument(commitment)
      queryClient.setQueryData(['record', commitment], record)
    }
  }

  return (
    <>
      <p>
        <Link to={`/register?supersedes=${commitment}`}>Replace with a new document</Link>
      </p>
      <ActionButton label="Revoke" busyLabel="Waiting for the network…" action={handleRevoke} />
    </>
  )
}
