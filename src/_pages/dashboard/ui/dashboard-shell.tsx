'use client'

import {
  Aperture,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { LanguageToggle } from '@/features/language'
import { ThemeToggle } from '@/features/theme'
import { isAdmin } from '@/shared/auth'
import type { Session } from '@/shared/auth/index.server'
import { Link, usePathname } from '@/shared/i18n/navigation'
import { cn } from '@/shared/lib/cn'
import { Separator } from '@/shared/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/shared/ui/sidebar'
import { TooltipProvider } from '@/shared/ui/tooltip'
import styles from './dashboard-sidebar.module.css'
import { NavUser } from './nav-user'

const labelMotion =
  'group-data-[collapsible=icon]:opacity-0 motion-safe:transition-opacity motion-safe:duration-75 motion-safe:ease-out motion-safe:group-data-[state=expanded]:delay-75'

interface NavItem {
  href: '/dashboard' | '/dashboard/users'
  labelKey: 'home' | 'users'
  icon: typeof LayoutDashboard
  adminOnly?: boolean
}

const navItems: NavItem[] = [
  { href: '/dashboard', labelKey: 'home', icon: LayoutDashboard },
  { href: '/dashboard/users', labelKey: 'users', icon: Users, adminOnly: true },
]

function DashboardSidebar({ user }: { user: Session['user'] }) {
  const t = useTranslations('dashboard')
  const site = useTranslations('site')
  const { open, isMobile, setOpenMobile } = useSidebar()
  const expanded = isMobile || open
  const pathname = usePathname()
  const canManageUsers = isAdmin(user.role)
  const visibleNav = navItems.filter(
    (item) => !item.adminOnly || canManageUsers,
  )
  return (
    <Sidebar collapsible='icon' variant='inset'>
      <SidebarHeader className='h-14 justify-center'>
        <div className={cn(styles.brand, 'relative flex items-center gap-2')}>
          <SidebarTrigger
            aria-expanded={expanded}
            aria-label={t(expanded ? 'collapse-sidebar' : 'expand-sidebar')}
            className={cn(
              styles.trigger,
              'text-muted-foreground aria-expanded:hover:bg-sidebar-accent absolute right-0 z-10 cursor-pointer transition-none aria-expanded:bg-transparent motion-safe:transition-[opacity,background-color] motion-safe:duration-150 motion-safe:ease-out',
            )}
            size='icon'
          >
            <PanelLeftClose
              aria-hidden='true'
              className={cn(styles.closeIcon, 'absolute size-4.5')}
            />
            <PanelLeftOpen
              aria-hidden='true'
              className={cn(styles.openIcon, 'absolute size-4.5')}
            />
          </SidebarTrigger>
          <Link
            href='/'
            onClick={() => setOpenMobile(false)}
            className={cn(
              styles.mark,
              'bg-sidebar-primary text-sidebar-primary-foreground grid size-8 shrink-0 place-items-center rounded-lg motion-safe:transition-[opacity,scale] motion-safe:duration-150 motion-safe:ease-out',
            )}
          >
            <Aperture aria-hidden='true' className='size-4.5' />
          </Link>
          <Link
            href='/'
            onClick={() => setOpenMobile(false)}
            className={cn(
              labelMotion,
              'min-w-0 overflow-hidden text-base leading-none font-semibold tracking-tight whitespace-nowrap',
            )}
          >
            {site('name')}
          </Link>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <nav aria-label={t('menu')}>
            <SidebarMenu className='gap-1'>
              {visibleNav.map(({ href, labelKey, icon: Icon }) => {
                const active =
                  href === '/dashboard'
                    ? pathname === '/dashboard'
                    : pathname.startsWith(href)
                const text = t(labelKey)
                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      aria-current={active ? 'page' : undefined}
                      aria-label={text}
                      isActive={active}
                      render={
                        <Link
                          href={href}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                      tooltip={text}
                    >
                      <Icon aria-hidden='true' />
                      <span className={labelMotion}>{text}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}

export function DashboardShell({
  children,
  session,
}: {
  children: ReactNode
  session: Session
}) {
  const t = useTranslations('dashboard')
  const pathname = usePathname()
  const isUsersPage = pathname.startsWith('/dashboard/users')

  return (
    <TooltipProvider>
      <SidebarProvider>
        <DashboardSidebar user={session.user} />
        <SidebarInset className='min-w-0 overflow-clip md:peer-data-[variant=inset]:border'>
          <header className='bg-background/85 sticky top-0 z-10 flex h-14 items-center justify-between border-b px-4 backdrop-blur-md sm:px-6 md:rounded-t-xl'>
            <div className='flex items-center gap-2.5'>
              <SidebarTrigger
                aria-label={t('expand-sidebar')}
                className='md:hidden'
                size='icon'
              />
              <div className='flex items-center gap-2'>
                <h1 className='text-sm font-semibold tracking-tight sm:text-base'>
                  {isUsersPage ? t('users') : t('dashboard')}
                </h1>
                <Separator className='hidden h-3.5 w-px sm:block' />
                <span className='text-muted-foreground hidden text-xs sm:inline'>
                  {isUsersPage ? t('users-subtitle') : t('overview')}
                </span>
              </div>
            </div>
            <div className='flex items-center gap-1.5'>
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </header>
          <div className='flex-1'>{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
