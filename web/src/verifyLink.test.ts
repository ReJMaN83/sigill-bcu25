// Tests the link between a certificate and the verify page.
import { expect, test } from 'vitest'
import { createVerifyPath, parseVerifyHash } from './verifyLink'

const commitment = `0x${'33'.repeat(32)}` as const
const salt = `0x${'22'.repeat(32)}` as const

test('the values are placed after # and can be read back', () => {
  const [path, hash] = createVerifyPath({ commitment, salt }).split('#')

  expect(path).toBe('/verify')
  expect(parseVerifyHash(`#${hash}`)).toEqual({ commitment, salt })
})

test('values that are not complete are ignored', () => {
  expect(parseVerifyHash('#commitment=0x12&salt=hello')).toEqual({ commitment: undefined, salt: undefined })
})
