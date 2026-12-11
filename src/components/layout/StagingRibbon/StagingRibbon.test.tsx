import { render, screen } from '@testing-library/react'

import { StagingRibbon } from './StagingRibbon'

describe('StagingRibbon', () => {
  it('informuje, że to wersja testowa', () => {
    render(<StagingRibbon />)
    expect(screen.getByRole('note')).toHaveTextContent('Wersja testowa')
  })
})
