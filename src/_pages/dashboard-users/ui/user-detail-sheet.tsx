'use client'

import { Calendar, Mail, Pencil, Trash2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from '@/shared/ui/button'
import { Separator } from '@/shared/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/ui/sheet'
import type { ManagedUser } from '../model/directory'
import { Avatar, Role, Verification } from './user-identity'

export function UserDetailSheet({
  user,
  onClose,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: {
  user: ManagedUser | null
  onClose: () => void
  onEdit: (user: ManagedUser) => void
  onDelete: (user: ManagedUser) => void
  canEdit: boolean
  canDelete: boolean
}) {
  const t = useTranslations('dashboardUsers')
  const locale = useLocale()

  const formatDate = (value: Date | string) =>
    new Date(value).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })

  return (
    <Sheet open={user !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side='right'
        className='overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md'
      >
        {user && (
          <>
            <SheetHeader className='items-center pt-9 text-center'>
              <Avatar user={user} large />
              <SheetTitle className='break-all'>{user.name}</SheetTitle>
              <SheetDescription className='sr-only'>
                {user.email}
              </SheetDescription>
              <div className='mt-1 flex flex-wrap items-center justify-center gap-3'>
                <Role role={user.role} />
                <Verification verified={user.emailVerified} />
              </div>
            </SheetHeader>
            <div className='flex flex-1 flex-col gap-5 px-5 py-2 text-sm'>
              <Separator />

              <dl className='space-y-3'>
                <div className='flex items-center justify-between gap-4'>
                  <dt className='text-muted-foreground flex shrink-0 items-center gap-2'>
                    <Mail aria-hidden='true' className='size-4' />
                    {t('col-email')}
                  </dt>
                  <dd className='text-right font-medium break-all select-all'>
                    {user.email}
                  </dd>
                </div>
                <div className='flex items-center justify-between gap-4'>
                  <dt className='text-muted-foreground flex shrink-0 items-center gap-2'>
                    <Calendar aria-hidden='true' className='size-4' />
                    {t('col-joined')}
                  </dt>
                  <dd className='font-medium'>{formatDate(user.createdAt)}</dd>
                </div>
                <div className='flex items-center justify-between gap-4'>
                  <dt className='text-muted-foreground'>{t('user-id')}</dt>
                  <dd className='text-muted-foreground max-w-52 text-right font-mono text-xs break-all select-all'>
                    {user.id}
                  </dd>
                </div>
              </dl>
            </div>

            <SheetFooter className='flex-row flex-wrap justify-end gap-2 border-t'>
              {canEdit && (
                <Button
                  type='button'
                  variant='outline'
                  className='cursor-pointer'
                  onClick={() => {
                    onClose()
                    onEdit(user)
                  }}
                >
                  <Pencil aria-hidden='true' data-icon='inline-start' />
                  {t('action-edit')}
                </Button>
              )}
              {canDelete && (
                <Button
                  type='button'
                  variant='destructive'
                  className='cursor-pointer'
                  onClick={() => {
                    onClose()
                    onDelete(user)
                  }}
                >
                  <Trash2 aria-hidden='true' data-icon='inline-start' />
                  {t('action-delete')}
                </Button>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
