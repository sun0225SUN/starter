import { getTranslations } from 'next-intl/server'
import { getSession } from '@/shared/auth/index.server'
import { AuthFormCard, AuthSwitchLink } from '@/widgets/auth-shell'

export async function VerifyEmail({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const t = await getTranslations('auth')
  if ('error' in params) {
    return (
      <AuthFormCard title={t('invalid-link')} description={t('invalid-verify')}>
        <AuthSwitchLink href='/sign-in' label={t('back-to-sign-in')} />
      </AuthFormCard>
    )
  }
  const session = await getSession()
  if (!session?.user.emailVerified) {
    return (
      <AuthFormCard title={t('verify-title')} description={t('verify-again')}>
        <AuthSwitchLink href='/sign-in' label={t('back-to-sign-in')} />
      </AuthFormCard>
    )
  }
  return (
    <AuthFormCard
      title={t('verified')}
      description={t('verified-description', { email: session.user.email })}
    >
      <AuthSwitchLink href='/dashboard' label={t('continue')} />
    </AuthFormCard>
  )
}
