import { expect, it } from 'vitest'
import { directory, initialFilters, summarize, toCsv } from './directory'

const users = ['Sam 10', 'Sam 2', 'Jane'].map((name, index) => ({
  id: String(index),
  name,
  email: index === 1 ? 'test@example.org' : 'other@example.org',
  role: index === 0 ? 'admin' : 'user',
  emailVerified: index !== 2,
  image: null,
  createdAt: new Date(2025, 11 + index, 1),
  updatedAt: new Date(),
}))

it('combines filters and sorts without reordering the cached list', () => {
  expect(
    directory(
      users,
      { search: ' TEST@ ', role: 'user', status: 'verified' },
      'name',
      true,
      'en',
    ),
  ).toEqual([users[1]])
  expect(
    directory(users, initialFilters, 'name', true, 'en').map((u) => u.id),
  ).toEqual(['2', '1', '0'])
  expect(directory(users, initialFilters, 'createdAt', false, 'en')[0]).toBe(
    users[2],
  )
  expect(users[0].id).toBe('0')
})

it('buckets current accounts across years and keeps older accounts in role counts', () => {
  const { months, roles } = summarize(users, new Date(2026, 4, 31))
  expect(months.map((m) => m.count)).toEqual([1, 1, 1, 0, 0, 0])
  expect(
    summarize(users, new Date(2026, 5, 1)).months.map((m) => m.count),
  ).toEqual([1, 1, 0, 0, 0, 0])
  expect(roles.map((r) => r.count)).toEqual([2, 1, 0])
  expect(summarize([], new Date()).months.every((m) => m.count === 0)).toBe(
    true,
  )
})

it('quotes multiline CSV and protects spreadsheet cells from formulas', () => {
  expect(
    toCsv([
      ['姓名', 'email'],
      ['A,"B"\nC', ' =1+1'],
    ]),
  ).toBe(`\uFEFF"姓名","email"\r\n"A,""B""\nC","' =1+1"`)
})
