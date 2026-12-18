import { Command } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { Link } from '@/shared/i18n/navigation'

export function AuthShell({ children }: { children: ReactNode }) {
  const t = useTranslations()
  return (
    <main className='bg-muted flex min-h-svh w-full items-center justify-center p-6 md:p-10'>
      <div className='flex w-full max-w-sm flex-col gap-8'>
        <div className='flex items-center gap-2.5 self-center font-semibold'>
          <span className='bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-lg'>
            <Command aria-hidden='true' className='size-4' />
          </span>
          {t('site.name')}
        </div>
        {children}
        <p className='text-muted-foreground [&>a:hover]:text-primary text-center text-sm leading-normal [&>a]:whitespace-nowrap [&>a]:underline [&>a]:underline-offset-4'>
          {t.rich('auth.agreement', {
            terms: (text) => (
              <Link href='/terms' target='_blank' rel='noopener noreferrer'>
                {text}
              </Link>
            ),
            privacy: (text) => (
              <Link href='/privacy' target='_blank' rel='noopener noreferrer'>
                {text}
              </Link>
            ),
          })}
        </p>
      </div>
    </main>
  )
}
