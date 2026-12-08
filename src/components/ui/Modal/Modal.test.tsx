import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'

import { Modal } from './Modal'

function Harness({ onClose = () => undefined }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Ustawienia cookies
      </button>
      <Modal
        open={open}
        title="Ustawienia cookies"
        onClose={() => {
          onClose()
          setOpen(false)
        }}
        footer={<button type="button">Zapisz wybór</button>}
      >
        <p>Wybierz, na które kategorie się zgadzasz.</p>
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('otwiera dialog w portalu z blokadą przewijania i fokusem', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'Ustawienia cookies' }))
    const dialog = screen.getByRole('dialog', { name: 'Ustawienia cookies' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog.parentElement?.parentElement).toBe(document.body)
    expect(document.body.style.overflow).toBe('hidden')
    expect(screen.getByRole('button', { name: 'Zapisz wybór' })).toHaveFocus()
  })

  it('zamyka się klawiszem Escape i przywraca fokus', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    const trigger = screen.getByRole('button', { name: 'Ustawienia cookies' })
    trigger.focus()
    fireEvent.click(trigger)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
  })

  it('zamyka się kliknięciem w tło i przyciskiem Zamknij', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ustawienia cookies' }))
    fireEvent.click(screen.getByRole('presentation'))
    expect(onClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Ustawienia cookies' }))
    fireEvent.click(screen.getByRole('button', { name: 'Zamknij' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
