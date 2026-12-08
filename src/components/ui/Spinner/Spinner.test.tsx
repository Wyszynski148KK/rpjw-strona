import { render, screen } from '@testing-library/react'

import { Spinner } from './Spinner'

describe('Spinner', () => {
  it('bez etykiety jest dekoracyjny', () => {
    const { container } = render(<Spinner />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('z etykietą ogłasza stan', () => {
    render(<Spinner label="Ładowanie" size="lg" />)
    expect(screen.getByRole('status')).toHaveTextContent('Ładowanie')
  })
})
