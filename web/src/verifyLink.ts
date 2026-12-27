// The link to a registration. The values come after #, so the browser never sends them to a server.
import { isHash, type Hex } from 'viem'

export interface VerifyValues {
  commitment?: Hex
  salt?: Hex
}

export function createVerifyPath({ commitment, salt }: VerifyValues): string {
  const saltPart = salt ? `&salt=${salt}` : ''
  return `/verify#commitment=${commitment}${saltPart}`
}

export function parseVerifyHash(hash: string): VerifyValues {
  const values = new URLSearchParams(hash.replace('#', ''))
  const commitment = values.get('commitment') ?? ''
  const salt = values.get('salt') ?? ''
  return {
    commitment: isHash(commitment) ? commitment : undefined,
    salt: isHash(salt) ? salt : undefined,
  }
}
