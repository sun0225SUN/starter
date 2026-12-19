export const userRoles = ['user', 'admin', 'super_admin'] as const

export type UserRole = (typeof userRoles)[number]

export const DEFAULT_USER_ROLE: UserRole = 'user'
export const SUPER_ADMIN_ROLE: UserRole = 'super_admin'

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === 'string' &&
    (userRoles as readonly string[]).includes(value)
  )
}

export function hasRole(
  role: string | null | undefined,
  allowed: readonly UserRole[],
): boolean {
  return isUserRole(role) && allowed.includes(role)
}

export function isSuperAdmin(role: string | null | undefined): boolean {
  return role === SUPER_ADMIN_ROLE
}

export function isAdmin(role: string | null | undefined): boolean {
  return hasRole(role, ['admin', 'super_admin'])
}
