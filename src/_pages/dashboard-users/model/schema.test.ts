import { describe, expect, it } from 'vitest'
import {
  canAssignRole,
  canManageTarget,
  createUserSchema,
  updateUserSchema,
} from './schema'

describe('dashboard users schema and permissions', () => {
  it('normalizes email and validates create/update payloads', () => {
    const parsed = createUserSchema.parse({
      name: '  Alice  ',
      email: 'Alice@Example.com',
      password: 'Password123',
      role: 'admin',
      emailVerified: true,
    })
    for (const password of [
      'Abc123',
      'password123',
      'PASSWORD123',
      'NoNumbers',
    ]) {
      expect(createUserSchema.safeParse({ ...parsed, password }).success).toBe(
        false,
      )
    }
    expect(parsed.name).toBe('Alice')
    expect(parsed.email).toBe('alice@example.com')

    expect(
      updateUserSchema.safeParse({
        id: 'u1',
        name: 'A',
        role: 'user',
        emailVerified: true,
      }).success,
    ).toBe(false)
  })

  it('restricts super_admin management to super_admin actors', () => {
    expect(canAssignRole('admin', 'super_admin')).toBe(false)
    expect(canAssignRole('admin', 'admin')).toBe(true)
    expect(canAssignRole('super_admin', 'super_admin')).toBe(true)
    expect(canManageTarget('admin', 'super_admin')).toBe(false)
    expect(canManageTarget('admin', 'user')).toBe(true)
    expect(canManageTarget('super_admin', 'super_admin')).toBe(true)
  })
})
