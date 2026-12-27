// An ongoing registration, from when the signing session is created until the document is registered.
import type { Address, Hex } from 'viem'
import type { SelectedDocument } from './DocumentStep'
import { createSession } from './sessionApi'

export interface Registration {
  fileName: string
  salt: Hex
  commitment: Hex
  testator: Address
  deadline: number
  sessionId: string
  transactionHash?: Hex
}

// One hour less than the 24 hours of the session, so the signatures expire first.
const DEADLINE_SECONDS = 23 * 60 * 60

export async function startRegistration(document: SelectedDocument, testator: Address): Promise<Registration> {
  const { fileName, salt, commitment } = document
  const deadline = Math.floor(Date.now() / 1000) + DEADLINE_SECONDS
  // The salt stays on this device. The relay only gets the commitment.
  const sessionId = await createSession({ commitment, testator, deadline })
  return { fileName, salt, commitment, testator, deadline, sessionId }
}
