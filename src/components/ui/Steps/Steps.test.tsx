import { render, screen } from '@testing-library/react'

import { formatStepNumber, Steps } from './Steps'

describe('Steps', () => {
  it('numeruje kroki z zerem wiodącym', () => {
    expect(formatStepNumber(0)).toBe('01')
    expect(formatStepNumber(9)).toBe('10')
  })

  it('renderuje listę numerowaną z nagłówkami', () => {
    render(
      <Steps
        items={[
          { title: 'Rezerwacja terminu', description: 'Opis pierwszy' },
          { title: 'Analizuję Twoją sytuację', description: 'Opis drugi' },
        ]}
      />,
    )
    expect(screen.getByRole('list').tagName).toBe('OL')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2)
    expect(screen.getByText('02')).toHaveAttribute('aria-hidden', 'true')
  })
})
