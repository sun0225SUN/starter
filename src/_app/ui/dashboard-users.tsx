'use client'

import { UsersPage } from '@/_pages/dashboard-users'
import { useTRPC } from '../trpc/client'

export function DashboardUsers(props: {
  currentUserId: string
  currentUserRole: string
}) {
  const trpc = useTRPC()
  return <UsersPage {...props} api={trpc.users} />
}
