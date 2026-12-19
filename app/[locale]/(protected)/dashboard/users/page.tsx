import { getLocale } from 'next-intl/server'
import { DashboardUsers } from '@/_app/ui/dashboard-users'
import { getSession, isAdmin } from '@/shared/auth/index.server'
import { redirect } from '@/shared/i18n/navigation'

export default async function DashboardUsersRoute() {
  const locale = await getLocale()
  const session = await getSession()

  if (!session) {
    return redirect({ href: '/sign-in', locale })
  }

  if (!isAdmin(session.user.role)) {
    return redirect({ href: '/dashboard', locale })
  }

  return (
    <DashboardUsers
      currentUserId={session.user.id}
      currentUserRole={session.user.role ?? 'user'}
    />
  )
}
