// Storage in memory for the tests, with the same expiry rule as Redis.
import type { Storage } from './storage.js'

export function createMemoryStorage(): Storage {
  const entries = new Map<string, { json: string; expiresAt: number }>()

  function readEntry(key: string) {
    const entry = entries.get(key)
    return entry && entry.expiresAt > Date.now() / 1000 ? entry : null
  }

  return {
    async saveIfAbsent(key, value, expiresAt) {
      if (readEntry(key)) {
        return false
      }
      entries.set(key, { json: JSON.stringify(value), expiresAt })
      return true
    },
    async read(key) {
      const entry = readEntry(key)
      return entry ? JSON.parse(entry.json) : null
    },
  }
}
