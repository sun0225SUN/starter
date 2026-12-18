import { expect, it } from 'vitest'
import { passwordProgress, passwordSchema } from './password'

it.each([
  ['Abc1234', 'password-length'],
  ['Ab1'.padEnd(129, 'a'), 'password-length'],
  ['lowercase1', 'password-uppercase'],
  ['UPPERCASE1', 'password-lowercase'],
  ['Password', 'password-number'],
])('keeps progress and validation aligned for %s', (password, message) => {
  const result = passwordSchema.safeParse(password)
  expect(result.error?.issues[0]?.message).toBe(message)
  expect(passwordProgress(password)).toEqual({
    total: 4,
    completed: 3,
    next: message,
  })
})

it('accepts both length boundaries and reports complete progress', () => {
  for (const length of [8, 128]) {
    const password = 'Ab1'.padEnd(length, 'x')
    expect(passwordSchema.safeParse(password).success).toBe(true)
    expect(passwordProgress(password)).toEqual({
      total: 4,
      completed: 4,
      next: undefined,
    })
  }
})
