import { render, screen } from '@testing-library/react'

import { Tile } from './Tile'

describe('Tile', () => {
  it('jest linkiem z nagłówkiem, opisem i ikoną', () => {
    render(
      <Tile
        href="/specjalizacje/spory-z-bankami"
        title="Spory z bankami"
        description="Reprezentuję Cię w sporach z bankami."
        icon="spory-z-bankami"
        tag="Banki"
      />,
    )
    const link = screen.getByRole('link', { name: /Spory z bankami/ })
    expect(link).toHaveAttribute('href', '/specjalizacje/spory-z-bankami')
    expect(link).toHaveAttribute('data-tone', 'light')
    expect(screen.getByRole('heading', { level: 3, name: 'Spory z bankami' })).toBeInTheDocument()
    expect(screen.getByText('Banki')).toBeInTheDocument()
    expect(screen.getByText('Dowiedz się więcej →')).toBeInTheDocument()
  })

  it('pozwala zmienić poziom nagłówka', () => {
    render(<Tile href="/oferta" title="Oferta" headingLevel={2} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Oferta' })).toHaveClass('h3')
  })
})
