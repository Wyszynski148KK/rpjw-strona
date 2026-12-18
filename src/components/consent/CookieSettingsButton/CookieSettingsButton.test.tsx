import { fireEvent, render, screen } from '@testing-library/react'

import { ConsentProvider } from '@/components/consent/ConsentProvider'
import { CookieSettingsModal } from '@/components/consent/CookieSettingsModal'

import { CookieSettingsButton } from './CookieSettingsButton'

describe('CookieSettingsButton', () => {
  it('otwiera okno ustawień, a po zamknięciu odzyskuje fokus', () => {
    render(
      <ConsentProvider>
        <CookieSettingsButton />
        <CookieSettingsModal />
      </ConsentProvider>,
    )
    const button = screen.getByRole('button', { name: 'Ustawienia cookies' })
    button.focus()
    fireEvent.click(button)
    expect(screen.getByRole('dialog', { name: 'Ustawienia cookies' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Zamknij' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })
})
