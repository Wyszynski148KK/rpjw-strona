import { renderHook } from '@testing-library/react'

import { useScrollLock } from './useScrollLock'

describe('useScrollLock', () => {
  it('blokuje przewijanie i przywraca je po odblokowaniu', () => {
    const { rerender, unmount } = renderHook(({ locked }) => useScrollLock(locked), {
      initialProps: { locked: true },
    })
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.documentElement.style.overflow).toBe('hidden')

    rerender({ locked: false })
    expect(document.body.style.overflow).toBe('')
    unmount()
  })

  it('zlicza blokady z wielu komponentów', () => {
    const first = renderHook(() => useScrollLock(true))
    const second = renderHook(() => useScrollLock(true))
    first.unmount()
    expect(document.body.style.overflow).toBe('hidden')
    second.unmount()
    expect(document.body.style.overflow).toBe('')
  })
})
