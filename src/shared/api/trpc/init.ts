import { initTRPC, TRPCError } from '@trpc/server'
import superjson from 'superjson'
import { auth, isAdmin } from '@/shared/auth/index.server'

export interface TRPCContext {
  headers: Headers
}

export function createTRPCContext(headers = new Headers()): TRPCContext {
  return { headers }
}

const t = initTRPC.context<TRPCContext>().create({ transformer: superjson })

export const createTRPCRouter = t.router
export const publicProcedure = t.procedure

export const adminProcedure = t.procedure.use(async ({ ctx, next }) => {
  const session = await auth.api.getSession({ headers: ctx.headers })
  if (!session) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  if (!isAdmin(session.user.role)) {
    throw new TRPCError({ code: 'FORBIDDEN' })
  }
  return next({ ctx: { ...ctx, session } })
})
