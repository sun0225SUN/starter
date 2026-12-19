'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { flushSync } from 'react-dom'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import './view-transition.css'

interface ThemeToggleProps {
  className?: string
  strokeWidth?: number
}

export function ThemeToggle({ strokeWidth = 2, className }: ThemeToggleProps) {
  const { setTheme, resolvedTheme } = useTheme()

  const toggleTheme = () => {
    const newTheme = resolvedTheme === 'light' ? 'dark' : 'light'

    if (
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setTheme(newTheme)
      return
    }

    document.startViewTransition(() => {
      flushSync(() => setTheme(newTheme))
    })
  }

  return (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      onClick={toggleTheme}
      className={cn('cursor-pointer', className)}
      aria-label='Toggle theme'
    >
      <Sun className='dark:hidden' strokeWidth={strokeWidth} />
      <Moon className='hidden dark:block' strokeWidth={strokeWidth} />
    </Button>
  )
}
