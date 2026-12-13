import { render, screen } from '@testing-library/react'

import { AuthorBox, authorBio } from './AuthorBox'

describe('AuthorBox', () => {
  it('przedstawia autora i linkuje do strony O mnie', () => {
    render(<AuthorBox name="Jerzy Wyszyński" />)
    expect(screen.getByRole('complementary', { name: 'O autorze' })).toBeInTheDocument()
    expect(screen.getByText('Jerzy Wyszyński')).toBeInTheDocument()
    expect(screen.getByText(authorBio)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Więcej o mnie' })).toHaveAttribute('href', '/o-mnie')
  })
})
