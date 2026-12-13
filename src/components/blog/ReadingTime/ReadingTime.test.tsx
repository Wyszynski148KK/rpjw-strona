import { render, screen } from '@testing-library/react'

import { paragraphs } from '@/payload/seed/lexical'

import { formatReadingTime, ReadingTime, resolveReadingMinutes } from './ReadingTime'

describe('ReadingTime', () => {
  it('pokazuje zapisany czas czytania', () => {
    render(<ReadingTime minutes={7} />)
    expect(screen.getByText('7 min czytania')).toBeInTheDocument()
  })

  it('liczy czas z treści, gdy brak zapisanej wartości', () => {
    const content = paragraphs(Array.from({ length: 401 }, () => 'słowo').join(' '))
    expect(resolveReadingMinutes({ minutes: null, content })).toBe(3)
    render(<ReadingTime content={content} />)
    expect(screen.getByText('3 min czytania')).toBeInTheDocument()
  })

  it('krótki tekst to co najmniej 1 minuta', () => {
    expect(resolveReadingMinutes({ content: paragraphs('Krótki akapit.') })).toBe(1)
  })

  it('nic nie renderuje bez treści i bez czasu', () => {
    const { container } = render(<ReadingTime minutes={0} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('formatuje etykietę', () => {
    expect(formatReadingTime(12)).toBe('12 min czytania')
  })
})
