'use client'

import { Moon, Sun } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { useAnimatedTheme } from '../model/use-animated-theme'
import './view-transition.css'

interface ThemeToggleProps {
  className?: string
  strokeWidth?: number
}

export function ThemeToggle({ strokeWidth = 2, className }: ThemeToggleProps) {
  const { toggleTheme } = useAnimatedTheme()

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
