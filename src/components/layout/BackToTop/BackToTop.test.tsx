import { render, screen } from '@testing-library/react'

import { BackToTop } from './BackToTop'

describe('BackToTop', () => {
  it('jest linkiem do początku strony z etykietą', () => {
    render(<BackToTop />)
    expect(screen.getByRole('link', { name: 'Przewiń do góry' })).toHaveAttribute('href', '#top')
  })
})
