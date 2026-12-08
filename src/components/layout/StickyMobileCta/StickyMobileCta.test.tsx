import { render, screen } from '@testing-library/react'

import { StickyMobileCta } from './StickyMobileCta'

describe('StickyMobileCta', () => {
  it('pokazuje przycisk dzwonienia z href tel: i przycisk spotkania', () => {
    render(
      <StickyMobileCta
        phone="+48 500 600 700"
        cta={{ href: '/umow-spotkanie', label: 'Umów spotkanie', newTab: false }}
      />,
    )
    expect(screen.getByRole('link', { name: 'Zadzwoń' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
  })

  it('nie renderuje się bez telefonu i przycisku', () => {
    const { container } = render(<StickyMobileCta phone="" cta={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})
