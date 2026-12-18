import { render, screen } from '@testing-library/react'

import { RatingStars } from './RatingStars'

describe('RatingStars', () => {
  it('ma opis dla czytników, a same gwiazdki są ukryte', () => {
    render(<RatingStars rating={5} />)
    expect(screen.getByRole('img', { name: 'Ocena 5 na 5' })).toBeInTheDocument()
    expect(screen.getByText('★★★★★')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('5/5')).toBeInTheDocument()
  })
})
