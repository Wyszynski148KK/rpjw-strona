import { fireEvent, render, screen } from '@testing-library/react'

import { StarRatingField } from './StarRatingField'

import type { NumberFieldClientProps } from 'payload'

const setValue = vi.fn()

vi.mock('@payloadcms/ui', () => ({
  useField: () => ({ value: 3, setValue, showError: false }),
  FieldLabel: ({ label }: { label: string }) => <span>{label}</span>,
  FieldError: () => null,
}))

const props = {
  path: 'rating',
  field: { name: 'rating', label: 'Ocena', type: 'number', required: true },
} as unknown as NumberFieldClientProps

describe('StarRatingField', () => {
  beforeEach(() => vi.clearAllMocks())

  it('zaznacza bieżącą ocenę i pozwala wybrać inną', () => {
    render(<StarRatingField {...props} />)
    expect(screen.getByRole('radiogroup', { name: 'Ocena' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '3 na 5' })).toBeChecked()
    expect(screen.getByText('3/5')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: '5 na 5' }))
    expect(setValue).toHaveBeenCalledWith(5)
  })

  it('zmienia ocenę strzałkami i przenosi fokus', () => {
    render(<StarRatingField {...props} />)
    fireEvent.keyDown(screen.getByRole('radio', { name: '3 na 5' }), { key: 'ArrowRight' })
    expect(setValue).toHaveBeenCalledWith(4)
    expect(screen.getByRole('radio', { name: '4 na 5' })).toHaveFocus()
  })
})
