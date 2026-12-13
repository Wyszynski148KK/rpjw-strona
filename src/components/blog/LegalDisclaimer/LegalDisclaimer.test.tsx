import { render, screen } from '@testing-library/react'

import { LegalDisclaimer } from './LegalDisclaimer'

describe('LegalDisclaimer', () => {
  it('pokazuje zastrzeżenie o informacyjnym charakterze artykułu', () => {
    render(<LegalDisclaimer />)
    expect(screen.getByRole('note')).toHaveTextContent(
      'Artykuł ma charakter informacyjny i nie stanowi porady prawnej.',
    )
  })
})
