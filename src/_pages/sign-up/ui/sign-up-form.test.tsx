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
import { SignUpForm } from './sign-up-form'

const { email, push, refresh } = vi.hoisted(() => ({
  email: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}))
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))
vi.mock('@/shared/auth', () => ({ signUp: { email } }))
vi.mock('@/shared/i18n/navigation', () => ({
  Link: ({ children }: { children: React.ReactNode }) => (
    <span>{children}</span>
  ),
  useRouter: () => ({ push, refresh }),
}))

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

function fillForm() {
  render(
    <NextIntlClientProvider locale='en' messages={messages} timeZone='UTC'>
      <SignUpForm providers={[]} />
    </NextIntlClientProvider>,
  )
  for (const [label, value] of [
    [messages.auth['full-name'], '  Ada  '],
    [messages.auth.email, 'ada@example.com'],
    [messages.auth.password, 'Password123'],
  ] as const) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  }
  return screen.getByRole('button', { name: messages.auth['create-account'] })
}

describe('SignUpForm', () => {
  it('revalidates the password rules and submits only normalized credentials', async () => {
    email.mockResolvedValue({ data: {}, error: null })
    const submit = fillForm()
    const password = screen.getByLabelText(messages.auth.password)
    fireEvent.change(password, { target: { value: 'NoNumbers' } })
    fireEvent.click(submit)
    const missingNumber = messages.auth['password-number']
    await screen.findByText(missingNumber)
    expect(email).not.toHaveBeenCalled()
    fireEvent.change(password, { target: { value: 'Password123' } })
    await waitFor(() => expect(screen.queryByText(missingNumber)).toBeNull())
    fireEvent.click(submit)
    await screen.findByText(messages.auth['check-email'])
    expect(push).not.toHaveBeenCalled()
    expect(email).toHaveBeenCalledExactlyOnceWith({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'Password123',
    })
    expect(refresh).not.toHaveBeenCalled()
  })
  it('shows live password guidance and handles unavailable social providers', async () => {
    fillForm()
    const password = screen.getByLabelText(messages.auth.password)
    expect(screen.getByText(messages.auth['password-ready'])).toBeDefined()
    fireEvent.change(password, { target: { value: '' } })
    expect(screen.getByText(messages.auth['password-hint'])).toBeDefined()
    fireEvent.change(password, { target: { value: 'password1' } })
    expect(screen.getByText(messages.auth['password-uppercase'])).toBeDefined()
    fireEvent.click(
      screen.getByRole('button', {
        name: messages.auth['continue-with-google'],
      }),
    )
    expect((await screen.findByRole('alert')).textContent).toBe(
      messages.auth['social-not-configured'],
    )
    expect(email).not.toHaveBeenCalled()
  })

  it('allows retry after a network error', async () => {
    email
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ data: {}, error: null })
    const submit = fillForm()
    fireEvent.click(submit)
    expect((await screen.findByRole('alert')).textContent).toBe(
      messages.auth['network-error'],
    )
    fireEvent.click(submit)
    await screen.findByText(messages.auth['check-email'])
    fireEvent.click(screen.getByText(messages.auth['change-email']))
    expect(
      (screen.getByLabelText(messages.auth.password) as HTMLInputElement).value,
    ).toBe('')
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
