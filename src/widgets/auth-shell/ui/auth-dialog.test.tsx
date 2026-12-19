import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import messages from '../../../../messages/en.json'
import { AuthDialogActions } from './auth-dialog'

const { push, refresh } = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('@/shared/auth', () => ({
  signIn: { email: vi.fn(), social: vi.fn() },
  signUp: { email: vi.fn() },
  requestPasswordReset: vi.fn(),
  sendVerificationEmail: vi.fn(),
}))

vi.mock('@/shared/i18n/navigation', () => ({
  Link: ({
    children,
    href,
    onClick,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    children: ReactNode
    href: string
  }) => (
    <a href={href} onClick={onClick} {...rest}>
      {children}
    </a>
  ),
  getPathname: ({ href }: { href: string }) => href,
  useRouter: () => ({ push, refresh }),
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

function renderActions() {
  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <AuthDialogActions
        providers={[]}
        signInLabel={messages.auth['sign-in']}
        signUpLabel={messages.auth['sign-up']}
      />
    </NextIntlClientProvider>,
  )
}

describe('AuthDialogActions', () => {
  it('opens sign-in and switches views in-place without navigating away', async () => {
    renderActions()

    fireEvent.click(
      screen.getByRole('button', { name: messages.auth['sign-in'] }),
    )
    await screen.findByRole('heading', { name: messages.auth['sign-in-title'] })

    fireEvent.click(screen.getByRole('link', { name: messages.auth.forgot }))
    await screen.findByRole('heading', { name: messages.auth.forgot })

    fireEvent.click(
      screen.getByRole('link', { name: messages.auth['back-to-sign-in'] }),
    )
    await screen.findByRole('heading', { name: messages.auth['sign-in-title'] })

    fireEvent.click(
      screen.getByRole('link', { name: messages.auth['go-to-sign-up'] }),
    )
    await screen.findByRole('heading', { name: messages.auth['sign-up-title'] })
    expect(push).not.toHaveBeenCalled()
  })

  it('opens directly in sign-up mode when clicking the sign-up button', async () => {
    renderActions()

    fireEvent.click(
      screen.getByRole('button', { name: messages.auth['sign-up'] }),
    )
    await screen.findByRole('heading', { name: messages.auth['sign-up-title'] })
  })
})
