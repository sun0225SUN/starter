import { describe, expect, it } from 'vitest'
import { signInSchema } from './schema'

describe('signInSchema', () => {
  it('accepts an email and password', () => {
    expect(
      signInSchema.safeParse({ email: 'hello@example.com', password: 'secret' })
        .success,
    ).toBe(true)
  })

  it('rejects invalid credentials with field messages', () => {
    const result = signInSchema.safeParse({ email: 'hello', password: '' })

    expect(result.error?.issues).toMatchObject([
      { path: ['email'], message: 'email-invalid' },
      { path: ['password'], message: 'password-required' },
    ])
  })
})
