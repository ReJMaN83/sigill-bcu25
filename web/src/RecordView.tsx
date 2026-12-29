// Shows what the contract says about a commitment.
import { useQuery } from '@tanstack/react-query'
import type { Hex } from 'viem'
import { baseSepolia } from 'viem/chains'
import { explainError } from './explainError'
import { NotFoundHelp } from './NotFoundHelp'
import { OwnerActions } from './OwnerActions'
import { getRecord, type DocumentRecord } from './registry'
import { SupersededNotice } from './SupersededNotice'

const headings = {
  active: 'Active: registered, and not replaced or revoked',
  superseded: 'Superseded: replaced by a newer document',
  revoked: 'Revoked: the owner has withdrawn this document',
}

export function RecordView({ commitment }: { commitment: Hex }) {
  const { data: record, error } = useQuery({
    queryKey: ['record', commitment],
    queryFn: () => getRecord(commitment),
  })

  if (error) {
    return <p role="alert">{explainError(error)}</p>
  }
  if (!record) {
    return <p role="status">Reading the blockchain…</p>
  }
  if (record.status === 'notFound') {
    return <NotFoundHelp />
  }
  return (
    <>
      <h2>{headings[record.status]}</h2>
      {record.status === 'superseded' && <SupersededNotice newerCommitment={record.supersededBy} />}
      <RecordDetails commitment={commitment} record={record} />
      {record.status === 'active' && <OwnerActions commitment={commitment} owner={record.owner} />}
    </>
  )
}

function RecordDetails({ commitment, record }: { commitment: Hex; record: DocumentRecord }) {
  const contractUrl = `${baseSepolia.blockExplorers.default.url}/address/${import.meta.env.VITE_CONTRACT_ADDRESS}`

  return (
    <>
      <dl>
        <dt>Registered</dt>
        <dd>{new Date(record.registeredAt * 1000).toLocaleString(undefined, { timeZoneName: 'short' })}</dd>
        <dt>Registered by</dt>
        <dd><code>{record.owner}</code></dd>
        <dt>Witnesses</dt>
        <dd><code>{record.witnesses[0]}</code></dd>
        <dd><code>{record.witnesses[1]}</code></dd>
        <dt>Commitment</dt>
        <dd><code>{commitment}</code></dd>
      </dl>
      <p>
        <a href={contractUrl}>See the contract on Basescan</a>
      </p>
    </>
  )
}
