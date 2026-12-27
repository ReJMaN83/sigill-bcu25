// Tests that the certificate has every value that is needed to verify the document.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { Certificate } from './Certificate'

const contract = '0x00000000000000000000000000000000000000c1'
const registration = {
  fileName: 'will.pdf',
  salt: `0x${'22'.repeat(32)}`,
  commitment: `0x${'33'.repeat(32)}`,
  testator: '0x00000000000000000000000000000000000000A1',
  deadline: 1_800_000_000,
  sessionId: 'session-id',
} as const
const registered = {
  transactionHash: `0x${'44'.repeat(32)}`,
  registeredAt: 1_800_000_000,
  witnesses: ['0x00000000000000000000000000000000000000b1', '0x00000000000000000000000000000000000000b2'],
} as const

vi.mock('./wagmiConfig', () => ({ wagmiConfig: {} }))
vi.stubEnv('VITE_CONTRACT_ADDRESS', contract)
vi.stubGlobal('window', { location: { origin: 'https://sigill.example' } })
const certificate = renderToStaticMarkup(<Certificate registration={registration} registered={registered} />)

test.each([
  ['commitment', registration.commitment],
  ['salt', registration.salt],
  ['transaction', registered.transactionHash],
  ['contract', contract],
  ['network', 'Base Sepolia (chain ID 84532)'],
  ['date', '2027'],
  ['first witness', registered.witnesses[0]],
  ['second witness', registered.witnesses[1]],
  ['QR code', '<svg'],
])('the certificate shows the %s', (_name, value) => {
  expect(certificate).toContain(value)
})

test('the certificate says that the file must be kept unchanged', () => {
  expect(certificate).toContain('Keep the registered file unchanged')
})
