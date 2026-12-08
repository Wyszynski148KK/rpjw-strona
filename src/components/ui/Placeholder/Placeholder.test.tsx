import { render, screen } from '@testing-library/react'

import { Placeholder } from './Placeholder'

describe('Placeholder', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('w trybie deweloperskim pokazuje opis', () => {
    vi.stubEnv('NODE_ENV', 'development')
    render(<Placeholder ratio="photo">Mapa Google</Placeholder>)
    const placeholder = screen.getByText('Mapa Google')
    expect(placeholder).toHaveAttribute('aria-hidden', 'true')
    expect(placeholder.className).toContain('photo')
  })

  it('w produkcji nic nie renderuje', () => {
    vi.stubEnv('NODE_ENV', 'production')
    const { container } = render(<Placeholder>Mapa Google</Placeholder>)
    expect(container).toBeEmptyDOMElement()
  })
})
