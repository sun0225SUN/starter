import { cleanup, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, expect, it, vi } from 'vitest'
import messages from '../../../../messages/en.json'
import { SocialLogin } from './social-login'

const { searchParams } = vi.hoisted(() => ({
  searchParams: { current: new URLSearchParams() },
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => searchParams.current,
}))

vi.mock('@/shared/auth', () => ({
  signIn: { social: vi.fn() },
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
      <SocialLogin providers={['github']} returnPath='/sign-in' />
    </NextIntlClientProvider>,
  )

  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toBe(messages.auth['account-not-linked'])
})

it('falls back to generic social sign-in copy for other OAuth callback errors', async () => {
  searchParams.current = new URLSearchParams('error=access_denied')

  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <SocialLogin providers={['github']} returnPath='/sign-in' />
    </NextIntlClientProvider>,
  )

  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toBe(messages.auth['social-sign-in-error'])
})
