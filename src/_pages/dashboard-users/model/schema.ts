import { z } from 'zod'
import { passwordSchema } from '@/shared/auth/password'
import { isSuperAdmin, type UserRole, userRoles } from '@/shared/auth/roles'

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(50),
  email: z.email().transform((value) => value.trim().toLowerCase()),
  password: passwordSchema,
  role: z.enum(userRoles),
  emailVerified: z.boolean().default(true),
})

export const updateUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(50),
  role: z.enum(userRoles),
  emailVerified: z.boolean(),
})

export const deleteUserSchema = z.object({
  id: z.string().min(1),
})

export function canAssignRole(
  actorRole: string | null | undefined,
  nextRole: UserRole,
): boolean {
  if (nextRole === 'super_admin') return isSuperAdmin(actorRole)
  return true
}

export function canManageTarget(
  actorRole: string | null | undefined,
  targetRole: string | null | undefined,
): boolean {
  if (targetRole === 'super_admin') return isSuperAdmin(actorRole)
  return true
}
