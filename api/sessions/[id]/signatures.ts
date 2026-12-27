// POST /api/sessions/:id/signatures: checks and stores a witness signature.
import type { Address } from 'viem'
import { createRedisStorage } from '../../_lib/redisStorage.js'
import { submitSignature } from '../../_lib/sessions.js'

export function POST(request: Request): Promise<Response> {
  const id = new URL(request.url).pathname.split('/')[3]
  return submitSignature(id, request, createRedisStorage(), process.env.CONTRACT_ADDRESS as Address)
}
