// Decides what a person who opens the witness link can do.
import { isAddressEqual, type Address } from 'viem'
import type { Session } from './sessionApi'

export type WitnessStatus = 'signed' | 'full' | 'expired' | 'loggedOut' | 'testator' | 'ready'

export function getWitnessStatus(session: Session, address: Address | undefined): WitnessStatus {
  if (address && session.signatures.some(({ witness }) => isAddressEqual(witness, address))) {
    return 'signed'
  }
  if (session.signatures.length === 2) {
    return 'full'
  }
  if (session.deadline <= Date.now() / 1000) {
    return 'expired'
  }
  if (!address) {
    return 'loggedOut'
  }
  return isAddressEqual(address, session.testator) ? 'testator' : 'ready'
}
