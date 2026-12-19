import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, expect, it, vi } from 'vitest'
import messages from '../../../../messages/en.json'
import { ResetPassword } from './reset-password'

const { resetPassword, params } = vi.hoisted(() => ({
  resetPassword: vi.fn(),
  params: new URLSearchParams(),
}))
vi.mock('@/shared/auth', () => ({ resetPassword }))
vi.mock('@/shared/i18n/navigation', () => ({ Link: 'a' }))
vi.mock('next/navigation', () => ({ useSearchParams: () => params }))
afterEach(() => {
  cleanup()
  params.delete('token')
  vi.resetAllMocks()
})

function renderPage() {
  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <ResetPassword />
    </NextIntlClientProvider>,
  )
}

it('offers a new link without showing a form if the token is missing', () => {
  renderPage()
  expect(
    screen.getByText(messages.auth['request-new']).getAttribute('href'),
  ).toBe('/forgot-password')
  expect(screen.queryByLabelText(messages.auth.password)).toBeNull()
})

it.each([true, false])(
  'enforces the registration rules and handles token validity %s',
  async (valid) => {
    params.set('token', 'test-token')
    resetPassword.mockResolvedValue({
      error: valid ? null : { code: 'INVALID_TOKEN' },
    })
    renderPage()
    const input = screen.getByLabelText(messages.auth.password)
    const submit = screen.getByText(messages.auth['reset-submit'])
    fireEvent.change(input, { target: { value: 'onlylowercase' } })
    fireEvent.click(submit)
    await screen.findByText(messages.auth['password-uppercase'])
    expect(resetPassword).not.toHaveBeenCalled()
    fireEvent.change(input, { target: { value: 'NewPassword123' } })
    fireEvent.click(submit)
    await screen.findByText(
      messages.auth[valid ? 'reset-done' : 'invalid-link'],
    )
    expect(resetPassword).toHaveBeenCalledExactlyOnceWith({
      token: 'test-token',
      newPassword: 'NewPassword123',
    })
  },
)
