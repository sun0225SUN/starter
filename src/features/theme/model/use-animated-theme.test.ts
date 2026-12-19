import { renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useAnimatedTheme } from './use-animated-theme'

const setTheme = vi.hoisted(() => vi.fn())
vi.mock('next-themes', () => ({
  useTheme: () => ({
    theme: 'light',
    resolvedTheme: 'light',
    systemTheme: 'light',
    setTheme,
  }),
}))
afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

it('saves system preference even when it matches the current appearance', () => {
  const { result } = renderHook(useAnimatedTheme)
  result.current.selectTheme('light')
  expect(setTheme).not.toHaveBeenCalled()
  result.current.selectTheme('system')
  expect(setTheme).toHaveBeenCalledWith('system')
})

it('switches the resolved appearance with the quick toggle', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  const { result } = renderHook(useAnimatedTheme)
  result.current.toggleTheme()
  expect(setTheme).toHaveBeenCalledWith('dark')
})
