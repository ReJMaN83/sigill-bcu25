// Calls to the relay API. Only the commitment, addresses and signatures are sent, never the file or the salt.
import type { Address, Hex } from 'viem'
import type { Attestation } from './attestation'

export interface WitnessSignature {
  witness: Address
  signature: Hex
}

export interface Session extends Attestation {
  signatures: WitnessSignature[]
}

async function callApi<T>(path: string, body?: object): Promise<T> {
  const options = body ? { method: 'POST', body: JSON.stringify(body) } : undefined
  let response: Response
  try {
    response = await fetch(`/api/sessions${path}`, options)
  } catch {
    throw new Error('The server could not be reached. Check your connection and try again.')
  }

  const result = await response.json().catch(() => ({ error: 'The server did not answer correctly. Try again.' }))
  if (!response.ok) {
    throw new Error(result.error)
  }
  return result
}

export async function createSession({ commitment, testator, deadline }: Attestation): Promise<string> {
  const { id } = await callApi<{ id: string }>('', { commitment, testator, deadline })
  return id
}

export function readSession(id: string): Promise<Session> {
  return callApi(`/${id}`)
}

export function submitSignature(id: string, signature: WitnessSignature): Promise<WitnessSignature> {
  return callApi(`/${id}/signatures`, signature)
}
