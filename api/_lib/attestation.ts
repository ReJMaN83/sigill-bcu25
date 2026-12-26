// The message a witness signs, and how to find out who signed it.
import { recoverTypedDataAddress, type Address, type Hex } from 'viem'

export interface Attestation {
  commitment: Hex
  testator: Address
  deadline: number
}

const BASE_SEPOLIA_CHAIN_ID = 84532

// Must describe exactly the same message as ATTESTATION_TYPEHASH in the contract.
const types = {
  Attestation: [
    { name: 'commitment', type: 'bytes32' },
    { name: 'testator', type: 'address' },
    { name: 'deadline', type: 'uint256' },
  ],
} as const

export function recoverWitness(attestation: Attestation, contract: Address, signature: Hex): Promise<Address> {
  return recoverTypedDataAddress({
    // Step 1: the domain ties the signature to one contract on one chain.
    domain: {
      name: 'DocumentRegistry',
      version: '1',
      chainId: BASE_SEPOLIA_CHAIN_ID,
      verifyingContract: contract,
    },
    // Step 2: the message with the values from the session.
    types,
    primaryType: 'Attestation',
    message: { ...attestation, deadline: BigInt(attestation.deadline) },
    // Step 3: the signature and the hash of steps 1 and 2 together give the signer's address.
    signature,
  })
}
