import { ChevronsUpDown, Languages, Palette } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useLanguageToggle } from '@/features/language'
import { useAnimatedTheme } from '@/features/theme'
import type { Session } from '@/shared/auth/index.server'
import { routing } from '@/shared/i18n'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/shared/ui/sidebar'
import { SignOutButton } from './sign-out-button'

type Account = Session['user']

function Identity({ user }: { user: Account }) {
  const name = user.name.trim() || user.email
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toUpperCase()
  return (
    <>
      <Avatar>
        {user.image && (
          <AvatarImage src={user.image} alt='' referrerPolicy='no-referrer' />
        )}
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className='grid min-w-0 flex-1 text-left text-sm leading-tight'>
        <span className='text-foreground truncate font-medium'>{name}</span>
        {user.name.trim() && (
          <span className='text-muted-foreground truncate text-xs'>
            {user.email}
          </span>
        )}
      </div>
    </>
  )
}

export function NavUser({ user }: { user: Account }) {
  const { isMobile } = useSidebar()
  const t = useTranslations()
  const { theme, selectTheme } = useAnimatedTheme()
  const { locale, onSelectChange } = useLanguageToggle()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size='lg'
                aria-label={user.name || user.email}
                className='aria-expanded:bg-sidebar-accent cursor-pointer'
              />
            }
          >
            <Identity user={user} />
            <ChevronsUpDown
              aria-hidden
              className='ml-auto group-data-[collapsible=icon]:hidden'
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={isMobile ? 'bottom' : 'right'}
            align='end'
            sideOffset={4}
            className='min-w-60'
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className='flex items-center gap-2 px-1.5 py-2 font-normal'>
                <Identity user={user} />
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className='h-8'>
                  <Palette aria-hidden />
                  {t('theme.title')}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent
                  className='min-w-36'
                  sideOffset={4}
                  side={isMobile ? 'top' : 'right'}
                  align={isMobile ? 'end' : 'start'}
                >
                  <DropdownMenuRadioGroup
                    value={theme}
                    onValueChange={selectTheme}
                  >
                    {(['light', 'dark', 'system'] as const).map((value) => (
                      <DropdownMenuRadioItem
                        key={value}
                        value={value}
                        className='h-8'
                      >
                        {t(`theme.${value}`)}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className='h-8'>
                  <Languages aria-hidden />
                  {t('language.language')}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent
                  className='min-w-36'
                  sideOffset={4}
                  side={isMobile ? 'top' : 'right'}
                  align={isMobile ? 'end' : 'start'}
                >
                  <DropdownMenuRadioGroup
                    value={locale}
                    onValueChange={onSelectChange}
                  >
                    {routing.locales.map((value) => (
                      <DropdownMenuRadioItem
                        key={value}
                        value={value}
                        className='h-8'
                      >
                        {t(`language.${value}`)}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <SignOutButton />
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
