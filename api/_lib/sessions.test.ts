// Tests for creating and reading signing sessions, and that they expire.
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createMemoryStorage } from './memoryStorage.js'
import { createSession, readSession } from './sessions.js'
import type { Storage } from './storage.js'
import { expectError, firstWitness, newSession, post, sign, submit, validSession } from './testHelpers.js'

const HOUR = 60 * 60 * 1000

let storage: Storage

beforeEach(() => {
  vi.useFakeTimers()
  storage = createMemoryStorage()
})

afterEach(() => {
  vi.useRealTimers()
})

test('a created session can be read', async () => {
  const response = await readSession(await newSession(storage), storage)

  expect(await response.json()).toEqual({
    ...validSession,
    expiresAt: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
    signatures: [],
  })
})

test.each([
  ['commitment', { commitment: '0x1234' }],
  ['testator', { testator: 'not an address' }],
  ['deadline that has passed', { deadline: 1 }],
])('a session with an invalid %s is rejected', async (_name, change) => {
  const body = { ...validSession, ...change }

  await expectError(await createSession(post(body), storage), 400, 'required')
})

test('a body that is not JSON is rejected', async () => {
  const request = new Request('http://localhost/api', { method: 'POST', body: 'not json' })

  await expectError(await createSession(request, storage), 400, 'required')
})

test('an unknown session is not found', async () => {
  await expectError(await readSession('unknown', storage), 404, 'does not exist or has expired')
})

test('a session and its signatures are gone after 24 hours', async () => {
  const id = await newSession(storage)
  vi.advanceTimersByTime(23 * HOUR)
  await submit(storage, id, firstWitness.address, await sign(firstWitness))
  vi.advanceTimersByTime(HOUR)

  expect((await readSession(id, storage)).status).toBe(404)
  expect(await storage.read(`signature:${id}:1`)).toBeNull()
})
