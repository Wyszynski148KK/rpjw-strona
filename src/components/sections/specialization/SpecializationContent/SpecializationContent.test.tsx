import { render, screen } from '@testing-library/react'

import { SpecializationContent } from './SpecializationContent'

const specialization = {
  intro: 'Wstęp.',
  help: [{ text: 'Sprzeciw od nakazu zapłaty' }],
  steps: [{ title: 'Analiza', description: 'Sprawdzam dokumenty.' }],
  documents: [{ text: 'Umowa kredytu' }],
  faq: [{ question: 'Ile to trwa?', answer: 'Zwykle kilka miesięcy.\nZależy od sądu.' }],
}

describe('SpecializationContent', () => {
  it('sekcje szablonu jako H2 w kolejności z projektu', () => {
    render(<SpecializationContent specialization={specialization} />)
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual([
      'W czym pomagam',
      'Jak wygląda sprawa',
      'Jakie dokumenty przygotować',
      'Najczęstsze pytania',
    ])
    expect(screen.getByText('01')).toBeInTheDocument()
    expect(screen.getByText('Zależy od sądu.')).toBeInTheDocument()
  })

  it('pomija puste sekcje', () => {
    render(
      <SpecializationContent
        specialization={{ intro: null, help: [], steps: [], documents: [], faq: [] }}
      />,
    )
    expect(screen.queryAllByRole('heading')).toHaveLength(0)
  })
})
