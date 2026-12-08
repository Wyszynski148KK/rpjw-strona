import { render, screen } from '@testing-library/react'

import { ArrayCountLabel, getArrayRowCount } from './ArrayCountLabel'

const formState: Record<string, { value?: unknown; rows?: unknown[] }> = {}

vi.mock('@payloadcms/ui', () => ({
  useFormFields: (selector: (context: [typeof formState]) => unknown) => selector([formState]),
}))

describe('ArrayCountLabel', () => {
  it.each([
    [1, '1 krok'],
    [2, '2 kroki'],
    [5, '5 kroków'],
  ])('dla %i wierszy pokazuje „%s”', (count, expected) => {
    formState.steps = { value: count }
    render(
      <ArrayCountLabel
        path="steps"
        label="Jak wygląda sprawa"
        countForms={['krok', 'kroki', 'kroków']}
      />,
    )
    expect(screen.getByText('Jak wygląda sprawa')).toBeInTheDocument()
    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it('pokazuje zero dla nieznanego pola', () => {
    render(
      <ArrayCountLabel path="missing" label="FAQ" countForms={['pytanie', 'pytania', 'pytań']} />,
    )
    expect(screen.getByText('0 pytań')).toBeInTheDocument()
  })
})

describe('getArrayRowCount', () => {
  it('liczy wiersze ze stanu formularza', () => {
    expect(getArrayRowCount({ rows: [{}, {}] })).toBe(2)
    expect(getArrayRowCount({ value: 3 })).toBe(3)
    expect(getArrayRowCount({ value: ['a'] })).toBe(1)
    expect(getArrayRowCount(undefined)).toBe(0)
  })
})
