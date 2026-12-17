import { fireEvent, render, screen } from '@testing-library/react'

import { Accordion } from './Accordion'

const items = [
  { question: 'Czy konsultacja może odbyć się online?', answer: 'Tak.' },
  { question: 'Co jeśli muszę zmienić termin?', answer: <p>Termin możesz zmienić.</p> },
]

describe('Accordion', () => {
  it('treść odpowiedzi jest w HTML także przed rozwinięciem', () => {
    const { container } = render(<Accordion items={items} title="Spotkanie" />)
    expect(container.querySelectorAll('details')).toHaveLength(2)
    expect(screen.getByText('Tak.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Spotkanie' })).toBeInTheDocument()
  })

  it('wariant kompaktowy dodaje klasę do listy', () => {
    const { container } = render(<Accordion items={items} size="compact" />)
    expect(container.firstElementChild?.className).toMatch(/compact/)
  })

  it('rozwija pytanie po kliknięciu w summary', () => {
    const { container } = render(<Accordion items={items} />)
    const first = container.querySelector('details')
    fireEvent.click(screen.getByText('Czy konsultacja może odbyć się online?'))
    expect(first).toHaveAttribute('open')
  })
})
