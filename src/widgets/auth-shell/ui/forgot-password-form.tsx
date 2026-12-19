'use client'

import { revalidateLogic } from '@tanstack/react-form'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { requestPasswordReset } from '@/shared/auth'
import { forgotPasswordSchema } from '@/shared/auth/schemas'
import { FormAlert } from '@/shared/ui/form-alert'
import { useAppForm } from './auth-form'
import { AuthFormCard } from './auth-form-card'
import { AuthSwitchLink } from './auth-switch-link'
import { CheckEmail } from './check-email'

export function ForgotPassword() {
  const t = useTranslations('auth')
  const [email, setEmail] = useState<string>()
  const [error, setError] = useState<string>()
  const form = useAppForm({
    defaultValues: { email: '' },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: forgotPasswordSchema },
    onSubmit: async ({ value }) => {
      try {
        const result = await requestPasswordReset(value)
        if (result.error)
          setError(t(result.error.status === 429 ? 'rate-limit' : 'mail-error'))
        else {
          setError(undefined)
          setEmail(value.email)
        }
      } catch {
        setError(t('network-error'))
      }
    },
  })
  if (email)
    return (
      <CheckEmail
        email={email}
        purpose='reset'
        onBack={() => setEmail(undefined)}
      />
    )
  return (
    <AuthFormCard title={t('forgot')} description={t('forgot-description')}>
      <form.AppForm>
        <form.AuthFields submitLabel={t('send-reset')}>
          {error && <FormAlert message={error} />}
          <form.AppField name='email'>
            {(field) => (
              <field.AuthInput
                id='forgot-email'
                label='email'
                autoComplete='email'
              />
            )}
          </form.AppField>
        </form.AuthFields>
      </form.AppForm>
      <AuthSwitchLink href='/sign-in' label={t('back-to-sign-in')} />
    </AuthFormCard>
  )
}
