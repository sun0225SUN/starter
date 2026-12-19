'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { SocialProviderName } from '@/shared/auth/providers'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent } from '@/shared/ui/dialog'
import { AuthNavigationContext, type AuthView } from './auth-navigation'
import { ForgotPassword } from './forgot-password-form'
import { SignInForm } from './sign-in-form'
import { SignUpForm } from './sign-up-form'

const titleKeys: Record<
  AuthView,
  'sign-in-title' | 'sign-up-title' | 'forgot'
> = {
  'sign-in': 'sign-in-title',
  'sign-up': 'sign-up-title',
  'forgot-password': 'forgot',
}

export function AuthDialogActions({
  providers,
  signInLabel,
  signUpLabel,
}: {
  providers: SocialProviderName[]
  signInLabel: string
  signUpLabel: string
}) {
  const t = useTranslations('auth')
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<AuthView>('sign-in')

  const openView = (next: AuthView) => {
    setView(next)
    setOpen(true)
  }

  return (
    <>
      <Button
        type='button'
        variant='ghost'
        className='cursor-pointer'
        onClick={() => openView('sign-in')}
      >
        {signInLabel}
      </Button>
      <Button
        type='button'
        className='cursor-pointer'
        onClick={() => openView('sign-up')}
      >
        {signUpLabel}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          aria-label={t(titleKeys[view])}
          className='overflow-hidden border-0 bg-transparent p-0 ring-0'
        >
          <AuthNavigationContext.Provider
            value={{
              onNavigate: setView,
              onSuccess: () => setOpen(false),
            }}
          >
            {view === 'sign-in' && <SignInForm providers={providers} />}
            {view === 'sign-up' && <SignUpForm providers={providers} />}
            {view === 'forgot-password' && <ForgotPassword />}
          </AuthNavigationContext.Provider>
        </DialogContent>
      </Dialog>
    </>
  )
}
