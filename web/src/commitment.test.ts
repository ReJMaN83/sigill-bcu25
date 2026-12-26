// Tests for the file hash, the salt and the commitment.
import { expect, test } from 'vitest'
import { computeCommitment, createSalt, hashFile } from './commitment'

// The published SHA-256 test vector for the text "abc".
const ABC_HASH = '0xba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'

test('the file hash is the SHA-256 of the content', async () => {
  expect(await hashFile(new File(['abc'], 'will.pdf'))).toBe(ABC_HASH)
})

test('a renamed file gives the same hash', async () => {
  expect(await hashFile(new File(['abc'], 'renamed copy.pdf'))).toBe(ABC_HASH)
})

test('changed content gives another hash', async () => {
  expect(await hashFile(new File(['abd'], 'will.pdf'))).not.toBe(ABC_HASH)
})

test('the salt is 32 bytes', () => {
  expect(createSalt()).toMatch(/^0x[0-9a-f]{64}$/)
})

test('every salt is new', () => {
  expect(createSalt()).not.toBe(createSalt())
})

// The expected value was calculated separately with Foundry's cast keccak.
test('the commitment is keccak256 of the file hash followed by the salt', () => {
  const salt = `0x${'11'.repeat(32)}` as const
  expect(computeCommitment(ABC_HASH, salt)).toBe(
    '0x00c50f5c4dd7625af262243e5475ab561c5511cbccf95d1124c7a9df8a2b787f',
  )
})
