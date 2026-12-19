import { expect, it, vi } from 'vitest'
import { adminProcedure, createTRPCContext, createTRPCRouter } from './init'

const getSession = vi.hoisted(() => vi.fn())
vi.mock('@/shared/auth/index.server', async () => ({
  auth: { api: { getSession } },
  isAdmin: (await import('@/shared/auth/roles')).isAdmin,
}))

const router = createTRPCRouter({
  identity: adminProcedure.query(({ ctx }) => ctx.session.user.id),
})
it.each([
  [null, 'UNAUTHORIZED'],
  [{ user: { role: 'user' } }, 'FORBIDDEN'],
] as const)('rejects unauthorized sessions (%s)', async (session, code) => {
  getSession.mockResolvedValueOnce(session)
  await expect(
    router.createCaller(createTRPCContext()).identity(),
  ).rejects.toMatchObject({ code })
})
it.each(['admin', 'super_admin'])(
  'passes the authenticated %s to the procedure',
  async (role) => {
    const headers = new Headers()
    getSession.mockResolvedValueOnce({ user: { role, id: 'actor' } })
    await expect(
      router.createCaller(createTRPCContext(headers)).identity(),
    ).resolves.toBe('actor')
    expect(getSession).toHaveBeenCalledWith({ headers })
  },
)
