// GET /api/sessions/:id: returns the session and the signatures collected so far.
import { createRedisStorage } from '../../_lib/redisStorage.js'
import { readSession } from '../../_lib/sessions.js'

export function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).pathname.split('/')[3]
  return readSession(id, createRedisStorage())
}
