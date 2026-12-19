import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { RefreshCw, UserPlus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/ui/dialog'
import { FormAlert } from '@/shared/ui/form-alert'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import type { UsersApi } from '../api/router'
import { initialFilters, type ManagedUser } from '../model/directory'
import { canManageTarget } from '../model/schema'
import { UserDetailSheet } from './user-detail-sheet'
import { UserFormModal } from './user-form-modal'
import { UsersDirectory } from './users-directory'
import { UsersMetrics } from './users-metrics'

export function UsersPage({
  api,
  currentUserId,
  currentUserRole,
}: {
  api: UsersApi
  currentUserId: string
  currentUserRole: string
}) {
  const t = useTranslations('dashboardUsers')

  const queryClient = useQueryClient()

  const [filters, setFilters] = useState(initialFilters)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(new Set<string>())
  function changeFilters(next: typeof initialFilters) {
    setFilters(next)
    setPage(1)
    setSelected(new Set())
  }

  const [detailUser, setDetailUser] = useState<ManagedUser | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null)
  const [deletingUser, setDeletingUser] = useState<ManagedUser | null>(null)

  const { data, isError, isLoading, isFetching, refetch } = useQuery(
    api.list.queryOptions(),
  )

  const deleteMutation = useMutation(
    api.delete.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: api.list.queryKey(),
        })
        setDeletingUser(null)
      },
    }),
  )

  const openDelete = (user: ManagedUser) => {
    deleteMutation.reset()
    setDeletingUser(user)
  }

  const openAdd = () => {
    setEditingUser(null)
    setFormOpen(true)
  }

  const openEdit = (user: ManagedUser) => {
    setEditingUser(user)
    setFormOpen(true)
  }

  return (
    <div className='@container mx-auto flex max-w-[1600px] flex-col gap-5 p-4 sm:p-6'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h2 className='text-2xl font-semibold tracking-tight'>
            {t('heading')}
          </h2>
          <p className='text-muted-foreground text-sm'>{t('subheading')}</p>
        </div>
        <div className='flex items-center gap-2'>
          <Button
            type='button'
            variant='outline'
            className='cursor-pointer'
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              aria-hidden='true'
              data-icon='inline-start'
              className={cn(isFetching && 'animate-spin')}
            />
            {t('refresh')}
          </Button>
          <Button type='button' className='cursor-pointer' onClick={openAdd}>
            <UserPlus aria-hidden='true' data-icon='inline-start' />
            {t('add-user')}
          </Button>
        </div>
      </div>

      {isError && <FormAlert message={t('load-error')} />}
      {isLoading && (
        <div className='grid grid-cols-2 gap-3 @3xl:grid-cols-4'>
          {['total', 'verified', 'admins', 'pending'].map((k) => (
            <Skeleton key={k} className='h-28 rounded-xl' />
          ))}
          <Skeleton className='col-span-full h-48 rounded-xl' />
          <Skeleton className='col-span-full h-60 rounded-xl' />
        </div>
      )}
      {data && (
        <>
          <UsersMetrics
            metrics={data.metrics}
            users={data.users}
            filterRole={filters.role}
            onRole={(role) => changeFilters({ ...filters, role })}
          />
          <UsersDirectory
            users={data.users}
            currentUserId={currentUserId}
            currentUserRole={currentUserRole}
            onView={setDetailUser}
            onEdit={openEdit}
            onDelete={openDelete}
            filters={filters}
            onFilters={changeFilters}
            page={page}
            setPage={setPage}
            selected={selected}
            setSelected={setSelected}
          />
        </>
      )}
      <UserDetailSheet
        user={detailUser}
        onClose={() => setDetailUser(null)}
        onEdit={openEdit}
        onDelete={openDelete}
        canEdit={
          detailUser !== null &&
          canManageTarget(currentUserRole, detailUser.role)
        }
        canDelete={
          detailUser !== null &&
          detailUser.id !== currentUserId &&
          canManageTarget(currentUserRole, detailUser.role)
        }
      />

      <UserFormModal
        api={api}
        open={formOpen}
        onOpenChange={setFormOpen}
        editingUser={editingUser}
        currentUserId={currentUserId}
        currentUserRole={currentUserRole}
      />

      <Dialog
        open={deletingUser !== null}
        onOpenChange={(open) =>
          !open && !deleteMutation.isPending && setDeletingUser(null)
        }
      >
        <DialogContent className='p-6 break-all sm:max-w-sm'>
          <div className='space-y-2'>
            <DialogTitle>{t('delete-title')}</DialogTitle>
            <DialogDescription>
              {t('delete-description', {
                name: deletingUser?.name ?? '',
                email: deletingUser?.email ?? '',
              })}
            </DialogDescription>
          </div>
          {deleteMutation.isError && <FormAlert message={t('delete-error')} />}
          <div className='mt-5 flex justify-end gap-2'>
            <Button
              type='button'
              variant='outline'
              className='cursor-pointer'
              disabled={deleteMutation.isPending}
              onClick={() => setDeletingUser(null)}
            >
              {t('cancel')}
            </Button>
            <Button
              type='button'
              variant='destructive'
              className='cursor-pointer'
              disabled={deleteMutation.isPending}
              onClick={() =>
                deletingUser && deleteMutation.mutate({ id: deletingUser.id })
              }
            >
              {deleteMutation.isPending && <Spinner />}
              {t('confirm-delete')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
