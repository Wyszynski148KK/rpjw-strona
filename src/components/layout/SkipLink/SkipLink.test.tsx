import { render, screen } from '@testing-library/react'

import { SkipLink } from './SkipLink'

describe('SkipLink', () => {
  it('prowadzi do głównej treści strony', () => {
    render(<SkipLink />)
    expect(screen.getByRole('link', { name: 'Przejdź do treści' })).toHaveAttribute(
      'href',
      '#tresc',
    )
  })
})
