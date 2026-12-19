import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { type SubmitEvent, useEffect, useState } from 'react'
import { isSuperAdmin, type UserRole, userRoles } from '@/shared/auth'
import { maxPasswordLength, passwordSchema } from '@/shared/auth/password'
import { Button } from '@/shared/ui/button'
import { Checkbox } from '@/shared/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/ui/dialog'
import { Field, FieldLabel } from '@/shared/ui/field'
import { FormAlert } from '@/shared/ui/form-alert'
import { Input } from '@/shared/ui/input'
import { PasswordInput } from '@/shared/ui/password-input'
import { Spinner } from '@/shared/ui/spinner'
import type { UsersApi } from '../api/router'
import type { ManagedUser } from '../model/directory'
import { UserSelect } from './user-select'
export function UserFormModal({
  api,
  open,
  onOpenChange,
  editingUser,
  currentUserId,
  currentUserRole,
}: {
  api: UsersApi
  open: boolean
  onOpenChange: (open: boolean) => void
  editingUser: ManagedUser | null
  currentUserId: string
  currentUserRole: string
}) {
  const t = useTranslations('dashboardUsers')
  const authT = useTranslations('auth')
  const queryClient = useQueryClient()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('user')
  const [emailVerified, setEmailVerified] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const isEditing = editingUser !== null
  const isSelf = editingUser?.id === currentUserId
  const availableRoles = isSuperAdmin(currentUserRole)
    ? userRoles
    : userRoles.filter((r) => r !== 'super_admin')

  useEffect(() => {
    if (!open) return
    setError(null)
    if (editingUser) {
      setName(editingUser.name)
      setEmail(editingUser.email)
      setPassword('')
      setRole((editingUser.role as UserRole) || 'user')
      setEmailVerified(editingUser.emailVerified)
    } else {
      setName('')
      setEmail('')
      setPassword('')
      setRole('user')
      setEmailVerified(true)
    }
  }, [open, editingUser])

  const createMutation = useMutation(
    api.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: api.list.queryKey(),
        })
        onOpenChange(false)
      },
      onError: (err) => {
        setError(
          err.message === 'EMAIL_EXISTS'
            ? t('error-email-exists')
            : t('error-save'),
        )
      },
    }),
  )

  const updateMutation = useMutation(
    api.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: api.list.queryKey(),
        })
        onOpenChange(false)
      },
      onError: (err) => {
        setError(
          err.message === 'CANNOT_CHANGE_OWN_ROLE'
            ? t('error-own-role')
            : t('error-save'),
        )
      },
    }),
  )

  const isPending = createMutation.isPending || updateMutation.isPending

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return

    const trimmedName = name.trim()
    if (trimmedName.length < 2) {
      setError(t('error-name'))
      return
    }

    if (isEditing) {
      updateMutation.mutate({
        id: editingUser.id,
        name: trimmedName,
        role,
        emailVerified,
      })
      return
    }

    if (!email.includes('@')) {
      setError(t('error-email'))
      return
    }
    if (!passwordSchema.safeParse(password).success) {
      setError(t('error-password'))
      return
    }

    createMutation.mutate({
      name: trimmedName,
      email: email.trim(),
      password,
      role,
      emailVerified,
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next)
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto p-6 sm:max-w-md'>
        <div className='mb-5 flex flex-col gap-1'>
          <DialogTitle>
            {isEditing ? t('edit-title') : t('add-title')}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? t('edit-description') : t('add-description')}
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
          {error && <FormAlert message={error} />}

          <Field>
            <FieldLabel htmlFor='user-form-name'>{t('col-name')}</FieldLabel>
            <Input
              id='user-form-name'
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('name-placeholder')}
              required
            />
          </Field>

          <Field>
            <FieldLabel htmlFor='user-form-email'>{t('col-email')}</FieldLabel>
            <Input
              id='user-form-email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='name@example.com'
              disabled={isEditing}
              required
            />
          </Field>

          {!isEditing && (
            <Field>
              <FieldLabel htmlFor='user-form-password'>
                {authT('password')}
              </FieldLabel>
              <PasswordInput
                id='user-form-password'
                maxLength={maxPasswordLength}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('password-placeholder')}
                showLabel={authT('show-password')}
                hideLabel={authT('hide-password')}
                required
              />
            </Field>
          )}

          <Field>
            <FieldLabel htmlFor='user-form-role'>{t('col-role')}</FieldLabel>
            <UserSelect
              id='user-form-role'
              label={t('col-role')}
              className='w-full'
              value={role}
              disabled={isSelf}
              onChange={setRole}
              items={availableRoles.map((value) => ({
                value,
                label: t(`role-${value}`),
              }))}
            />
          </Field>

          <label
            htmlFor='user-form-verified'
            className='flex cursor-pointer items-center gap-2.5 text-sm'
          >
            <Checkbox
              id='user-form-verified'
              checked={emailVerified}
              onCheckedChange={setEmailVerified}
            />
            <span>{t('mark-verified')}</span>
          </label>

          <div className='mt-2 flex justify-end gap-2'>
            <Button
              type='button'
              variant='outline'
              className='cursor-pointer'
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              {t('cancel')}
            </Button>
            <Button
              type='submit'
              className='cursor-pointer'
              disabled={isPending}
            >
              {isPending && <Spinner />}
              {isEditing ? t('save-changes') : t('create-user')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
