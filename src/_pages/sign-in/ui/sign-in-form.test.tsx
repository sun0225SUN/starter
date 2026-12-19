import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'
import messages from '../../../../messages/en.json'
import { SignInForm } from './sign-in-form'

const { signInEmail, push, refresh, params } = vi.hoisted(() => ({
  params: new URLSearchParams(),
  signInEmail: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('@/shared/auth', () => ({
  signIn: {
    email: signInEmail,
    social: vi.fn(),
  },
}))

vi.mock('@/shared/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
  getPathname: ({ href }: { href: string }) => href,
  useRouter: () => ({ push, refresh }),
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => params,
}))

afterEach(() => {
  cleanup()
  params.delete('error')
  vi.resetAllMocks()
})

function renderForm() {
  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <SignInForm providers={[]} />
    </NextIntlClientProvider>,
  )
}

describe('SignInForm', () => {
  it('focuses the first invalid field without sending credentials', async () => {
    renderForm()
    fireEvent.click(
      screen.getByRole('button', { name: messages.auth['sign-in'] }),
    )
    await screen.findByText(messages.auth['email-invalid'])
    const email = screen.getByLabelText(messages.auth.email)
    await waitFor(() => expect(document.activeElement === email).toBe(true))
    expect(signInEmail).not.toHaveBeenCalled()
  })

  it('renders an inline alert without crashing when sign-in returns 401', async () => {
    params.set('error', 'access_denied')
    signInEmail.mockResolvedValue({
      data: null,
      error: { status: 401, message: 'Invalid email or password' },
    })

    renderForm()

    expect((await screen.findByRole('alert')).textContent).toBe(
      messages.auth['social-sign-in-error'],
    )
    fireEvent.change(screen.getByLabelText(messages.auth.email), {
      target: { value: 'unknown@example.com' },
    })
    fireEvent.change(screen.getByLabelText(messages.auth.password), {
      target: { value: 'WrongPass123' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: messages.auth['sign-in'] }),
    )

    await screen.findByText(messages.auth['sign-in-error'])
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(push).not.toHaveBeenCalled()
  })
})

it('offers recovery and shows email verification instead of navigating for an unverified address', async () => {
  signInEmail.mockResolvedValue({
    data: null,
    error: { code: 'EMAIL_NOT_VERIFIED', status: 403 },
  })
  renderForm()
  expect(screen.getByText(messages.auth.forgot).getAttribute('href')).toBe(
    '/forgot-password',
  )
  fireEvent.change(screen.getByLabelText(messages.auth.email), {
    target: { value: 'test@example.com' },
  })
  fireEvent.change(screen.getByLabelText(messages.auth.password), {
    target: { value: 'Password123' },
  })
  fireEvent.click(
    screen.getByRole('button', { name: messages.auth['sign-in'] }),
  )
  await screen.findByText(messages.auth['check-email'])
  expect(push).not.toHaveBeenCalled()
  expect(screen.getByText(/test@example.com/)).toBeDefined()
})
