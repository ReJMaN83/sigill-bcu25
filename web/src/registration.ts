// An ongoing registration, from when the signing session is created until the document is registered.
import { isAddressEqual, type Address, type Hex } from 'viem'
import type { SelectedDocument } from './DocumentStep'
import { getRecord } from './registry'
import { createSession } from './sessionApi'

export interface Registration {
  fileName: string
  salt: Hex
  commitment: Hex
  testator: Address
  deadline: number
  sessionId: string
  supersedes?: Hex
  transactionHash?: Hex
}

// One hour less than the 24 hours of the session, so the signatures expire first.
const DEADLINE_SECONDS = 23 * 60 * 60

// Checked before the witnesses sign, so that their signatures are not wasted.
async function checkCanReplace(supersedes: Hex, testator: Address) {
  const { status, owner } = await getRecord(supersedes)
  if (status !== 'active') {
    throw new Error('The earlier document is not active, so it cannot be replaced.')
  }
  if (!isAddressEqual(owner, testator)) {
    throw new Error('Only the wallet that registered the earlier document can replace it.')
  }
}

export async function startRegistration(
  document: SelectedDocument,
  testator: Address,
  supersedes?: Hex,
): Promise<Registration> {
  if (supersedes) {
    await checkCanReplace(supersedes, testator)
  }
  const { fileName, salt, commitment } = document
  const deadline = Math.floor(Date.now() / 1000) + DEADLINE_SECONDS
  // The salt stays on this device. The relay only gets the commitment.
  const sessionId = await createSession({ commitment, testator, deadline })
  return { fileName, salt, commitment, testator, deadline, sessionId, supersedes }
}
