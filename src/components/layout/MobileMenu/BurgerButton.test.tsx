import { fireEvent, render, screen } from '@testing-library/react'

import { BurgerButton } from './BurgerButton'

describe('BurgerButton', () => {
  it('w stanie zamkniętym ma etykietę „Otwórz menu” i aria-expanded=false', () => {
    render(<BurgerButton controls="menu-mobilne" onClick={() => undefined} />)
    const button = screen.getByRole('button', { name: 'Otwórz menu' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('aria-controls', 'menu-mobilne')
    expect(button).toHaveTextContent('Menu')
  })

  it('po otwarciu ma etykietę „Zamknij menu” i aria-expanded=true', () => {
    render(<BurgerButton controls="menu-mobilne" expanded onClick={() => undefined} />)
    expect(screen.getByRole('button', { name: 'Zamknij menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('wariant zamykający nie ma aria-expanded i wywołuje akcję', () => {
    const onClick = vi.fn()
    render(<BurgerButton variant="close" controls="menu-mobilne" onClick={onClick} />)
    const button = screen.getByRole('button', { name: 'Zamknij menu' })
    expect(button).not.toHaveAttribute('aria-expanded')
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('linie są ukryte przed czytnikami ekranu', () => {
    const { container } = render(<BurgerButton controls="menu-mobilne" onClick={() => undefined} />)
    expect(container.querySelector('[aria-hidden="true"]')?.children).toHaveLength(3)
  })
})
