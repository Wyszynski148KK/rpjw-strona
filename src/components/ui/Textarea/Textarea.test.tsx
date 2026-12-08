import { render, screen } from '@testing-library/react'

import { Field } from '@/components/ui/Field'

import { Textarea } from './Textarea'

describe('Textarea', () => {
  it('jest polem wieloliniowym powiązanym z etykietą', () => {
    render(
      <Field label="Wiadomość" error="Wiadomość powinna mieć co najmniej 20 znaków.">
        <Textarea placeholder="Opisz krótko sytuację i czego potrzebujesz." />
      </Field>,
    )
    const textarea = screen.getByRole('textbox', { name: 'Wiadomość' })
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea.className).toContain('textarea')
  })
})
