import { render, screen } from '@testing-library/react'

import { getSelectionCount, SelectionCountLabel } from './SelectionCountLabel'

const formState: Record<string, { value?: unknown }> = {}

vi.mock('@payloadcms/ui', () => ({
  useFormFields: (selector: (context: [typeof formState]) => unknown) => selector([formState]),
}))

describe('SelectionCountLabel', () => {
  it('pokazuje liczbę wybranych elementów i limit', () => {
    formState.related = { value: [1, 2] }
    render(<SelectionCountLabel path="related" label="Powiązane specjalizacje" max={3} />)
    expect(screen.getByText('Powiązane specjalizacje')).toBeInTheDocument()
    expect(screen.getByText('(wybrano 2 z 3)')).toBeInTheDocument()
  })
})

describe('getSelectionCount', () => {
  it('liczy wartości pojedyncze i wielokrotne', () => {
    expect(getSelectionCount([1, 2, 3])).toBe(3)
    expect(getSelectionCount(5)).toBe(1)
    expect(getSelectionCount(null)).toBe(0)
  })
})
