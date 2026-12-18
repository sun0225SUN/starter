import { useTranslations } from 'next-intl'
import { passwordProgress, passwordSteps } from '@/shared/auth/password'

const colors = [
  'bg-muted',
  'bg-destructive',
  'bg-amber-500',
  'bg-primary/60',
  'bg-primary',
]

export function PasswordProgress({ password }: { password: string }) {
  const t = useTranslations('auth')
  const { completed, next } = passwordProgress(password)
  const hint = !password
    ? t('password-hint')
    : next
      ? t(next)
      : t('password-ready')
  return (
    <div className='flex flex-col gap-2'>
      <div className='grid grid-cols-4 gap-1.5' aria-hidden='true'>
        {passwordSteps.map((key, step) => (
          <div
            key={key}
            className={`h-1 rounded-full transition-colors ${step < completed ? colors[completed] : 'bg-muted'}`}
          />
        ))}
      </div>
      <p
        className='text-muted-foreground text-sm leading-normal'
        aria-live='polite'
      >
        {hint}
      </p>
    </div>
  )
}
