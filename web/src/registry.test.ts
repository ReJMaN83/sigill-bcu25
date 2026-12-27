// Tests the outcome of a sent registration transaction.
import { readContract, waitForTransactionReceipt } from 'wagmi/actions'
import { beforeEach, expect, test, vi } from 'vitest'
import { waitForRegistration } from './registry'

vi.mock('./wagmiConfig', () => ({ wagmiConfig: {} }))
vi.mock('wagmi/actions', () => ({ readContract: vi.fn(), waitForTransactionReceipt: vi.fn() }))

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
