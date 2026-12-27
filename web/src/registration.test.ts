// Tests what the app sends to the relay when a registration starts, and how failures are reported.
import { beforeEach, expect, test, vi } from 'vitest'
import { startRegistration } from './registration'
import { getRecord } from './registry'

vi.mock('./registry', () => ({ getRecord: vi.fn() }))

const fetchMock = vi.fn()
const testator = '0x00000000000000000000000000000000000000A1'
const document = {
  fileName: 'will.pdf',
  fileHash: `0x${'11'.repeat(32)}`,
  salt: `0x${'22'.repeat(32)}`,
  commitment: `0x${'33'.repeat(32)}`,
} as const

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
})

test('only the commitment, the testator and the deadline are sent to the relay', async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ id: 'session-id' }))

  const registration = await startRegistration(document, testator)

  const { commitment, deadline } = registration
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ commitment, testator, deadline })
  expect(registration).toMatchObject({ salt: document.salt, sessionId: 'session-id' })
})

test('the deadline is within the 24 hours of the session', async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ id: 'session-id' }))

  const { deadline } = await startRegistration(document, testator)

  expect(deadline).toBeLessThan(Date.now() / 1000 + 24 * 60 * 60)
})

test('an error from the relay is shown as it is', async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ error: 'The session has expired.' }, { status: 404 }))

  await expect(startRegistration(document, testator)).rejects.toThrow('The session has expired.')
})

test('an unreachable relay gives a clear message', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))

  await expect(startRegistration(document, testator)).rejects.toThrow('The server could not be reached')
})

test.each([
  ['owned by someone else', { status: 'active', owner: '0x00000000000000000000000000000000000000C1' }, 'Only the wallet'],
  ['that is already revoked', { status: 'revoked', owner: testator }, 'not active'],
] as const)('a document %s cannot be replaced', async (_name, record, message) => {
  vi.mocked(getRecord, { partial: true }).mockResolvedValueOnce(record)

  await expect(startRegistration(document, testator, document.commitment)).rejects.toThrow(message)
})
