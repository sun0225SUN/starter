import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, expect, it, vi } from 'vitest'
import messages from '../../../../messages/en.json'
import { CheckEmail } from './check-email'

const { verify, reset } = vi.hoisted(() => ({
  verify: vi.fn(),
  reset: vi.fn(),
}))
vi.mock('@/shared/auth', () => ({
  sendVerificationEmail: verify,
  requestPasswordReset: reset,
}))
vi.mock('@/shared/i18n/navigation', () => ({ Link: 'a' }))
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.resetAllMocks()
})

it.each(['verify', 'reset'] as const)(
  'delays %s resends and allows retry on failure',
  async (purpose) => {
    vi.useFakeTimers()
    const send = purpose === 'verify' ? verify : reset
    send
      .mockResolvedValueOnce({ error: { status: 503 } })
      .mockResolvedValueOnce({ error: null })
    render(
      <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
        <CheckEmail
          email='test@example.com'
          purpose={purpose}
          onBack={vi.fn()}
        />
      </NextIntlClientProvider>,
    )
    const button = screen.getByText('Resend in 60s')
    expect(button.hasAttribute('disabled')).toBe(true)
    for (let second = 0; second < 60; second++)
      act(() => {
        vi.advanceTimersByTime(1000)
      })
    expect(button.textContent).toBe(messages.auth.resend)
    await act(async () => {
      fireEvent.click(button)
    })
    expect(screen.getByRole('alert').textContent).toBe(
      messages.auth['mail-error'],
    )
    await act(async () => {
      fireEvent.click(button)
    })
    expect(send).toHaveBeenCalledWith({ email: 'test@example.com' })
    expect(button.hasAttribute('disabled')).toBe(true)
    expect(screen.queryByRole('alert')).toBeNull()
  },
)
