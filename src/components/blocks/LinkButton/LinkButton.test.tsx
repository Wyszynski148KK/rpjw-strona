import { render, screen } from '@testing-library/react'

import { iconForHref, LinkButton } from './LinkButton'

describe('LinkButton', () => {
  it('renderuje link wewnętrzny', () => {
    render(
      <LinkButton link={{ href: '/umow-spotkanie', label: 'Umów spotkanie', newTab: false }} />,
    )
    const link = screen.getByRole('link', { name: 'Umów spotkanie' })
    expect(link).toHaveAttribute('href', '/umow-spotkanie')
    expect(link).not.toHaveAttribute('target')
  })

  it('link zewnętrzny w nowej karcie ma rel noopener', () => {
    render(<LinkButton link={{ href: 'https://example.com', label: 'Zewnętrzny', newTab: true }} />)
    const link = screen.getByRole('link', { name: 'Zewnętrzny' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('dobiera ikonę do rodzaju linku', () => {
    expect(iconForHref('tel:+48500600700')).toBe('phone')
    expect(iconForHref('mailto:a@b.pl')).toBe('mail')
    expect(iconForHref('/oferta')).toBeUndefined()
  })
})
