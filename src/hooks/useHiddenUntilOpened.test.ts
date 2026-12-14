import { act, renderHook } from '@testing-library/react'

import { useHiddenUntilOpened } from './useHiddenUntilOpened'

describe('useHiddenUntilOpened', () => {
  it('ukrywa element do pierwszego otwarcia i odsłania go przed zmianą stanu', () => {
    const element = document.createElement('div')
    element.hidden = true
    const ref = { current: element }
    const { result } = renderHook(() => useHiddenUntilOpened(ref))
    expect(result.current.hidden).toBe(true)

    act(() => result.current.reveal())
    expect(element.hidden).toBe(false)
    expect(result.current.hidden).toBe(false)
  })

  it('działa bez podpiętego elementu', () => {
    const { result } = renderHook(() => useHiddenUntilOpened({ current: null }))
    act(() => result.current.reveal())
    expect(result.current.hidden).toBe(false)
  })
})
