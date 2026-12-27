// Storage in Upstash Redis, which deletes each value by itself when it expires.
import { Redis } from '@upstash/redis'
import type { Storage } from './storage.js'

export function createRedisStorage(): Storage {
  // Reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.
  const redis = Redis.fromEnv()

  return {
    async saveIfAbsent(key, value, expiresAt) {
      const result = await redis.set(key, value, { nx: true, exat: expiresAt })
      return result === 'OK'
    },
    read(key) {
      return redis.get(key)
    },
  }
}
