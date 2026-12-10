import { render, screen } from '@testing-library/react'

import { OfferCta } from './OfferCta'
import { blockDataFixture, internalLink } from '../../../../../tests/fixtures/blockData'

describe('OfferCta', () => {
  it('wyśrodkowane CTA z przyciskami', () => {
    render(
      <OfferCta
        block={{
          blockType: 'cta',
          variant: 'dark',
          heading: 'Porozmawiajmy o Twojej sprawie',
          text: 'Zacznij od konsultacji.',
          buttons: [
            internalLink('Umów spotkanie', 'umow-spotkanie'),
            internalLink('Zapytaj o wycenę', 'kontakt'),
          ],
        }}
        data={blockDataFixture}
        isFirst={false}
        headingId="o"
      />,
    )
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Porozmawiajmy o Twojej sprawie',
    )
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
    expect(screen.getByRole('link', { name: 'Zapytaj o wycenę' })).toHaveAttribute(
      'href',
      '/kontakt',
    )
  })
})
