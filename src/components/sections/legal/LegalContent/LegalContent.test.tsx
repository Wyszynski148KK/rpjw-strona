import { render, screen } from '@testing-library/react'

import { LegalContent } from './LegalContent'
import { blockDataFixture } from '../../../../../tests/fixtures/blockData'

describe('LegalContent', () => {
  it('paragrafy z kotwicami, spis treści i tokeny z ustawień', () => {
    render(
      <LegalContent
        site={blockDataFixture.site}
        legal={{ sections: [{ heading: 'Płatności', points: [{ text: 'Cena: {cena-brutto}.' }] }] }}
      />,
    )
    expect(screen.getByRole('heading', { level: 2, name: '§ 1. Płatności' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '1. Płatności' })).toHaveAttribute(
      'href',
      '#paragraf-1',
    )
    expect(screen.getByText('Cena: 369 zł brutto.')).toBeInTheDocument()
  })
})
