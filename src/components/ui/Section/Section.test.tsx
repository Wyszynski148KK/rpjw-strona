import { render, screen } from '@testing-library/react'

import { Section, SectionHead } from './Section'

describe('Section', () => {
  it('domyślnie jest jasną sekcją z kontenerem', () => {
    render(
      <Section aria-label="Sekcja">
        <p>Treść</p>
      </Section>,
    )
    const section = screen.getByRole('region', { name: 'Sekcja' })
    expect(section).toHaveAttribute('data-tone', 'light')
    expect(section.className).toContain('white')
    expect(section.firstElementChild?.className).toContain('container')
  })

  it.each([
    ['ink', 'dark'],
    ['navy', 'dark'],
    ['paper', 'light'],
  ] as const)('wariant %s ustawia ton %s', (tone, expected) => {
    render(
      <Section tone={tone} aria-label={tone}>
        x
      </Section>,
    )
    expect(screen.getByRole('region', { name: tone })).toHaveAttribute('data-tone', expected)
  })

  it('SectionHead pokazuje opis', () => {
    render(<SectionHead description="Opis sekcji">Nagłówek</SectionHead>)
    expect(screen.getByText('Opis sekcji').tagName).toBe('P')
  })
})
