import { fireEvent, render, screen } from '@testing-library/react'

import { Toggle } from './Toggle'

describe('Toggle', () => {
  it('jest przełącznikiem z aria-checked', () => {
    const onChange = vi.fn()
    render(<Toggle checked={false} onChange={onChange} label="Analityczne" />)
    const toggle = screen.getByRole('switch', { name: 'Analityczne' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(toggle)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('z widoczną etykietą i opisem', () => {
    render(
      <Toggle
        checked
        onChange={() => undefined}
        label="Niezbędne"
        description="Zawsze aktywne."
        showLabel
        disabled
      />,
    )
    const toggle = screen.getByRole('switch', { name: 'Niezbędne' })
    expect(toggle).toBeDisabled()
    expect(toggle).toHaveAccessibleDescription('Zawsze aktywne.')
  })
})
