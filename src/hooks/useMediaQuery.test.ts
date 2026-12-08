import { act, renderHook } from '@testing-library/react'

import { useMediaQuery } from './useMediaQuery'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

type Listener = () => void

function mockMatchMedia(initial: boolean) {
  const listeners = new Set<Listener>()
  const state = { matches: initial }
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      media: query,
      get matches() {
        return state.matches
      },
      addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
      removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
    })),
  )
  return {
    set(value: boolean) {
      state.matches = value
      listeners.forEach((listener) => listener())
    },
    listeners,
  }
}

describe('useMediaQuery', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('zwraca bieżący wynik i reaguje na zmianę', () => {
    const media = mockMatchMedia(false)
    const { result, unmount } = renderHook(() => useMediaQuery('(min-width: 1021px)'))
    expect(result.current).toBe(false)

    act(() => media.set(true))
    expect(result.current).toBe(true)

    unmount()
    expect(media.listeners.size).toBe(0)
  })

  it('usePrefersReducedMotion pyta o prefers-reduced-motion', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => usePrefersReducedMotion())
    expect(result.current).toBe(true)
    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  })
})
