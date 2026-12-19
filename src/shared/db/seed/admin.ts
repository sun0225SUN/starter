import { randomUUID } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { and, eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import { SUPER_ADMIN_ROLE } from '@/shared/auth/roles'
import * as schema from '../schema'

const DEFAULT_SUPER_ADMIN = {
  email: 'admin@gmail.com',
  password: 'starter',
  name: 'Super Admin Starter',
} as const

export async function seedSuperAdmin(db: PostgresJsDatabase<typeof schema>) {
  const email = DEFAULT_SUPER_ADMIN.email.toLowerCase()
  const hashedPassword = await hashPassword(DEFAULT_SUPER_ADMIN.password)

  const status = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(schema.user)
      .where(eq(schema.user.email, email))
      .limit(1)

    if (!existing) {
      const userId = randomUUID()
      await tx.insert(schema.user).values({
        id: userId,
        name: DEFAULT_SUPER_ADMIN.name,
        email,
        emailVerified: true,
        role: SUPER_ADMIN_ROLE,
      })
      await tx.insert(schema.account).values({
        id: randomUUID(),
        accountId: userId,
        providerId: 'credential',
        userId,
        password: hashedPassword,
      })
      return 'created' as const
    }

    if (existing.role !== SUPER_ADMIN_ROLE || !existing.emailVerified) {
      await tx
        .update(schema.user)
        .set({ role: SUPER_ADMIN_ROLE, emailVerified: true })
        .where(eq(schema.user.id, existing.id))
    }

    const [credential] = await tx
      .select({ id: schema.account.id })
      .from(schema.account)
      .where(
        and(
          eq(schema.account.userId, existing.id),
          eq(schema.account.providerId, 'credential'),
        ),
      )
      .limit(1)

    if (!credential) {
      await tx.insert(schema.account).values({
        id: randomUUID(),
        accountId: existing.id,
        providerId: 'credential',
        userId: existing.id,
        password: hashedPassword,
      })
    }

    return 'existing' as const
  })

  console.info(
    status === 'created'
      ? `Created super admin account: ${email}`
      : `Super admin account already exists: ${email}`,
  )
}
