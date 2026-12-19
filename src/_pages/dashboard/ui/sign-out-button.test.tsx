import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, expect, it, vi } from 'vitest'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import messages from '../../../../messages/en.json'
import { SignOutButton } from './sign-out-button'

const { replace, refresh, signOut } = vi.hoisted(() => ({
  replace: vi.fn(),
  refresh: vi.fn(),
  signOut: vi.fn(),
}))
vi.mock('@/shared/auth', () => ({ signOut }))
vi.mock('@/shared/i18n/navigation', () => ({
  useRouter: () => ({ replace, refresh }),
}))

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

it('only redirects after a successful sign-out', async () => {
  signOut
    .mockResolvedValueOnce({ error: { status: 500 } })
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce({ error: null })
  render(
    <NextIntlClientProvider messages={messages} locale='en' timeZone='UTC'>
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Account</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <SignOutButton />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </NextIntlClientProvider>,
  )
  const button = await screen.findByRole('menuitem')
  for (let i = 0; i < 2; i++) {
    fireEvent.click(button)
    expect((await screen.findByRole('alert')).textContent).toBe(
      messages.auth['sign-out-error'],
    )
    expect(replace).not.toHaveBeenCalled()
    expect(button.hasAttribute('data-disabled')).toBe(false)
  }
  fireEvent.click(button)
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/sign-in'))
  expect(refresh).toHaveBeenCalledOnce()
  expect(screen.queryByRole('alert')).toBeNull()
})
