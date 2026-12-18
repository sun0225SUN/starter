import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, expect, it, vi } from 'vitest'
import messages from '../../../../messages/en.json'
import { SocialLogin, SocialLoginError } from './social-login'

const { searchParams, social } = vi.hoisted(() => ({
  social: vi.fn(),
  searchParams: { current: new URLSearchParams() },
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => searchParams.current,
}))

vi.mock('@/shared/auth', () => ({
  signIn: { social },
}))

vi.mock('@/shared/i18n/navigation', () => ({
  getPathname: ({ href }: { href: string }) => href,
}))

afterEach(() => {
  cleanup()
  searchParams.current = new URLSearchParams()
  vi.resetAllMocks()
})

it('shows localized guidance for account_not_linked OAuth callback errors', async () => {
  searchParams.current = new URLSearchParams('error=account_not_linked')

  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <SocialLoginError />
    </NextIntlClientProvider>,
  )

  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toBe(messages.auth['account-not-linked'])
})

it('falls back to generic social sign-in copy for other OAuth callback errors', async () => {
  searchParams.current = new URLSearchParams('error=access_denied')

  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <SocialLoginError />
    </NextIntlClientProvider>,
  )

  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toBe(messages.auth['social-sign-in-error'])
})

it('returns OAuth failures to the originating page and allows a retry', async () => {
  const onError = vi.fn()
  social.mockResolvedValue({ error: {}, data: null })
  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <SocialLogin
        providers={['github']}
        returnPath='/sign-up'
        onError={onError}
      />
    </NextIntlClientProvider>,
  )
  const button = screen.getByRole('button', {
    name: messages.auth['continue-with-github'],
  })
  fireEvent.click(button)
  await waitFor(() =>
    expect(onError).toHaveBeenLastCalledWith(
      messages.auth['social-sign-in-error'],
    ),
  )
  expect(social).toHaveBeenCalledExactlyOnceWith({
    provider: 'github',
    callbackURL: '/dashboard',
    errorCallbackURL: '/sign-up',
  })
  expect(button.hasAttribute('disabled')).toBe(false)
})
