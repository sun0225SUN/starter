'use client'

import { useTranslations } from 'next-intl'
import { signIn } from '@/shared/auth'
import type { SocialProviderName } from '@/shared/auth/providers'
import { signInSchema } from '@/shared/auth/schemas'
import { Link } from '@/shared/i18n/navigation'
import { useAuthForm } from './auth-form'
import { useAuthNavigation } from './auth-navigation'

export function SignInForm({ providers }: { providers: SocialProviderName[] }) {
  const t = useTranslations('auth')
  const { onNavigate } = useAuthNavigation()
  const { form, formProps } = useAuthForm({
    mode: 'sign-in',
    defaultValues: { email: '', password: '' },
    schema: signInSchema,
    submit: (values) => signIn.email(values),
  })
  return (
    <form.AppForm>
      <form.AuthForm {...formProps} providers={providers}>
        <form.AppField name='email'>
          {(field) => (
            <field.AuthInput
              id='sign-in-email'
              label='email'
              autoComplete='username'
            />
          )}
        </form.AppField>
        <form.AppField name='password'>
          {(field) => (
            <field.AuthInput
              id='sign-in-password'
              label='password'
              autoComplete='current-password'
              action={
                <Link
                  href='/forgot-password'
                  onClick={
                    onNavigate
                      ? (event) => {
                          event.preventDefault()
                          onNavigate('forgot-password')
                        }
                      : undefined
                  }
                  className='text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline'
                >
                  {t('forgot')}
                </Link>
              }
            />
          )}
        </form.AppField>
      </form.AuthForm>
    </form.AppForm>
  )
}
