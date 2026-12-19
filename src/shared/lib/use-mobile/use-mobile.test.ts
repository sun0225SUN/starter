import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { useIsMobile } from './use-mobile'

it('tracks the mobile breakpoint and unsubscribes on unmount', () => {
  const media = new EventTarget()
  const remove = vi.spyOn(media, 'removeEventListener')
  vi.stubGlobal('matchMedia', () => media)
  vi.stubGlobal('innerWidth', 768)
  try {
    const { result, unmount } = renderHook(useIsMobile)
    expect(result.current).toBe(false)
    vi.stubGlobal('innerWidth', 767)
    act(() => {
      media.dispatchEvent(new Event('change'))
    })
    expect(result.current).toBe(true)
    unmount()
    expect(remove).toHaveBeenCalledWith('change', expect.any(Function))
  } finally {
    vi.unstubAllGlobals()
  }
})
