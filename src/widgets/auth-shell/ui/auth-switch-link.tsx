'use client'

import { Link } from '@/shared/i18n/navigation'
import { type AuthView, useAuthNavigation } from './auth-navigation'

const viewMap: Partial<Record<string, AuthView>> = {
  '/sign-in': 'sign-in',
  '/sign-up': 'sign-up',
  '/forgot-password': 'forgot-password',
}

export function AuthSwitchLink({
  hint,
  onClick,
  href,
  label,
}: {
  hint?: string
  onClick?: () => void
  href: '/sign-in' | '/sign-up' | '/dashboard' | '/forgot-password'
  label: string
}) {
  const { onNavigate } = useAuthNavigation()
  const targetView = viewMap[href]

  return (
    <p className='bg-muted/50 text-muted-foreground border-t px-6 py-4 text-center text-sm'>
      {hint}{' '}
      <Link
        className='text-foreground font-medium underline-offset-4 hover:underline'
        href={href}
        onClick={(event) => {
          onClick?.()
          if (onNavigate && targetView) {
            event.preventDefault()
            onNavigate(targetView)
          }
        }}
      >
        {label}
      </Link>
    </p>
  )
}
