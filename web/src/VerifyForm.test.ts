// Tests which commitment a selected file and salt give.
import { expect, test, vi } from 'vitest'
import { calculateCommitment } from './VerifyForm'

vi.mock('./wagmiConfig', () => ({ wagmiConfig: {} }))

const salt = `0x${'22'.repeat(32)}`
const original = await calculateCommitment(new File(['signed will'], 'will.pdf'), salt)

test('a renamed copy gives the same commitment', async () => {
  expect(await calculateCommitment(new File(['signed will'], 'copy.pdf'), salt)).toBe(original)
})

test('a re-saved file gives another commitment', async () => {
  expect(await calculateCommitment(new File(['signed will, saved again'], 'will.pdf'), salt)).not.toBe(original)
})

test('an incomplete salt is explained', async () => {
  await expect(calculateCommitment(new File([], 'will.pdf'), '0x1234')).rejects.toThrow('salt is not complete')
})

test('a missing file is explained', async () => {
  await expect(calculateCommitment(undefined, salt)).rejects.toThrow('Select the registered file')
})
