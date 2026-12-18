import { render, screen } from '@testing-library/react'

import { RelatedLinks } from './RelatedLinks'

describe('RelatedLinks', () => {
  it('pokazuje listę linków z opisowymi nazwami', () => {
    render(
      <RelatedLinks
        heading="Powiązane specjalizacje"
        links={[{ label: 'Spadki', href: '/specjalizacje/spadki' }]}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'Powiązane specjalizacje' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Spadki' })).toHaveAttribute(
      'href',
      '/specjalizacje/spadki',
    )
  })

  it('bez linków nic nie renderuje', () => {
    const { container } = render(<RelatedLinks heading="Powiązane" links={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
