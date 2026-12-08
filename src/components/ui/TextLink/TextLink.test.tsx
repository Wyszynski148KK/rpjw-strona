import { render, screen } from '@testing-library/react'

import { TextLink } from './TextLink'

describe('TextLink', () => {
  it('renderuje link z animowanym podkreśleniem', () => {
    render(<TextLink href="/oferta">Oferta</TextLink>)
    const link = screen.getByRole('link', { name: 'Oferta' })
    expect(link).toHaveAttribute('href', '/oferta')
    expect(link.className).toContain('animated')
  })

  it('wariant inline i ikona dekoracyjna', () => {
    render(
      <TextLink href="https://example.com" variant="inline" icon="arrow-right">
        Źródło
      </TextLink>,
    )
    const link = screen.getByRole('link', { name: 'Źródło' })
    expect(link.className).toContain('inline')
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
