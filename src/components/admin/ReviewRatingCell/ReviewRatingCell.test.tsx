import { render, screen } from '@testing-library/react'

import { ReviewRatingCell } from './ReviewRatingCell'

describe('ReviewRatingCell', () => {
  it('pokazuje gwiazdki z opisem', () => {
    render(<ReviewRatingCell cellData={4} />)
    expect(screen.getByRole('img', { name: 'Ocena 4 na 5' })).toHaveTextContent('★★★★★4/5')
  })
})
