'use client'

import { signIn } from '@/shared/auth'
import type { SocialProviderName } from '@/shared/auth/providers'
import { useAuthForm } from '@/widgets/auth-shell'
import { signInSchema } from '../model/schema'

export function SignInForm({ providers }: { providers: SocialProviderName[] }) {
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
            />
          )}
        </form.AppField>
      </form.AuthForm>
    </form.AppForm>
  )
}
