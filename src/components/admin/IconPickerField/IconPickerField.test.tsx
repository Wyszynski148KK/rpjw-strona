import { fireEvent, render, screen } from '@testing-library/react'

import { getIconOptions, IconPickerField } from './IconPickerField'

import type { SelectFieldClientProps } from 'payload'

const setValue = vi.fn()
const state = { value: 'umowy' as string | null }

vi.mock('@payloadcms/ui', () => ({
  useField: () => ({ value: state.value, setValue, showError: false }),
  FieldLabel: ({ label }: { label: string }) => <span>{label}</span>,
  FieldError: () => null,
  FieldDescription: ({ description }: { description: string }) => <p>{description}</p>,
}))

const props = {
  path: 'icon',
  field: {
    name: 'icon',
    label: 'Ikona',
    type: 'select',
    required: true,
    options: [
      { label: 'umowy', value: 'umowy' },
      { label: 'spadki', value: 'spadki' },
      { label: 'brak', value: 'nieistniejaca' },
    ],
    admin: { description: 'Kliknij ikonę' },
  },
} as unknown as SelectFieldClientProps

describe('IconPickerField', () => {
  beforeEach(() => vi.clearAllMocks())

  it('pokazuje siatkę ikon i zaznacza wybraną', () => {
    render(<IconPickerField {...props} />)
    expect(screen.getByRole('button', { name: 'Ikona umowy' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Ikona spadki' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.queryByRole('button', { name: 'Ikona nieistniejaca' })).not.toBeInTheDocument()
  })

  it('wybiera ikonę po kliknięciu', () => {
    render(<IconPickerField {...props} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ikona spadki' }))
    expect(setValue).toHaveBeenCalledWith('spadki')
  })
})

describe('getIconOptions', () => {
  it('pomija wartości spoza rejestru ikon', () => {
    expect(getIconOptions(['umowy', { label: 'x', value: 'x' }])).toEqual(['umowy'])
  })
})
