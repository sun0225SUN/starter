import { fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import messages from '../../../../messages/en.json'
import { initialFilters } from '../model/directory'
import { UsersDirectory } from './users-directory'

const users = Array.from({ length: 12 }, (_, i) => ({
  name: `Test ${i}`,
  id: String(i),
  email: `test${i}@example.com`,
  role: 'user',
  image: null,
  createdAt: new Date(2026, 0, i + 1),
  updatedAt: new Date(),
  emailVerified: true,
}))
function Directory() {
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(new Set<string>())
  return (
    <NextIntlClientProvider messages={messages} locale='en' timeZone='UTC'>
      <UsersDirectory
        users={users}
        page={page}
        setPage={setPage}
        selected={selected}
        setSelected={setSelected}
        filters={initialFilters}
        onFilters={vi.fn()}
        currentUserId='0'
        currentUserRole='admin'
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onView={vi.fn()}
      />
    </NextIntlClientProvider>
  )
}

it('selects only the visible page and preserves selections across pages and sorting', () => {
  const view = render(<Directory />)
  const selectPage = () => screen.getByRole('checkbox', { name: 'Select page' })
  fireEvent.click(selectPage())
  expect(screen.getByText('Export selected (10)')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
  expect(selectPage().getAttribute('aria-checked')).toBe('false')
  fireEvent.click(
    screen.getByRole('checkbox', { name: 'Select test0@example.com' }),
  )
  expect(selectPage().getAttribute('aria-checked')).toBe('mixed')
  fireEvent.click(screen.getByRole('button', { name: 'Joined' }))
  expect(screen.getByText('Export selected (11)')).toBeTruthy()
  expect(
    screen
      .getByRole('checkbox', { name: 'Select test0@example.com' })
      .getAttribute('aria-checked'),
  ).toBe('true')
  fireEvent.click(screen.getByText('Clear selection'))
  expect(screen.getByText('Export CSV')).toBeTruthy()
  view.unmount()
})
