// Tests that the witness signs exactly the message that the contract checks.
import { hashTypedData } from 'viem'
import { signTypedData } from 'wagmi/actions'
import { expect, test, vi } from 'vitest'
import { signAttestation } from './attestation'

vi.mock('./wagmiConfig', () => ({ wagmiConfig: {} }))
vi.mock('wagmi/actions', () => ({ signTypedData: vi.fn() }))

// The expected value was calculated separately with Foundry's cast, from the EIP-712 specification.
test('the signed message has the hash that the contract expects', async () => {
  vi.stubEnv('VITE_CONTRACT_ADDRESS', '0x00000000000000000000000000000000000000c1')
  await signAttestation({
    commitment: `0x${'ab'.repeat(32)}`,
    testator: '0x00000000000000000000000000000000000000A1',
    deadline: 1800000000,
  })

  const message = vi.mocked(signTypedData).mock.calls[0][1] as Parameters<typeof hashTypedData>[0]
  expect(hashTypedData(message)).toBe('0x41fab6317d2277354f2303d0960a2fb2b47555afdfc5cf2cf1e2e64dd4dc75a6')
})
