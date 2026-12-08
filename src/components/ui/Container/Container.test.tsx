import { render, screen } from '@testing-library/react'

import { Container } from './Container'

describe('Container', () => {
  it('renderuje div z klasą kontenera', () => {
    render(<Container data-testid="wrap">Treść</Container>)
    expect(screen.getByTestId('wrap').tagName).toBe('DIV')
    expect(screen.getByTestId('wrap').className).toContain('container')
  })

  it('pozwala zmienić znacznik', () => {
    render(<Container as="nav" aria-label="Okruszki">Treść</Container>)
    expect(screen.getByRole('navigation', { name: 'Okruszki' })).toBeInTheDocument()
  })
})
