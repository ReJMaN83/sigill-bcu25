// Tests that an ongoing registration survives a reload until it is removed.
import { beforeEach, expect, test, vi } from 'vitest'
import type { Registration } from './registration'
import { loadRegistration, removeRegistration, saveRegistration } from './registrationStorage'

const registration: Registration = {
  fileName: 'will.pdf',
  salt: '0x22',
  commitment: '0x33',
  testator: '0x00000000000000000000000000000000000000A1',
  deadline: 1_800_000_000,
  sessionId: 'session-id',
}

beforeEach(() => {
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  })
})

test('a saved registration can be loaded with its salt', () => {
  saveRegistration(registration)

  expect(loadRegistration()).toEqual(registration)
})

test('nothing is left after the registration is removed', () => {
  saveRegistration(registration)
  removeRegistration()

  expect(loadRegistration()).toBeNull()
})
