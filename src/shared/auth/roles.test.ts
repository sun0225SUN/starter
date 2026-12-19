import { describe, expect, it } from 'vitest'
import {
  DEFAULT_USER_ROLE,
  hasRole,
  isAdmin,
  isSuperAdmin,
  isUserRole,
  SUPER_ADMIN_ROLE,
} from './roles'

describe('auth roles', () => {
  it('validates known roles and rejects unknown values', () => {
    expect(isUserRole(DEFAULT_USER_ROLE)).toBe(true)
    expect(isUserRole('admin')).toBe(true)
    expect(isUserRole(SUPER_ADMIN_ROLE)).toBe(true)
    expect(isUserRole('owner')).toBe(false)
    expect(isUserRole(null)).toBe(false)
  })

  it('checks admin and super admin permissions', () => {
    expect(isSuperAdmin('super_admin')).toBe(true)
    expect(isSuperAdmin('admin')).toBe(false)
    expect(isAdmin('super_admin')).toBe(true)
    expect(isAdmin('admin')).toBe(true)
    expect(isAdmin('user')).toBe(false)
    expect(hasRole('user', ['user', 'admin'])).toBe(true)
    expect(hasRole('user', ['admin'])).toBe(false)
  })
})
