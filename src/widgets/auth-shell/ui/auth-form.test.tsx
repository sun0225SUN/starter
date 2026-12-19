import { act, cleanup, renderHook } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, expect, it, vi } from 'vitest'
import { z } from 'zod'
import messages from '../../../../messages/zh.json'
import { useAuthForm } from './auth-form'

const { push, refresh } = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
}))
vi.mock('@/shared/i18n/navigation', () => ({
  useRouter: () => ({ push, refresh }),
}))
vi.mock('@/shared/auth', () => ({ signIn: { social: vi.fn() } }))
afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

it('replaces callback errors with a localized message and clears it on retry', async () => {
  const submit = vi
    .fn()
    .mockResolvedValueOnce({
      error: { message: 'Internal failure' },
      data: null,
    })
    .mockResolvedValueOnce({ error: null, data: {} })
  const schema = z.object({ email: z.email(), password: z.string() })
  const { result } = renderHook(
    () =>
      useAuthForm({
        mode: 'sign-in',
        defaultValues: { email: 'ada@example.com', password: 'Password123' },
        schema,
        submit,
      }),
    {
      wrapper: ({ children }) => (
        <NextIntlClientProvider locale='zh' messages={messages} timeZone='UTC'>
          {children}
        </NextIntlClientProvider>
      ),
    },
  )
  expect(result.current.formProps.error).toBeUndefined()
  await act(() => result.current.form.handleSubmit())
  expect(result.current.formProps.error).toBe(messages.auth['sign-in-error'])
  expect(push).not.toHaveBeenCalled()
  await act(() => result.current.form.handleSubmit())
  expect(result.current.formProps.error).toBeNull()
  expect(push).toHaveBeenCalledWith('/dashboard')
  expect(refresh).toHaveBeenCalledOnce()
})
