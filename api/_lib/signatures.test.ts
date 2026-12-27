// Tests for submitting signatures, with real signatures and storage in memory.
import { beforeEach, expect, test } from 'vitest'
import { createMemoryStorage } from './memoryStorage.js'
import { readSession } from './sessions.js'
import type { Storage } from './storage.js'
import { expectError, firstWitness, newSession, secondWitness, sign, submit, testator, thirdWitness } from './testHelpers.js'

let storage: Storage

beforeEach(() => {
  storage = createMemoryStorage()
})

test('two witnesses who sign at the same time are both stored', async () => {
  const id = await newSession(storage)
  const signatures = [await sign(firstWitness), await sign(secondWitness)]
  await Promise.all([
    submit(storage, id, firstWitness.address, signatures[0]),
    submit(storage, id, secondWitness.address, signatures[1]),
  ])

  const session = await (await readSession(id, storage)).json()
  expect(session).toMatchObject({
    signatures: [
      { witness: firstWitness.address, signature: signatures[0] },
      { witness: secondWitness.address, signature: signatures[1] },
    ],
  })
})

test('a signature from someone else than the stated witness is rejected', async () => {
  const response = await submit(storage, await newSession(storage), firstWitness.address, await sign(secondWitness))

  await expectError(response, 400, 'does not match')
})

test('a signature for another commitment is rejected', async () => {
  const signature = await sign(firstWitness, `0x${'cd'.repeat(32)}`)

  await expectError(await submit(storage, await newSession(storage), firstWitness.address, signature), 400, 'does not match')
})

test('a malformed signature is rejected', async () => {
  await expectError(await submit(storage, await newSession(storage), firstWitness.address, '0x1234'), 400, 'required')
})

test('a signature that cannot be recovered is rejected', async () => {
  const signature = `0x${'ff'.repeat(64)}1b`

  await expectError(await submit(storage, await newSession(storage), firstWitness.address, signature), 400, 'does not match')
})

test('the testator is rejected as witness', async () => {
  const response = await submit(storage, await newSession(storage), testator.address, await sign(testator))

  await expectError(response, 400, 'testator cannot be a witness')
})

test('a witness who has already signed is rejected', async () => {
  const id = await newSession(storage)
  await submit(storage, id, firstWitness.address, await sign(firstWitness))

  await expectError(await submit(storage, id, firstWitness.address, await sign(firstWitness)), 409, 'already signed')
})

test('a third signature is rejected', async () => {
  const id = await newSession(storage)
  await submit(storage, id, firstWitness.address, await sign(firstWitness))
  await submit(storage, id, secondWitness.address, await sign(secondWitness))

  await expectError(await submit(storage, id, thirdWitness.address, await sign(thirdWitness)), 409, 'Two witnesses')
})

test('a signature for an unknown session is rejected', async () => {
  await expectError(await submit(storage, 'unknown', firstWitness.address, await sign(firstWitness)), 404, 'expired')
})
