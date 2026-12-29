// Access to the DocumentRegistry contract: register a document and wait until it is stored.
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

const NOT_FOUND = 0

export interface RegisteredDocument {
  transactionHash: Hex
  registeredAt: number
  witnesses: readonly [Address, Address]
}

export async function sendRegistration(registration: Registration, signatures: WitnessSignature[]): Promise<Hex> {
  const [first, second] = signatures
  // The simulation finds errors, for example an expired deadline, before the user pays for a transaction.
  const { request } = await simulateContract(wagmiConfig, {
    ...contract,
    functionName: 'register',
    args: [
      registration.commitment,
      zeroHash,
      BigInt(registration.deadline),
      [first.witness, second.witness],
      [first.signature, second.signature],
    ],
  })
  return writeContract(wagmiConfig, request)
}

export async function waitForRegistration(commitment: Hex, transactionHash: Hex): Promise<RegisteredDocument> {
  const receipt = await waitForTransactionReceipt(wagmiConfig, { hash: transactionHash, chainId: baseSepolia.id })
  const record = await readContract(wagmiConfig, {
    ...contract,
    functionName: 'getRecord',
    args: [commitment],
    blockNumber: receipt.blockNumber,
  })
  // A wallet can replace a waiting transaction with a cancellation, which also gets a receipt.
  if (record.status === NOT_FOUND) {
    throw new Error('The transaction was cancelled, so the document is not registered. Send it again.')
  }
  const { registeredAt, witnesses } = record
  return { transactionHash: receipt.transactionHash, registeredAt: Number(registeredAt), witnesses }
}
