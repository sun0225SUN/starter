import { userRoles } from '@/shared/auth/roles'

export interface ManagedUser {
  id: string
  name: string
  email: string
  role: string
  emailVerified: boolean
  image: string | null
  createdAt: Date | string
  updatedAt: Date | string
}

export type SortField = 'name' | 'role' | 'emailVerified' | 'createdAt'
export const initialFilters = { search: '', role: 'all', status: 'all' }

export function directory(
  users: ManagedUser[],
  filters: typeof initialFilters,
  field: SortField,
  ascending: boolean,
  locale: string,
) {
  const query = filters.search.trim().toLowerCase()
  const collator = new Intl.Collator(locale, {
    numeric: true,
    sensitivity: 'base',
  })
  return users
    .filter(
      (user) =>
        (filters.role === 'all' || user.role === filters.role) &&
        (filters.status === 'all' ||
          user.emailVerified === (filters.status === 'verified')) &&
        (!query ||
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query)),
    )
    .sort((a, b) => {
      const difference =
        field === 'createdAt'
          ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          : field === 'emailVerified'
            ? Number(a.emailVerified) - Number(b.emailVerified)
            : collator.compare(a[field], b[field])
      return ascending ? difference : -difference
    })
}

export function summarize(users: ManagedUser[], now: Date) {
  const months = Array.from({ length: 6 }, (_, index) => ({
    date: new Date(now.getFullYear(), now.getMonth() - 5 + index, 1),
    count: 0,
  }))
  const roles = new Map<string, number>(userRoles.map((role) => [role, 0]))
  for (const user of users) {
    const date = new Date(user.createdAt)
    const offset =
      (now.getFullYear() - date.getFullYear()) * 12 +
      now.getMonth() -
      date.getMonth()
    const month = months[5 - offset]
    if (month) month.count++
    roles.set(user.role, (roles.get(user.role) ?? 0) + 1)
  }
  return {
    months,
    roles: Array.from(roles, ([role, count]) => ({ role, count })),
  }
}

export function toCsv(rows: string[][]) {
  return (
    '\uFEFF' +
    rows
      .map((row) =>
        row
          .map((value) => {
            const safe = /^(?:\s*[=+@-]|[\t\r\n])/.test(value)
              ? `'${value}`
              : value
            return `"${safe.replaceAll('"', '""')}"`
          })
          .join(','),
      )
      .join('\r\n')
  )
}
