import { render, screen } from '@testing-library/react'

import { Heading } from './Heading'

describe('Heading', () => {
  it('renderuje poziom z domyślnym rozmiarem', () => {
    render(<Heading level={1}>Oferta</Heading>)
    const heading = screen.getByRole('heading', { level: 1, name: 'Oferta' })
    expect(heading).toHaveClass('h1')
  })

  it('pozwala oddzielić poziom od rozmiaru', () => {
    render(
      <Heading level={2} size="h3">
        Najczęstsze pytania
      </Heading>,
    )
    const heading = screen.getByRole('heading', { level: 2 })
    expect(heading).toHaveClass('h3')
    expect(heading).not.toHaveClass('h2')
  })
})
