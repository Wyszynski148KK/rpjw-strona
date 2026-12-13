import { act, fireEvent, render, screen } from '@testing-library/react'

import { SearchBox } from './SearchBox'

const replace = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}))

describe('SearchBox', () => {
  beforeEach(() => {
    replace.mockClear()
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('to formularz GET działający bez JavaScriptu', () => {
    render(<SearchBox action="/blog" label="Szukaj na blogu" placeholder="np. zachowek" />)
    const form = screen.getByRole('search')
    expect(form).toHaveAttribute('action', '/blog')
    expect(form).toHaveAttribute('method', 'get')
    expect(screen.getByLabelText('Szukaj na blogu')).toHaveAttribute('name', 'q')
  })

  it('po przerwie w pisaniu zapisuje frazę w adresie', () => {
    render(<SearchBox action="/blog" label="Szukaj na blogu" placeholder="np. zachowek" />)
    fireEvent.change(screen.getByLabelText('Szukaj na blogu'), { target: { value: 'zach' } })
    fireEvent.change(screen.getByLabelText('Szukaj na blogu'), { target: { value: 'zachowek ' } })
    act(() => vi.advanceTimersByTime(399))
    expect(replace).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(replace).toHaveBeenCalledTimes(1)
    expect(replace).toHaveBeenCalledWith('/blog?q=zachowek', { scroll: false })
  })

  it('nie zmienia adresu, gdy fraza się nie zmieniła', () => {
    render(
      <SearchBox action="/szukaj" defaultValue="spadek" label="Szukana fraza" placeholder="" />,
    )
    act(() => vi.advanceTimersByTime(1000))
    expect(replace).not.toHaveBeenCalled()
  })

  it('przycisk „Wyczyść” usuwa frazę', () => {
    render(
      <SearchBox
        action="/szukaj"
        defaultValue="spadek"
        label="Szukana fraza"
        placeholder=""
        clearLabel="Wyczyść"
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Wyczyść' }))
    expect(screen.getByLabelText('Szukana fraza')).toHaveValue('')
    expect(replace).toHaveBeenCalledWith('/szukaj', { scroll: false })
  })
})
