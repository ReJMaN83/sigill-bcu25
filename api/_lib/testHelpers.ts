// Accounts, signatures and requests that are shared by the session tests.
import { privateKeyToAccount } from 'viem/accounts'
import { expect } from 'vitest'
import { createSession, submitSignature } from './sessions.js'
import type { Storage } from './storage.js'

const CONTRACT = '0x00000000000000000000000000000000000000c1'
export const COMMITMENT = `0x${'ab'.repeat(32)}` as const

export const testator = privateKeyToAccount(`0x${'01'.repeat(32)}`)
export const firstWitness = privateKeyToAccount(`0x${'02'.repeat(32)}`)
export const secondWitness = privateKeyToAccount(`0x${'03'.repeat(32)}`)
export const thirdWitness = privateKeyToAccount(`0x${'04'.repeat(32)}`)

export const validSession = {
  commitment: COMMITMENT,
  testator: testator.address,
  deadline: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
}

export function post(body: unknown) {
  return new Request('http://localhost/api', { method: 'POST', body: JSON.stringify(body) })
}

export async function newSession(storage: Storage): Promise<string> {
  const response = await createSession(post(validSession), storage)
  const { id } = (await response.json()) as { id: string }
  return id
}

export function sign(account: typeof testator, commitment = COMMITMENT) {
  return account.signTypedData({
    domain: { name: 'DocumentRegistry', version: '1', chainId: 84532, verifyingContract: CONTRACT },
    types: {
      Attestation: [
        { name: 'commitment', type: 'bytes32' },
        { name: 'testator', type: 'address' },
        { name: 'deadline', type: 'uint256' },
      ],
    },
    primaryType: 'Attestation',
    message: { commitment, testator: testator.address, deadline: BigInt(validSession.deadline) },
  })
}

export function submit(storage: Storage, id: string, witness: string, signature: string) {
  return submitSignature(id, post({ witness, signature }), storage, CONTRACT)
}

export async function expectError(response: Response, status: number, message: string) {
  expect(response.status).toBe(status)
  expect(await response.json()).toEqual({ error: expect.stringContaining(message) })
}
