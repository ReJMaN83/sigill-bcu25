// Tests the outcome of sent transactions, and which record a registration replaces.
import { zeroHash } from 'viem'
import { readContract, simulateContract, waitForTransactionReceipt } from 'wagmi/actions'
import { beforeEach, expect, test, vi } from 'vitest'
import { revokeDocument, sendRegistration, waitForRegistration } from './registry'

vi.mock('./wagmiConfig', () => ({ wagmiConfig: {} }))
vi.mock('wagmi/actions', () => ({
  readContract: vi.fn(),
  simulateContract: vi.fn(async () => ({ request: {} })),
  waitForTransactionReceipt: vi.fn(),
  writeContract: vi.fn(async () => '0x5107'),
}))

const witnesses = ['0x00000000000000000000000000000000000000b1', '0x00000000000000000000000000000000000000b2']

beforeEach(() => {
  vi.mocked(waitForTransactionReceipt, { partial: true }).mockResolvedValue({ transactionHash: '0xfa57', blockNumber: 1n })
})

test('a confirmed registration returns time, witnesses and the final transaction', async () => {
  vi.mocked(readContract).mockResolvedValue({ status: 1, registeredAt: 1_800_000_000n, witnesses })

  const registered = await waitForRegistration('0x33', '0x5107')

  expect(registered).toEqual({ transactionHash: '0xfa57', registeredAt: 1_800_000_000, witnesses })
})

test('a transaction that was cancelled in the wallet is not a registration', async () => {
  vi.mocked(readContract).mockResolvedValue({ status: 0, registeredAt: 0n, witnesses })

  await expect(waitForRegistration('0x33', '0x5107')).rejects.toThrow('cancelled')
})

test.each([
  ['an earlier document', '0x44', '0x44'],
  ['nothing', undefined, zeroHash],
] as const)('a registration that replaces %s tells the contract so', async (_name, supersedes, expected) => {
  const registration = {
    fileName: 'will.pdf',
    salt: '0x22',
    commitment: '0x33',
    testator: '0x00000000000000000000000000000000000000A1',
    deadline: 1_800_000_000,
    sessionId: 'session-id',
    supersedes,
  } as const
  const signature = { witness: '0x00000000000000000000000000000000000000b1', signature: '0x' } as const

  await sendRegistration(registration, [signature, signature])

  const parameters = vi.mocked(simulateContract).mock.lastCall?.[1]
  expect(parameters).toMatchObject({ functionName: 'register', args: ['0x33', expected, 1_800_000_000n, {}, {}] })
})

test('a revocation that was cancelled in the wallet is reported', async () => {
  vi.mocked(readContract).mockResolvedValue({ status: 1, registeredAt: 1n, witnesses })

  await expect(revokeDocument('0x33')).rejects.toThrow('not revoked')
})
