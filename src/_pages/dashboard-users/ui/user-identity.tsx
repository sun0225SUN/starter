import { Shield, ShieldCheck, UserRound } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { isUserRole } from '@/shared/auth/roles'
import { cn } from '@/shared/lib/cn'
import {
  AvatarFallback,
  AvatarImage,
  Avatar as UserAvatar,
} from '@/shared/ui/avatar'
import { Badge } from '@/shared/ui/badge'
import type { ManagedUser } from '../model/directory'

export function Avatar({
  user,
  large = false,
}: {
  user: ManagedUser
  large?: boolean
}) {
  const parts = (user.name.trim() || user.email).split(/\s+/)
  return (
    <UserAvatar size={large ? 'lg' : 'default'} aria-hidden>
      {user.image && (
        <AvatarImage src={user.image} alt='' referrerPolicy='no-referrer' />
      )}
      <AvatarFallback>
        {' '}
        {parts
          .slice(0, 2)
          .map((part) => Array.from(part)[0])
          .join('')
          .toUpperCase()}
      </AvatarFallback>
    </UserAvatar>
  )
}

export function Role({ role }: { role: string }) {
  const t = useTranslations('dashboardUsers')
  const Icon =
    role === 'super_admin' ? ShieldCheck : role === 'admin' ? Shield : UserRound
  return (
    <span className='inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap'>
      <Icon
        aria-hidden
        className={cn(
          'size-4',
          role === 'super_admin'
            ? 'text-violet-500'
            : role === 'admin'
              ? 'text-blue-500'
              : 'text-muted-foreground',
        )}
      />
      {isUserRole(role) ? t(`role-${role}`) : role}
    </span>
  )
}

export function Verification({ verified }: { verified: boolean }) {
  const t = useTranslations('dashboardUsers')
  return (
    <Badge
      variant='secondary'
      className={cn(
        verified
          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          : 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
      )}
    >
      <span className='size-1.5 rounded-full bg-current' />
      {verified ? t('status-verified') : t('status-unverified')}
    </Badge>
  )
}
