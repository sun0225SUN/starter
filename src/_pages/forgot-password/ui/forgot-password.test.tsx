import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, expect, it, vi } from 'vitest'
import messages from '../../../../messages/en.json'
import { ForgotPassword } from './forgot-password'

const requestPasswordReset = vi.hoisted(() => vi.fn())
vi.mock('@/shared/auth', () => ({ requestPasswordReset }))
vi.mock('@/shared/i18n/navigation', () => ({ Link: 'a' }))
afterEach(cleanup)

it('validates email locally, handles rate limits and keeps the same inbox message for unknown accounts', async () => {
  requestPasswordReset
    .mockResolvedValueOnce({ error: { status: 429 } })
    .mockResolvedValueOnce({ error: null })
  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <ForgotPassword />
    </NextIntlClientProvider>,
  )
  const submit = screen.getByText(messages.auth['send-reset'])
  fireEvent.click(submit)
  await screen.findByText(messages.auth['email-invalid'])
  expect(requestPasswordReset).not.toHaveBeenCalled()
  fireEvent.change(screen.getByLabelText(messages.auth.email), {
    target: { value: 'unknown@example.com' },
  })
  fireEvent.click(submit)
  await screen.findByText(messages.auth['rate-limit'])
  fireEvent.click(submit)
  await screen.findByText(/If there’s an account for unknown@example.com/)
  expect(requestPasswordReset).toHaveBeenCalledWith({
    email: 'unknown@example.com',
  })
})
