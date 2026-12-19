import 'server-only'

import { randomUUID } from 'node:crypto'
import { TRPCError } from '@trpc/server'
import type { TRPCOptionsProxy } from '@trpc/tanstack-react-query'
import { hashPassword } from 'better-auth/crypto'
import { desc, eq } from 'drizzle-orm'
import { adminProcedure, createTRPCRouter } from '@/shared/api/trpc'
import { isAdmin } from '@/shared/auth/roles'
import { db } from '@/shared/db'
import * as schema from '@/shared/db/schema'
import {
  canAssignRole,
  canManageTarget,
  createUserSchema,
  deleteUserSchema,
  updateUserSchema,
} from '../model/schema'

async function getManagedTarget(
  id: string,
  actorRole: string | null | undefined,
) {
  const [target] = await db
    .select({ id: schema.user.id, role: schema.user.role })
    .from(schema.user)
    .where(eq(schema.user.id, id))
    .limit(1)

  if (!target) {
    throw new TRPCError({ code: 'NOT_FOUND' })
  }

  if (!canManageTarget(actorRole, target.role))
    throw new TRPCError({ code: 'FORBIDDEN' })
  return target
}

export const usersRouter = createTRPCRouter({
  list: adminProcedure.query(async () => {
    const users = await db
      .select({
        id: schema.user.id,
        name: schema.user.name,
        email: schema.user.email,
        role: schema.user.role,
        emailVerified: schema.user.emailVerified,
        image: schema.user.image,
        createdAt: schema.user.createdAt,
        updatedAt: schema.user.updatedAt,
      })
      .from(schema.user)
      .orderBy(desc(schema.user.createdAt))

    const verified = users.filter((u) => u.emailVerified).length
    const admins = users.filter((u) => isAdmin(u.role)).length

    return {
      users,
      metrics: {
        total: users.length,
        verified,
        admins,
        unverified: users.length - verified,
      },
    }
  }),

  create: adminProcedure
    .input(createUserSchema)
    .mutation(async ({ ctx, input }) => {
      if (!canAssignRole(ctx.session.user.role, input.role)) {
        throw new TRPCError({ code: 'FORBIDDEN' })
      }

      const [existing] = await db
        .select({ id: schema.user.id })
        .from(schema.user)
        .where(eq(schema.user.email, input.email))
        .limit(1)

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'EMAIL_EXISTS',
        })
      }

      const userId = randomUUID()
      const hashedPassword = await hashPassword(input.password)

      await db.transaction(async (tx) => {
        await tx.insert(schema.user).values({
          id: userId,
          name: input.name,
          email: input.email,
          role: input.role,
          emailVerified: input.emailVerified,
        })
        await tx.insert(schema.account).values({
          id: randomUUID(),
          accountId: userId,
          providerId: 'credential',
          userId,
          password: hashedPassword,
        })
      })

      return { id: userId }
    }),

  update: adminProcedure
    .input(updateUserSchema)
    .mutation(async ({ ctx, input }) => {
      const target = await getManagedTarget(input.id, ctx.session.user.role)
      if (!canAssignRole(ctx.session.user.role, input.role)) {
        throw new TRPCError({ code: 'FORBIDDEN' })
      }

      if (target.id === ctx.session.user.id && input.role !== target.role) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'CANNOT_CHANGE_OWN_ROLE',
        })
      }

      await db
        .update(schema.user)
        .set({
          name: input.name,
          role: input.role,
          emailVerified: input.emailVerified,
        })
        .where(eq(schema.user.id, input.id))

      return { id: input.id }
    }),

  delete: adminProcedure
    .input(deleteUserSchema)
    .mutation(async ({ ctx, input }) => {
      if (input.id === ctx.session.user.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'CANNOT_DELETE_SELF',
        })
      }

      await getManagedTarget(input.id, ctx.session.user.role)
      await db.delete(schema.user).where(eq(schema.user.id, input.id))
      return { id: input.id }
    }),
})

export type UsersApi = TRPCOptionsProxy<typeof usersRouter>
