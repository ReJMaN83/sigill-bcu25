// Tests what each person who opens a witness link is allowed to do.
import { expect, test } from 'vitest'
import type { Session } from './sessionApi'
import { getWitnessStatus } from './witnessStatus'

const testator = '0x00000000000000000000000000000000000000A1'
const firstWitness = '0x00000000000000000000000000000000000000b1'
const secondWitness = '0x00000000000000000000000000000000000000b2'
const stranger = '0x00000000000000000000000000000000000000C1'
const signedByFirst = { witness: firstWitness, signature: '0x' } as const
const signedBySecond = { witness: secondWitness, signature: '0x' } as const

const session: Session = {
  commitment: '0x',
  testator,
  deadline: Math.floor(Date.now() / 1000) + 60,
  signatures: [signedByFirst],
}

test('a new witness can sign', () => {
  expect(getWitnessStatus(session, secondWitness)).toBe('ready')
})

test('a witness who has signed gets a confirmation', () => {
  expect(getWitnessStatus(session, firstWitness)).toBe('signed')
})

test('nobody can sign after two signatures', () => {
  expect(getWitnessStatus({ ...session, signatures: [signedByFirst, signedBySecond] }, stranger)).toBe('full')
})

test('nobody can sign after the deadline', () => {
  expect(getWitnessStatus({ ...session, deadline: 1 }, secondWitness)).toBe('expired')
})

test('the testator cannot sign as witness', () => {
  expect(getWitnessStatus(session, testator)).toBe('testator')
})

test('a witness must log in first', () => {
  expect(getWitnessStatus(session, undefined)).toBe('loggedOut')
})
