'use client'

import { revalidateLogic } from '@tanstack/react-form'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { z } from 'zod'
import { resetPassword } from '@/shared/auth'
import { passwordSchema } from '@/shared/auth/password'
import { FormAlert } from '@/shared/ui/form-alert'
import {
  AuthFormCard,
  AuthSwitchLink,
  PasswordProgress,
  useAppForm,
} from '@/widgets/auth-shell'

const schema = z.object({ newPassword: passwordSchema })

export function ResetPassword() {
  const t = useTranslations('auth')
  const params = useSearchParams()
  const token = params.get('token')
  const [status, setStatus] = useState<'invalid' | 'done'>()
  const [error, setError] = useState<string>()
  const form = useAppForm({
    defaultValues: { newPassword: '' },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    onSubmit: async ({ value }) => {
      if (!token) return
      try {
        const result = await resetPassword({ token, ...value })
        if (result.error?.code === 'INVALID_TOKEN') {
          setError(undefined)
          setStatus('invalid')
        } else if (result.error)
          setError(
            t(result.error.status === 429 ? 'rate-limit' : 'reset-error'),
          )
        else {
          setError(undefined)
          form.reset()
          setStatus('done')
        }
      } catch {
        setError(t('network-error'))
      }
    },
  })
  if (!token || params.has('error') || status === 'invalid') {
    return (
      <AuthFormCard title={t('invalid-link')} description={t('invalid-reset')}>
        <AuthSwitchLink href='/forgot-password' label={t('request-new')} />
      </AuthFormCard>
    )
  }
  if (status === 'done') {
    return (
      <AuthFormCard title={t('reset-done')} description={t('reset-next')}>
        <AuthSwitchLink href='/sign-in' label={t('back-to-sign-in')} />
      </AuthFormCard>
    )
  }
  return (
    <AuthFormCard title={t('reset-title')} description={t('reset-description')}>
      <form.AppForm>
        <form.AuthFields submitLabel={t('reset-submit')}>
          {error && <FormAlert message={error} />}
          <form.AppField name='newPassword'>
            {(field) => (
              <field.AuthInput
                id='new-password'
                label='password'
                autoComplete='new-password'
                placeholder={t('sign-up-password-placeholder')}
                hint={<PasswordProgress password={field.state.value} />}
              />
            )}
          </form.AppField>
        </form.AuthFields>
      </form.AppForm>
      <AuthSwitchLink href='/sign-in' label={t('back-to-sign-in')} />
    </AuthFormCard>
  )
}
