// The message a witness signs. It is a signature, not a transaction, so it costs nothing.
import type { Address, Hex } from 'viem'
import { baseSepolia } from 'viem/chains'
import { signTypedData } from 'wagmi/actions'
import { wagmiConfig } from './wagmiConfig'

export interface Attestation {
  commitment: Hex
  testator: Address
  deadline: number
}

// Must describe exactly the same message as ATTESTATION_TYPEHASH in the contract.
const types = {
  Attestation: [
    { name: 'commitment', type: 'bytes32' },
    { name: 'testator', type: 'address' },
    { name: 'deadline', type: 'uint256' },
  ],
} as const

export function signAttestation({ commitment, testator, deadline }: Attestation): Promise<Hex> {
  return signTypedData(wagmiConfig, {
    // Step 1: the domain ties the signature to one contract on one chain.
    domain: {
      name: 'DocumentRegistry',
      version: '1',
      chainId: baseSepolia.id,
      verifyingContract: import.meta.env.VITE_CONTRACT_ADDRESS,
    },
    // Step 2: the message. The wallet shows these values to the witness.
    types,
    primaryType: 'Attestation',
    message: { commitment, testator, deadline: BigInt(deadline) },
  })
}
