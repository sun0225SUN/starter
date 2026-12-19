import { beforeEach, expect, it, vi } from 'vitest'
import { createTRPCContext } from '@/shared/api/trpc'
import { usersRouter } from './router'

const { limit, write, insert, session } = vi.hoisted(() => ({
  limit: vi.fn(),
  write: vi.fn(),
  insert: vi.fn(),
  session: vi.fn(),
}))
vi.mock('server-only', () => ({}))
vi.mock('better-auth/crypto', () => ({ hashPassword: async () => 'hashed' }))
vi.mock('@/shared/auth/index.server', async () => ({
  auth: { api: { getSession: session } },
  isAdmin: (await import('@/shared/auth/roles')).isAdmin,
}))
vi.mock('@/shared/db', () => ({
  db: {
    select: () => ({ from: () => ({ where: () => ({ limit }) }) }),
    update: () => ({ set: () => ({ where: write }) }),
    delete: () => ({ where: write }),
    transaction: async (callback: (tx: unknown) => Promise<void>) =>
      callback({ insert: () => ({ values: insert }) }),
  },
}))
const caller = usersRouter.createCaller(createTRPCContext())
const input = { name: 'Alice', role: 'user', emailVerified: true } as const
beforeEach(() => {
  vi.clearAllMocks()
  session.mockResolvedValue({ user: { id: 'actor', role: 'admin' } })
})
it('creates a normalized account with a hashed password', async () => {
  limit.mockResolvedValueOnce([])
  const { id } = await caller.create({
    ...input,
    email: 'Alice@example.org',
    password: 'Secure123',
  })
  expect(insert).toHaveBeenNthCalledWith(1, {
    ...input,
    id,
    email: 'alice@example.org',
  })
  expect(insert).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ userId: id, password: 'hashed' }),
  )
})
it('blocks changing the current role and deleting the current account', async () => {
  limit.mockResolvedValueOnce([{ id: 'actor', role: 'admin' }])
  await expect(caller.update({ ...input, id: 'actor' })).rejects.toThrow(
    'CANNOT_CHANGE_OWN_ROLE',
  )
  await expect(caller.delete({ id: 'actor' })).rejects.toThrow(
    'CANNOT_DELETE_SELF',
  )
  expect(write).not.toHaveBeenCalled()
})
it('prevents administrators from targeting a super administrator', async () => {
  limit.mockResolvedValue([{ id: 'target', role: 'super_admin' }])
  await expect(caller.update({ ...input, id: 'target' })).rejects.toMatchObject(
    { code: 'FORBIDDEN' },
  )
  await expect(caller.delete({ id: 'target' })).rejects.toMatchObject({
    code: 'FORBIDDEN',
  })
  expect(write).not.toHaveBeenCalled()
})
it('updates and deletes a permitted target', async () => {
  limit.mockResolvedValue([{ id: 'target', role: 'user' }])
  await caller.update({ ...input, id: 'target' })
  await caller.delete({ id: 'target' })
  expect(write).toHaveBeenCalledTimes(2)
})
