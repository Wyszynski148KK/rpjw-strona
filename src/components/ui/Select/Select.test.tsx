import { fireEvent, render, screen } from '@testing-library/react'

import { Field } from '@/components/ui/Field'

import { Select } from './Select'

describe('Select', () => {
  it('renderuje opcje z pozycją zastępczą', () => {
    const onChange = vi.fn()
    render(
      <Field label="Temat sprawy" required>
        <Select
          placeholder="Wybierz z listy…"
          options={[
            { value: 'umowy', label: 'Umowy' },
            { value: 'inna', label: 'Inna sprawa' },
          ]}
          defaultValue=""
          onChange={onChange}
        />
      </Field>,
    )
    const select = screen.getByRole('combobox', { name: /Temat sprawy/ })
    expect(screen.getAllByRole('option')).toHaveLength(3)
    fireEvent.change(select, { target: { value: 'umowy' } })
    expect(onChange).toHaveBeenCalled()
    expect(select).toBeRequired()
  })
})
