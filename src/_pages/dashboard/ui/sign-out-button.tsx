'use client'

import { LogOut } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { signOut } from '@/shared/auth'
import { useRouter } from '@/shared/i18n/navigation'
import { DropdownMenuItem } from '@/shared/ui/dropdown-menu'
import { Spinner } from '@/shared/ui/spinner'

export function SignOutButton() {
  const t = useTranslations('auth')
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'pending' | 'error'>('idle')
  const isPending = status === 'pending'

  async function handleSignOut() {
    setStatus('pending')
    try {
      const { error } = await signOut()
      if (error) {
        setStatus('error')
        return
      }
    } catch {
      setStatus('error')
      return
    }
    router.replace('/sign-in')
    router.refresh()
  }

  return (
    <>
      <DropdownMenuItem
        closeOnClick={false}
        disabled={isPending}
        onClick={handleSignOut}
      >
        {isPending ? <Spinner /> : <LogOut aria-hidden />}
        {t('sign-out')}
      </DropdownMenuItem>
      {status === 'error' && (
        <p role='alert' className='text-destructive p-2 text-xs'>
          {t('sign-out-error')}
        </p>
      )}
    </>
  )
}
