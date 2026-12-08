import { fireEvent, render, screen } from '@testing-library/react'
import { useRef } from 'react'

import { useFocusTrap } from './useFocusTrap'

function Trap({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, active)
  return (
    <div ref={ref}>
      <button type="button">Pierwszy</button>
      <button type="button">Ostatni</button>
    </div>
  )
}

describe('useFocusTrap', () => {
  it('ustawia fokus na pierwszym elemencie i zapętla Tab', () => {
    render(
      <>
        <button type="button">Poza</button>
        <Trap active />
      </>,
    )
    const first = screen.getByRole('button', { name: 'Pierwszy' })
    const last = screen.getByRole('button', { name: 'Ostatni' })
    expect(first).toHaveFocus()

    last.focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(first).toHaveFocus()

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
  })

  it('przywraca fokus po wyłączeniu', () => {
    const { rerender } = render(
      <>
        <button type="button">Wyzwalacz</button>
        <Trap active={false} />
      </>,
    )
    const trigger = screen.getByRole('button', { name: 'Wyzwalacz' })
    trigger.focus()
    rerender(
      <>
        <button type="button">Wyzwalacz</button>
        <Trap active />
      </>,
    )
    expect(screen.getByRole('button', { name: 'Pierwszy' })).toHaveFocus()
    rerender(
      <>
        <button type="button">Wyzwalacz</button>
        <Trap active={false} />
      </>,
    )
    expect(trigger).toHaveFocus()
  })
})
