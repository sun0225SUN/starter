'use client'

import { useSearchParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import { signIn } from '@/shared/auth'
import type { SocialProviderName } from '@/shared/auth/providers'
import { getPathname } from '@/shared/i18n/navigation'
import { Button } from '@/shared/ui/button'
import { FormAlert } from '@/shared/ui/form-alert'
import { Separator } from '@/shared/ui/separator'
import { Spinner } from '@/shared/ui/spinner'
import { GithubIcon } from './github-icon'
import { GoogleIcon } from './google-icon'

export function SocialLogin({
  providers,
  returnPath,
  onError,
}: {
  onError: (message: string | null) => void
  providers: SocialProviderName[]
  returnPath: '/sign-in' | '/sign-up'
}) {
  const t = useTranslations('auth')
  const locale = useLocale()
  const [pendingProvider, setPendingProvider] =
    useState<SocialProviderName | null>(null)

  async function handleSocialLogin(provider: SocialProviderName) {
    onError(null)

    if (!providers.includes(provider)) {
      onError(t('social-not-configured'))
      return
    }

    setPendingProvider(provider)

    try {
      const callbackURL = getPathname({ href: '/dashboard', locale })
      const response = await signIn.social({
        provider,
        callbackURL,
        errorCallbackURL: getPathname({ href: returnPath, locale }),
      })

      if (!response.error && response.data?.url) return
      onError(t('social-sign-in-error'))
    } catch {
      onError(t('network-error'))
    }
    setPendingProvider(null)
  }

  const providersToShow = [
    {
      provider: 'google' as const,
      name: 'Google',
      icon: GoogleIcon,
      label: t('continue-with-google'),
    },
    {
      provider: 'github' as const,
      name: 'GitHub',
      icon: GithubIcon,
      label: t('continue-with-github'),
    },
  ]

  return (
    <>
      <div
        className={
          returnPath === '/sign-up'
            ? '-my-1 flex items-center'
            : 'my-1 flex items-center'
        }
      >
        <Separator className='flex-1' />
        <span className='text-muted-foreground px-3 text-sm'>
          {returnPath === '/sign-up' ? t('or-sign-up') : t('or')}
        </span>
        <Separator className='flex-1' />
      </div>
      <div className='grid grid-cols-2 gap-3'>
        {providersToShow.map(({ provider, name, icon: Icon, label }) => (
          <Button
            className='h-10 w-full cursor-pointer gap-2 sm:h-9'
            aria-label={label}
            disabled={pendingProvider !== null}
            key={provider}
            onClick={() => handleSocialLogin(provider)}
            type='button'
            variant='outline'
          >
            {pendingProvider === provider ? (
              <Spinner />
            ) : (
              <>
                <Icon />
                {name}
              </>
            )}
          </Button>
        ))}
      </div>
    </>
  )
}

export function SocialLoginError() {
  const t = useTranslations('auth')
  const oauthError = useSearchParams().get('error')
  if (!oauthError) return null

  const fallback =
    oauthError === 'account_not_linked'
      ? t('account-not-linked')
      : t('social-sign-in-error')

  return <FormAlert message={fallback} />
}
