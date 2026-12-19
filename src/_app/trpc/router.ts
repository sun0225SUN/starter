import { usersRouter } from '@/_pages/dashboard-users/index.server'
import { homeRouter } from '@/_pages/home/index.server'
import { createTRPCRouter } from '@/shared/api/trpc'

export const appRouter = createTRPCRouter({
  home: homeRouter,
  users: usersRouter,
})

export type AppRouter = typeof appRouter
