// The three operations on signing sessions: create, read and submit a signature.
import { randomUUID } from 'node:crypto'
import { isAddressEqual, type Address } from 'viem'
import { recoverWitness, type Attestation } from './attestation.js'
import type { Storage } from './storage.js'
import { parseAttestation, parseWitnessSignature, readJsonObject, type WitnessSignature } from './validation.js'

interface Session extends Attestation {
  expiresAt: number
}

const SESSION_LIFETIME_SECONDS = 24 * 60 * 60

export async function createSession(request: Request, storage: Storage): Promise<Response> {
  const attestation = parseAttestation(await readJsonObject(request))
  if (!attestation) {
    return errorResponse(400, 'A valid commitment, testator address and future deadline are required.')
  }

  const id = randomUUID()
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_LIFETIME_SECONDS
  const session: Session = { ...attestation, expiresAt }
  await storage.saveIfAbsent(`session:${id}`, session, expiresAt)
  return Response.json({ id }, { status: 201 })
}

export async function readSession(id: string, storage: Storage): Promise<Response> {
  const session = await storage.read<Session>(`session:${id}`)
  if (!session) {
    return errorResponse(404, 'The session does not exist or has expired.')
  }

  const first = await storage.read<WitnessSignature>(`signature:${id}:1`)
  const second = await storage.read<WitnessSignature>(`signature:${id}:2`)
  const signatures = [first, second].filter((signature) => signature !== null)
  return Response.json({ ...session, signatures })
}

export async function submitSignature(
  id: string,
  request: Request,
  storage: Storage,
  contract: Address,
): Promise<Response> {
  const submitted = parseWitnessSignature(await readJsonObject(request))
  if (!submitted) {
    return errorResponse(400, 'A valid witness address and signature are required.')
  }
  const session = await storage.read<Session>(`session:${id}`)
  if (!session) {
    return errorResponse(404, 'The session does not exist or has expired.')
  }
  if (isAddressEqual(submitted.witness, session.testator)) {
    return errorResponse(400, 'The testator cannot be a witness.')
  }
  if (!(await isSignedByWitness(session, contract, submitted))) {
    return errorResponse(400, 'The signature does not match the witness and this document.')
  }
  return saveSignature(id, submitted, session.expiresAt, storage)
}

async function isSignedByWitness(session: Session, contract: Address, submitted: WitnessSignature) {
  const { commitment, testator, deadline } = session
  try {
    const signer = await recoverWitness({ commitment, testator, deadline }, contract, submitted.signature)
    return isAddressEqual(signer, submitted.witness)
  } catch {
    return false
  }
}

// A session has two places for signatures, and each can only be written once.
// Two witnesses who sign at the same moment can therefore not overwrite each other.
async function saveSignature(id: string, submitted: WitnessSignature, expiresAt: number, storage: Storage) {
  for (const place of [1, 2]) {
    const key = `signature:${id}:${place}`
    if (await storage.saveIfAbsent(key, submitted, expiresAt)) {
      return Response.json(submitted, { status: 201 })
    }
    const existing = await storage.read<WitnessSignature>(key)
    if (existing && isAddressEqual(existing.witness, submitted.witness)) {
      return errorResponse(409, 'This witness has already signed.')
    }
  }
  return errorResponse(409, 'Two witnesses have already signed.')
}

function errorResponse(status: number, error: string): Response {
  return Response.json({ error }, { status })
}
