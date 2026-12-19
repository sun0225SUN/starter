'use client'

import { createFormHook, revalidateLogic } from '@tanstack/react-form'
import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type ReactNode, Suspense, useState } from 'react'
import type { ZodType } from 'zod'
import { SocialLogin, SocialLoginError } from '@/features/social-login'
import type { SocialProviderName } from '@/shared/auth/providers'
import { useRouter } from '@/shared/i18n/navigation'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { FormAlert } from '@/shared/ui/form-alert'
import { Spinner } from '@/shared/ui/spinner'
import { AuthFormCard } from './auth-form-card'
import { AuthInput } from './auth-input'
import { useAuthNavigation } from './auth-navigation'
import { AuthSwitchLink } from './auth-switch-link'
import { CheckEmail } from './check-email'
import { fieldContext, formContext, useFormContext } from './form-context'

type AuthMode = 'sign-in' | 'sign-up'

function AuthFields({
  children,
  submitLabel,
  isSignIn = false,
  compact = false,
  footer,
}: {
  children: ReactNode
  submitLabel: string
  isSignIn?: boolean
  compact?: boolean
  footer?: ReactNode
}) {
  const form = useFormContext()
  return (
    <form
      autoComplete='on'
      className={cn(
        'flex flex-col gap-5 px-6',
        compact &&
          '[&_input]:px-2.5 [&_input]:shadow-none [&_input[name=password]]:pr-10 [&_label]:leading-snug',
      )}
      noValidate
      onSubmit={async (event) => {
        event.preventDefault()
        if (form.state.isSubmitting) return
        const element = event.currentTarget
        await form.handleSubmit()
        element
          .querySelector<HTMLInputElement>('input[aria-invalid="true"]')
          ?.focus()
      }}
    >
      {children}
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button
            className='h-10 w-full cursor-pointer sm:h-9'
            aria-label={submitLabel}
            disabled={isSubmitting}
            type='submit'
          >
            {isSubmitting ? (
              <Spinner />
            ) : (
              <>
                {submitLabel}
                {isSignIn && (
                  <ArrowRight aria-hidden='true' data-icon='inline-end' />
                )}
              </>
            )}
          </Button>
        )}
      </form.Subscribe>
      {footer}
    </form>
  )
}

function AuthForm({
  pendingEmail,
  onBack,
  mode,
  providers,
  children,
  error,
  onError,
}: {
  pendingEmail?: string
  onBack: () => void
  mode: AuthMode
  providers: SocialProviderName[]
  children: ReactNode
  error: string | null | undefined
  onError: (message: string | null) => void
}) {
  const t = useTranslations('auth')
  if (pendingEmail)
    return <CheckEmail email={pendingEmail} purpose='verify' onBack={onBack} />
  const isSignIn = mode === 'sign-in'
  const submitLabel = isSignIn ? t('sign-in') : t('create-account')
  return (
    <AuthFormCard
      title={t(`${mode}-title`)}
      description={t(`${mode}-description`)}
    >
      <AuthFields
        submitLabel={submitLabel}
        isSignIn={isSignIn}
        compact={!isSignIn}
        footer={
          <SocialLogin
            providers={providers}
            returnPath={`/${mode}`}
            onError={onError}
          />
        }
      >
        {error === undefined && (
          <Suspense fallback={null}>
            <SocialLoginError />
          </Suspense>
        )}
        {error && <FormAlert message={error} />}
        {children}
      </AuthFields>
      <AuthSwitchLink
        hint={isSignIn ? t('no-account-yet') : t('already-have-account')}
        href={isSignIn ? '/sign-up' : '/sign-in'}
        label={isSignIn ? t('go-to-sign-up') : t('go-to-sign-in')}
      />
    </AuthFormCard>
  )
}

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { AuthInput },
  formComponents: { AuthForm, AuthFields },
})

export function useAuthForm<T extends { email: string; password: string }>({
  mode,
  defaultValues,
  schema,
  submit,
}: {
  mode: AuthMode
  defaultValues: T
  schema: ZodType<T, T>
  submit: (values: T) => Promise<{
    data: unknown
    error: { code?: string; status?: number } | null
  }>
}) {
  const router = useRouter()
  const { onSuccess } = useAuthNavigation()
  const [pendingEmail, setPendingEmail] = useState<string>()
  const t = useTranslations('auth')
  // Only the initial render may display a callback error from the URL.
  const [error, setError] = useState<string | null>()
  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    onSubmitInvalid: () => setError(null),
    onSubmit: async ({ value }) => {
      const values = schema.parse(value)
      try {
        const response = await submit(values)
        if (
          response.error?.code === 'EMAIL_NOT_VERIFIED' ||
          (mode === 'sign-up' && !response.error && response.data)
        ) {
          setError(null)
          setPendingEmail(values.email)
          form.reset()
          return
        }
        if (response.error || !response.data) {
          setError(
            response.error?.status === 503
              ? t('mail-error')
              : response.error?.status === 429
                ? t('rate-limit')
                : t(`${mode}-error`),
          )
          return
        }
      } catch {
        setError(t('network-error'))
        return
      }
      setError(null)
      onSuccess?.()
      router.push('/dashboard')
      router.refresh()
    },
  })
  return {
    form,
    formProps: {
      mode,
      error,
      onError: setError,
      pendingEmail,
      onBack: () => setPendingEmail(undefined),
    },
  }
}
