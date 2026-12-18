import { describe, expect, it } from 'vitest'
import { signUpSchema } from './schema'

describe('signUpSchema', () => {
  const validInput = {
    name: 'Starter Admin',
    email: 'admin@example.com',
    password: 'Starter123',
  }

  it('accepts a single password and trims the name', () => {
    expect(
      signUpSchema.parse({ ...validInput, name: '  Starter Admin ' }),
    ).toEqual(validInput)
  })

  it('rejects blank names and invalid passwords', () => {
    const result = signUpSchema.safeParse({
      ...validInput,
      name: '   ',
      password: 'short',
    })
    expect(result.error?.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: ['name'], message: 'name-length' }),
        expect.objectContaining({
          path: ['password'],
          message: 'password-length',
        }),
      ]),
    )
  })
})
