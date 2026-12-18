import { Link } from '@/shared/i18n/navigation'

export function AuthSwitchLink({
  hint,
  href,
  label,
}: {
  hint: string
  href: '/sign-in' | '/sign-up'
  label: string
}) {
  return (
    <p className='bg-muted/50 text-muted-foreground border-t px-6 py-4 text-center text-sm'>
      {hint}{' '}
      <Link
        className='text-foreground font-medium underline-offset-4 hover:underline'
        href={href}
      >
        {label}
      </Link>
    </p>
  )
}
