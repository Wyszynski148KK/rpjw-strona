import { render, screen } from '@testing-library/react'

import { searchCountLabel } from './searchCountLabel'
import { SearchView } from './SearchView'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }))

describe('SearchView', () => {
  it('pokazuje wyniki dla wpisów i specjalizacji', () => {
    render(
      <SearchView
        query="spadek"
        results={[
          {
            id: 'specialization-1',
            type: 'Specjalizacja',
            title: 'Spadki',
            description: 'Odrzucenie spadku, zachowek.',
            href: '/specjalizacje/spadki',
          },
          {
            id: 'post-2',
            type: 'Wpis na blogu',
            title: 'Odrzucenie spadku w imieniu dzieci',
            description: 'Zajawka.',
            href: '/blog/odrzucenie-spadku',
          },
        ]}
      />,
    )
    expect(
      screen.getByRole('heading', { level: 1, name: 'Wyniki wyszukiwania' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Znaleziono 2 wyniki dla „spadek”')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Odrzucenie spadku w imieniu dzieci/ }),
    ).toHaveAttribute('href', '/blog/odrzucenie-spadku')
  })

  it('pokazuje pusty stan z linkami do specjalizacji i kontaktu', () => {
    render(<SearchView query="xyz" results={[]} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Brak wyników' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Specjalizacje' })).toHaveAttribute(
      'href',
      '/specjalizacje',
    )
    expect(screen.getByRole('link', { name: 'Zadaj pytanie' })).toHaveAttribute('href', '/kontakt')
  })

  it('opisuje liczbę wyników z polską odmianą', () => {
    expect(searchCountLabel('', 0)).toBe('Wpisz frazę, aby wyszukać.')
    expect(searchCountLabel('a', 0)).toBe('Wpisz co najmniej 2 znaki.')
    expect(searchCountLabel('ab', 1)).toBe('Znaleziono 1 wynik dla „ab”')
    expect(searchCountLabel('ab', 5)).toBe('Znaleziono 5 wyników dla „ab”')
  })
})
