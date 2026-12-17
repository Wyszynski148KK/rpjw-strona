import { fireEvent, render, screen } from '@testing-library/react'

import { SearchBox } from './SearchBox'

const push = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

function renderBox(defaultValue?: string) {
  render(
    <SearchBox
      action="/szukaj"
      defaultValue={defaultValue}
      label="Szukana fraza"
      placeholder="np. zachowek"
    />,
  )
  return screen.getByLabelText('Szukana fraza')
}

describe('SearchBox', () => {
  beforeEach(() => push.mockClear())

  it('to formularz GET z polem q działający bez JavaScriptu', () => {
    renderBox()
    const form = screen.getByRole('search')
    expect(form).toHaveAttribute('action', '/szukaj')
    expect(form).toHaveAttribute('method', 'get')
    expect(screen.getByLabelText('Szukana fraza')).toHaveAttribute('name', 'q')
    expect(screen.getByRole('button', { name: 'Szukaj' })).toHaveAttribute('type', 'submit')
  })

  it('nie wyszukuje podczas wpisywania', () => {
    const input = renderBox()
    fireEvent.change(input, { target: { value: 'z' } })
    fireEvent.change(input, { target: { value: 'zachowek' } })
    expect(push).not.toHaveBeenCalled()
  })

  it('wyszukuje po kliknięciu „Szukaj” i dodaje wpis do historii', () => {
    const input = renderBox()
    fireEvent.change(input, { target: { value: '  zachowek  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Szukaj' }))
    expect(push).toHaveBeenCalledWith('/szukaj?q=zachowek', { scroll: false })
  })

  it('wyszukuje po Enter (wysłanie formularza)', () => {
    const input = renderBox()
    fireEvent.change(input, { target: { value: 'spadek' } })
    fireEvent.submit(screen.getByRole('search'))
    expect(push).toHaveBeenCalledWith('/szukaj?q=spadek', { scroll: false })
  })

  it('przy zbyt krótkiej frazie pokazuje komunikat i nie wyszukuje', () => {
    const input = renderBox()
    fireEvent.change(input, { target: { value: 'a' } })
    fireEvent.submit(screen.getByRole('search'))
    expect(push).not.toHaveBeenCalled()
    expect(screen.getByText('Wpisz co najmniej 2 znaki.')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('przycisk × czyści pole, a wyniki dopiero po kliknięciu', () => {
    const input = renderBox('spadek')
    const clear = screen.getByRole('link', { name: 'Wyczyść wyszukiwanie' })
    expect(clear).toHaveAttribute('href', '/szukaj')
    fireEvent.change(input, { target: { value: 'spad' } })
    expect(push).not.toHaveBeenCalled()
    fireEvent.click(clear)
    expect(input).toHaveValue('')
    expect(push).toHaveBeenCalledWith('/szukaj', { scroll: false })
  })

  it('bez wpisanej frazy nie pokazuje przycisku ×', () => {
    renderBox()
    expect(screen.queryByRole('link', { name: 'Wyczyść wyszukiwanie' })).toBeNull()
  })
})
