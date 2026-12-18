'use client'

import { LogOut } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { signOut } from '@/shared/auth'
import { useRouter } from '@/shared/i18n/navigation'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Spinner } from '@/shared/ui/spinner'

export function SignOutButton({ className }: { className?: string }) {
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
    <div className='relative'>
      <Button
        className={cn('w-full justify-start', className)}
        disabled={isPending}
        onClick={handleSignOut}
        variant='ghost'
      >
        {isPending ? <Spinner /> : <LogOut data-icon='inline-start' />}
        {t('sign-out')}
      </Button>
      {status === 'error' && (
        <p
          role='alert'
          className='bg-card text-destructive absolute right-0 bottom-full mb-2 w-max max-w-56 rounded-lg border p-2 text-sm shadow-sm max-md:top-full max-md:bottom-auto max-md:mt-2'
        >
          {t('sign-out-error')}
        </p>
      )}
    </div>
  )
}
