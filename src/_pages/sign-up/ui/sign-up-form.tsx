'use client'

import { useTranslations } from 'next-intl'
import { signUp } from '@/shared/auth'
import type { SocialProviderName } from '@/shared/auth/providers'
import { useAuthForm } from '@/widgets/auth-shell'
import { signUpSchema } from '../model/schema'
import { PasswordProgress } from './password-progress'

export function SignUpForm({ providers }: { providers: SocialProviderName[] }) {
  const t = useTranslations('auth')

  const { form, formProps } = useAuthForm({
    mode: 'sign-up',
    defaultValues: { name: '', email: '', password: '' },
    schema: signUpSchema,
    submit: (values) => signUp.email(values),
  })
  return (
    <form.AppForm>
      <form.AuthForm {...formProps} providers={providers}>
        <form.AppField name='name'>
          {(field) => (
            <field.AuthInput
              id='sign-up-name'
              label='full-name'
              autoComplete='name'
            />
          )}
        </form.AppField>
        <form.AppField name='email'>
          {(field) => (
            <field.AuthInput
              id='sign-up-email'
              label='email'
              autoComplete='email'
              placeholder={t('sign-up-email-placeholder')}
            />
          )}
        </form.AppField>
        <form.AppField name='password'>
          {(field) => (
            <field.AuthInput
              id='sign-up-password'
              label='password'
              autoComplete='new-password'
              placeholder={t('sign-up-password-placeholder')}
              hint={<PasswordProgress password={field.state.value} />}
            />
          )}
        </form.AppField>
      </form.AuthForm>
    </form.AppForm>
  )
}
