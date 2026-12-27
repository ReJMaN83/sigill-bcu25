// POST /api/sessions: creates a signing session.
import { createRedisStorage } from '../_lib/redisStorage.js'
import { createSession } from '../_lib/sessions.js'

export function POST(request: Request): Promise<Response> {
  return createSession(request, createRedisStorage())
}
