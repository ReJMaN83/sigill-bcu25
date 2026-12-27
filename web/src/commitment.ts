// Turns a file into the commitment that is registered on-chain. Nothing here leaves the device.
import { bytesToHex, concat, keccak256, type Hex } from 'viem'

// Step 1: SHA-256 of the file's bytes. The file name is not part of the bytes,
// so a renamed copy gives the same hash.
export async function hashFile(file: File): Promise<Hex> {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return bytesToHex(new Uint8Array(digest))
}

// Step 2: 32 random bytes. Without them, someone could guess the document by
// hashing likely texts and comparing with the public commitment.
export function createSalt(): Hex {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(32)))
}

// Step 3: join the two 32-byte values, file hash first, and hash them with keccak256.
export function computeCommitment(fileHash: Hex, salt: Hex): Hex {
  return keccak256(concat([fileHash, salt]))
}
