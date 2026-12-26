// Tests that values are saved in Redis only once and with an expiry time.
import { expect, test, vi } from 'vitest'
import { createRedisStorage } from './redisStorage.js'

const redis = vi.hoisted(() => ({ set: vi.fn() }))
vi.mock('@upstash/redis', () => ({ Redis: { fromEnv: () => redis } }))

test('a value is saved only if the key is free, and expires at the given time', async () => {
  redis.set.mockResolvedValueOnce('OK').mockResolvedValueOnce(null)
  const storage = createRedisStorage()

  expect(await storage.saveIfAbsent('key', { a: 1 }, 1_800_000_000)).toBe(true)
  expect(await storage.saveIfAbsent('key', { a: 2 }, 1_800_000_000)).toBe(false)
  expect(redis.set).toHaveBeenCalledWith('key', { a: 1 }, { nx: true, exat: 1_800_000_000 })
})
