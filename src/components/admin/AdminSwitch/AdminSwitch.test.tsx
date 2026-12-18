import { fireEvent, render, screen } from '@testing-library/react'

import { AdminSwitch } from './AdminSwitch'

describe('AdminSwitch', () => {
  it('jest przełącznikiem z nazwą i stanem', () => {
    const onClick = vi.fn()
    render(<AdminSwitch checked aria-label="Kontakt" onClick={onClick} />)
    const control = screen.getByRole('switch', { name: 'Kontakt' })
    expect(control).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(control)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
