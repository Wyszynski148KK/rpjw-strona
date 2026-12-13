import { act, renderHook } from '@testing-library/react'

import { useDebouncedValue } from './useDebouncedValue'

describe('useDebouncedValue', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('zwraca nową wartość dopiero po upływie opóźnienia', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 400), {
      initialProps: { value: 'za' },
    })
    rerender({ value: 'zach' })
    expect(result.current).toBe('za')
    act(() => vi.advanceTimersByTime(399))
    expect(result.current).toBe('za')
    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('zach')
  })

  it('kolejna zmiana przed upływem czasu odracza aktualizację', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 400), {
      initialProps: { value: '' },
    })
    rerender({ value: 'z' })
    act(() => vi.advanceTimersByTime(300))
    rerender({ value: 'za' })
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('')
    act(() => vi.advanceTimersByTime(100))
    expect(result.current).toBe('za')
  })
})
