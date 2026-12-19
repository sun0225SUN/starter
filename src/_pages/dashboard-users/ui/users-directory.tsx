import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Pencil,
  Search,
  Trash2,
  UserRoundSearch,
  X,
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { isUserRole, userRoles } from '@/shared/auth/roles'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Checkbox } from '@/shared/ui/checkbox'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/ui/input-group'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table'
import {
  directory,
  initialFilters,
  type ManagedUser,
  type SortField,
  toCsv,
} from '../model/directory'
import { canManageTarget } from '../model/schema'
import { Avatar, Role, Verification } from './user-identity'
import { UserSelect } from './user-select'

const fields = ['name', 'role', 'emailVerified', 'createdAt'] as const
export function UsersDirectory({
  users,
  currentUserId,
  currentUserRole,
  onView,
  onEdit,
  onDelete,
  filters,
  onFilters,
  page,
  setPage,
  selected,
  setSelected,
}: {
  page: number
  setPage: (value: number) => void
  selected: Set<string>
  setSelected: (value: Set<string>) => void
  users: ManagedUser[]
  currentUserId: string
  currentUserRole: string
  onView: (user: ManagedUser) => void
  onEdit: (user: ManagedUser) => void
  onDelete: (user: ManagedUser) => void
  filters: typeof initialFilters
  onFilters: (filters: typeof initialFilters) => void
}) {
  const t = useTranslations('dashboardUsers')
  const locale = useLocale()
  const [sort, setSort] = useState<{ field: SortField; ascending: boolean }>({
    field: 'createdAt',
    ascending: false,
  })

  const [size, setSize] = useState(10)

  const matches = useMemo(
    () => directory(users, filters, sort.field, sort.ascending, locale),
    [users, filters, sort, locale],
  )
  const pages = Math.max(1, Math.ceil(matches.length / size))
  const current = Math.min(page, pages)
  const start = (current - 1) * size
  const rows = matches.slice(start, start + size)
  const chosen = matches.filter((u) => selected.has(u.id))
  const all = rows.length > 0 && rows.every((u) => selected.has(u.id))
  const active =
    filters.search || filters.role !== 'all' || filters.status !== 'all'
  const labels = {
    name: t('col-user'),
    role: t('col-role'),
    emailVerified: t('col-status'),
    createdAt: t('col-joined'),
  }
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
  function change(next: Partial<typeof initialFilters>) {
    onFilters({ ...filters, ...next })
  }
  function toggle(group: ManagedUser[], checked: boolean) {
    const next = new Set(selected)
    for (const user of group) {
      if (checked) next.add(user.id)
      else next.delete(user.id)
    }
    setSelected(next)
  }
  function download() {
    const csv = toCsv([
      [
        t('col-name'),
        t('col-email'),
        labels.role,
        labels.emailVerified,
        labels.createdAt,
      ],
      ...(chosen.length ? chosen : matches).map((u) => [
        u.name,
        u.email,
        isUserRole(u.role) ? t(`role-${u.role}`) : u.role,
        u.emailVerified ? t('status-verified') : t('status-unverified'),
        u.createdAt instanceof Date ? u.createdAt.toISOString() : u.createdAt,
      ]),
    ])
    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'users.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <section className='grid min-w-0 gap-3'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='flex items-center gap-2 font-semibold'>
          {t('directory')}
          <Badge variant='secondary'>{matches.length}</Badge>
        </h3>
        <Button variant='outline' disabled={!matches.length} onClick={download}>
          <Download data-icon='inline-start' aria-hidden />
          {chosen.length
            ? t('export-selected', { count: chosen.length })
            : t('export')}
        </Button>
      </div>
      <Card className='gap-0 overflow-hidden py-0 shadow-xs'>
        <div className='flex flex-wrap items-center gap-2 p-3'>
          <InputGroup className='basis-full @2xl:flex-1'>
            <InputGroupInput
              type='search'
              aria-label={t('search-placeholder')}
              placeholder={t('search-placeholder')}
              value={filters.search}
              onChange={(e) => change({ search: e.target.value })}
            />
            <InputGroupAddon>
              <Search aria-hidden />
            </InputGroupAddon>
          </InputGroup>
          <UserSelect
            label={labels.role}
            value={filters.role}
            items={[
              { value: 'all', label: t('all-roles') },
              ...userRoles.map((value) => ({
                value,
                label: t(`role-${value}`),
              })),
            ]}
            onChange={(role) => change({ role })}
          />
          <UserSelect
            label={labels.emailVerified}
            value={filters.status}
            items={[
              { value: 'all', label: t('all-status') },
              { value: 'verified', label: t('status-verified') },
              { value: 'unverified', label: t('status-unverified') },
            ]}
            onChange={(status) => change({ status })}
          />
          {active && (
            <Button
              variant='ghost'
              size='icon'
              aria-label={t('reset')}
              title={t('reset')}
              onClick={() => change(initialFilters)}
            >
              <X aria-hidden />
            </Button>
          )}
          {chosen.length > 0 && (
            <Button
              variant='secondary'
              size='sm'
              onClick={() => setSelected(new Set())}
            >
              {t('clear-selection')}
            </Button>
          )}
        </div>
        <Table className='w-full table-fixed text-left text-sm'>
          <TableHeader className='bg-muted/50 text-muted-foreground border-y text-xs'>
            <TableRow>
              <TableHead className='w-10 pl-4'>
                <Checkbox
                  aria-label={t('select-page')}
                  disabled={!rows.length}
                  checked={all}
                  indeterminate={!all && rows.some((u) => selected.has(u.id))}
                  onCheckedChange={(checked) => toggle(rows, checked)}
                />
              </TableHead>
              {fields.map((field) => {
                const Icon =
                  sort.field !== field
                    ? ArrowUpDown
                    : sort.ascending
                      ? ArrowUp
                      : ArrowDown
                return (
                  <TableHead
                    key={field}
                    aria-sort={
                      sort.field !== field
                        ? 'none'
                        : sort.ascending
                          ? 'ascending'
                          : 'descending'
                    }
                    className={
                      field === 'name' ? '' : 'hidden w-[18%] @4xl:table-cell'
                    }
                  >
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      className='-ml-2'
                      onClick={() => {
                        setSort({
                          field,
                          ascending:
                            sort.field === field ? !sort.ascending : true,
                        })
                        setPage(1)
                      }}
                    >
                      {labels[field]}
                      <Icon aria-hidden data-icon='inline-end' />
                    </Button>
                  </TableHead>
                )
              })}
              <TableHead className='w-20 pr-4 text-right font-medium'>
                {t('col-actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className='divide-y'>
            {rows.map((user) => {
              const self = user.id === currentUserId
              const edit = canManageTarget(currentUserRole, user.role)
              return (
                <TableRow
                  key={user.id}
                  data-state={selected.has(user.id) ? 'selected' : undefined}
                >
                  <TableCell className='pl-4'>
                    <Checkbox
                      aria-label={t('select-user', { email: user.email })}
                      checked={selected.has(user.id)}
                      onCheckedChange={(checked) => toggle([user], checked)}
                    />
                  </TableCell>
                  <TableCell className='p-2.5'>
                    <button
                      type='button'
                      onClick={() => onView(user)}
                      className='group flex w-full cursor-pointer items-center gap-3 text-left'
                      aria-label={`${t('action-view')} · ${user.email}`}
                    >
                      <Avatar user={user} />
                      <span className='min-w-0'>
                        <span className='flex items-center gap-1.5'>
                          <span className='truncate font-medium group-hover:underline'>
                            {user.name}
                          </span>
                          {self && <Badge variant='outline'>{t('you')}</Badge>}
                        </span>
                        <span className='text-muted-foreground block truncate text-xs'>
                          {user.email}
                        </span>
                      </span>
                    </button>
                    <div className='mt-2 flex flex-wrap items-center gap-2 @4xl:hidden'>
                      <Role role={user.role} />
                      <Verification verified={user.emailVerified} />
                    </div>
                  </TableCell>
                  <TableCell className='hidden px-2.5 @4xl:table-cell'>
                    <Role role={user.role} />
                  </TableCell>
                  <TableCell className='hidden px-2.5 @4xl:table-cell'>
                    <Verification verified={user.emailVerified} />
                  </TableCell>
                  <TableCell className='text-muted-foreground hidden px-2.5 text-xs @4xl:table-cell'>
                    {date.format(new Date(user.createdAt))}
                  </TableCell>
                  <TableCell className='pr-3'>
                    <div className='flex justify-end'>
                      <Button
                        variant='ghost'
                        size='icon'
                        disabled={!edit}
                        aria-label={t('action-edit')}
                        title={t('action-edit')}
                        onClick={() => onEdit(user)}
                      >
                        <Pencil aria-hidden />
                      </Button>
                      <Button
                        variant='ghost'
                        size='icon'
                        disabled={!edit || self}
                        className='text-muted-foreground hover:text-destructive'
                        aria-label={t('action-delete')}
                        title={t('action-delete')}
                        onClick={() => onDelete(user)}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        {!matches.length ? (
          <Empty className='gap-4 py-10'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <UserRoundSearch aria-hidden />
              </EmptyMedia>
              <EmptyTitle>{t('no-results')}</EmptyTitle>
              <EmptyDescription>{t('empty')}</EmptyDescription>
            </EmptyHeader>
            {active && (
              <Button
                variant='outline'
                size='sm'
                onClick={() => change(initialFilters)}
              >
                {t('reset')}
              </Button>
            )}
          </Empty>
        ) : (
          <footer className='text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t p-3 text-xs'>
            <span aria-live='polite'>
              {t('range', {
                start: start + 1,
                end: start + rows.length,
                total: matches.length,
              })}
            </span>
            <div className='flex items-center gap-2'>
              <UserSelect
                label={t('page-size')}
                value={String(size)}
                items={['10', '25', '50'].map((value) => ({
                  value,
                  label: value,
                }))}
                onChange={(value) => {
                  setSize(Number(value))
                  setPage(1)
                }}
              />
              <Button
                variant='outline'
                size='icon-sm'
                disabled={current === 1}
                aria-label={t('previous')}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft aria-hidden />
              </Button>
              <span className='tabular-nums'>
                {current} / {pages}
              </span>
              <Button
                variant='outline'
                size='icon-sm'
                disabled={current === pages}
                aria-label={t('next')}
                onClick={() => setPage(current + 1)}
              >
                <ChevronRight aria-hidden />
              </Button>
            </div>
          </footer>
        )}
      </Card>
    </section>
  )
}
