// Checks that request bodies have the expected shape before they are used.
import { isAddress, isHash, type Address, type Hex } from 'viem'
import type { Attestation } from './attestation.js'

export interface WitnessSignature {
  witness: Address
  signature: Hex
}

// r and s are 64 bytes and v is 27 or 28 (hex 1b or 1c), the only form the contract accepts.
const SIGNATURE_PATTERN = /^0x[0-9a-f]{128}(1b|1c)$/i

export async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json()
    return Object(body)
  } catch {
    return {}
  }
}

export function parseAttestation(body: Record<string, unknown>): Attestation | null {
  const { commitment, testator, deadline } = body
  if (typeof commitment !== 'string' || !isHash(commitment)) {
    return null
  }
  if (typeof testator !== 'string' || !isAddress(testator)) {
    return null
  }
  if (typeof deadline !== 'number' || !Number.isSafeInteger(deadline) || deadline <= Date.now() / 1000) {
    return null
  }
  return { commitment, testator, deadline }
}

export function parseWitnessSignature(body: Record<string, unknown>): WitnessSignature | null {
  const { witness, signature } = body
  if (typeof witness !== 'string' || !isAddress(witness)) {
    return null
  }
  if (typeof signature !== 'string' || !SIGNATURE_PATTERN.test(signature)) {
    return null
  }
  return { witness, signature: signature as Hex }
}
