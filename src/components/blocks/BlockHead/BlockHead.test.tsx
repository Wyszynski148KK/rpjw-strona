import { render, screen } from '@testing-library/react'

import { BlockHead } from './BlockHead'

describe('BlockHead', () => {
  it('renderuje eyebrow, nagłówek H2 i podtytuł', () => {
    render(
      <BlockHead eyebrow="FAQ" heading="Najczęstsze pytania" subtitle="Opis" headingId="h-faq" />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Najczęstsze pytania' })).toHaveAttribute(
      'id',
      'h-faq',
    )
    expect(screen.getByText('FAQ')).toHaveClass('eyebrow')
    expect(screen.getByText('Opis')).toBeInTheDocument()
  })

  it('nic nie renderuje bez treści', () => {
    const { container } = render(<BlockHead />)
    expect(container).toBeEmptyDOMElement()
  })
})
