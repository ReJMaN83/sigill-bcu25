// Access to the DocumentRegistry contract: read a record, register a document or revoke it.
import { zeroHash, type Address, type Hex } from 'viem'
import { baseSepolia } from 'viem/chains'
import { readContract, simulateContract, waitForTransactionReceipt, writeContract } from 'wagmi/actions'
import type { Registration } from './registration'
import { registryAbi } from './registryAbi'
import type { WitnessSignature } from './sessionApi'
import { wagmiConfig } from './wagmiConfig'

const contract = {
  address: import.meta.env.VITE_CONTRACT_ADDRESS as Address,
  abi: registryAbi,
  chainId: baseSepolia.id,
}

// The same order as the Status enum in the contract.
const statuses = ['notFound', 'active', 'superseded', 'revoked'] as const

export interface DocumentRecord {
  status: (typeof statuses)[number]
  owner: Address
  registeredAt: number
  witnesses: readonly [Address, Address]
  supersededBy: Hex
}

export interface RegisteredDocument {
  transactionHash: Hex
  registeredAt: number
  witnesses: readonly [Address, Address]
}

// Without a block number, the record is read as it is right now.
export async function getRecord(commitment: Hex, blockNumber?: bigint): Promise<DocumentRecord> {
  const record = await readContract(wagmiConfig, {
    ...contract,
    functionName: 'getRecord',
    args: [commitment],
    blockNumber,
  })
  return { ...record, status: statuses[record.status], registeredAt: Number(record.registeredAt) }
}

export async function sendRegistration(registration: Registration, signatures: WitnessSignature[]): Promise<Hex> {
  const [first, second] = signatures
  // The simulation finds errors, for example an expired deadline, before the user pays for a transaction.
  const { request } = await simulateContract(wagmiConfig, {
    ...contract,
    functionName: 'register',
    args: [
      registration.commitment,
      registration.supersedes ?? zeroHash,
      BigInt(registration.deadline),
      [first.witness, second.witness],
      [first.signature, second.signature],
    ],
  })
  return writeContract(wagmiConfig, request)
}

export async function waitForRegistration(commitment: Hex, transactionHash: Hex): Promise<RegisteredDocument> {
  const receipt = await waitForTransactionReceipt(wagmiConfig, { hash: transactionHash, chainId: baseSepolia.id })
  const { status, registeredAt, witnesses } = await getRecord(commitment, receipt.blockNumber)
  // A wallet can replace a waiting transaction with a cancellation, which also gets a receipt.
  if (status === 'notFound') {
    throw new Error('The transaction was cancelled, so the document is not registered. Send it again.')
  }
  return { transactionHash: receipt.transactionHash, registeredAt, witnesses }
}

export async function revokeDocument(commitment: Hex): Promise<DocumentRecord> {
  const { request } = await simulateContract(wagmiConfig, { ...contract, functionName: 'revoke', args: [commitment] })
  const hash = await writeContract(wagmiConfig, request)
  const receipt = await waitForTransactionReceipt(wagmiConfig, { hash, chainId: baseSepolia.id })
  const record = await getRecord(commitment, receipt.blockNumber)
  if (record.status !== 'revoked') {
    throw new Error('The transaction was cancelled, so the document is not revoked.')
  }
  return record
}
