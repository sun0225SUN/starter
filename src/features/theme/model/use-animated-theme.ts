'use client'

import { useTheme } from 'next-themes'
import { flushSync } from 'react-dom'

export function useAnimatedTheme() {
  const { theme, resolvedTheme, systemTheme, setTheme } = useTheme()

  function selectTheme(next: 'light' | 'dark' | 'system') {
    if (next === theme) return
    const appearance = next === 'system' ? systemTheme : next
    if (
      appearance === resolvedTheme ||
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setTheme(next)
      return
    }

    document.startViewTransition(() => {
      flushSync(() => setTheme(next))
    })
  }

  function toggleTheme() {
    selectTheme(resolvedTheme === 'light' ? 'dark' : 'light')
  }

  return { theme, resolvedTheme, selectTheme, toggleTheme }
}
