import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { LanguageToggle } from '@/features/language'
import { ThemeToggle } from '@/features/theme'
import {
  enabledSocialProviders,
  hasValidSession,
} from '@/shared/auth/index.server'
import { Link } from '@/shared/i18n/navigation'
import { Button } from '@/shared/ui/button'
import { AuthDialogActions } from '@/widgets/auth-shell'
import { BearDemo } from './bear-demo'
import { DatabaseDemo } from './database-demo'

export async function HomePage() {
  const t = await getTranslations('home')
  const auth = await getTranslations('auth')
  const dashboard = await getTranslations('dashboard')
  const signInLabel = auth('sign-in')
  const signUpLabel = auth('sign-up')
  const dashboardLabel = dashboard('dashboard')

  return (
    <div className='relative flex min-h-svh items-center justify-center'>
      <div className='absolute top-4 right-4 flex items-center gap-2'>
        <LanguageToggle />
        <ThemeToggle />
        <Suspense
          fallback={
            <AuthDialogActions
              providers={enabledSocialProviders}
              signInLabel={signInLabel}
              signUpLabel={signUpLabel}
            />
          }
        >
          <AccountActions
            signInLabel={signInLabel}
            signUpLabel={signUpLabel}
            dashboardLabel={dashboardLabel}
          />
        </Suspense>
      </div>
      <div className='flex w-full max-w-xl flex-col items-center gap-6 px-6'>
        <BearDemo />
        <Button>{t('clickMe')}</Button>
        <Suspense fallback={<DatabaseDemoFallback />}>
          <DatabaseDemo />
        </Suspense>
      </div>
    </div>
  )
}

async function AccountActions({
  signInLabel,
  signUpLabel,
  dashboardLabel,
}: {
  signInLabel: string
  signUpLabel: string
  dashboardLabel: string
}) {
  if (!(await hasValidSession())) {
    return (
      <AuthDialogActions
        providers={enabledSocialProviders}
        signInLabel={signInLabel}
        signUpLabel={signUpLabel}
      />
    )
  }

  return (
    <Button nativeButton={false} render={<Link href='/dashboard' />}>
      {dashboardLabel}
      <ArrowRight aria-hidden='true' data-icon='inline-end' />
    </Button>
  )
}

function DatabaseDemoFallback() {
  return (
    <div className='bg-muted/50 h-48 w-full animate-pulse rounded-xl border' />
  )
}
