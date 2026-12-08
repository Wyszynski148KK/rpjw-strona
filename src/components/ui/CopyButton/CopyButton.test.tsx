import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { CopyButton } from './CopyButton'

describe('CopyButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    Object.defineProperty(window, 'isSecureContext', { value: false, configurable: true })
  })

  it('kopiuje przez Clipboard API i pokazuje komunikat', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true })

    render(<CopyButton value="j.wyszynski@rpjw.pl" label="Kopiuj adres e-mail" successMessage="Skopiowano adres e-mail" />)
    fireEvent.click(screen.getByRole('button', { name: 'Kopiuj adres e-mail' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Skopiowano adres e-mail'))
    expect(writeText).toHaveBeenCalledWith('j.wyszynski@rpjw.pl')
  })

  it('używa zapasowego kopiowania, gdy brak Clipboard API', async () => {
    const execCommand = vi.fn().mockReturnValue(true)
    document.execCommand = execCommand
    vi.stubGlobal('navigator', {})

    render(<CopyButton value="https://rpjw.pl/blog" label="Kopiuj link">Kopiuj link</CopyButton>)
    fireEvent.click(screen.getByRole('button', { name: 'Kopiuj link' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Skopiowano ✓'))
    expect(execCommand).toHaveBeenCalledWith('copy')
  })

  it('zgłasza błąd, gdy kopiowanie się nie uda', async () => {
    document.execCommand = vi.fn().mockReturnValue(false)
    vi.stubGlobal('navigator', {})

    render(<CopyButton value="x" label="Kopiuj" errorMessage="Błąd kopiowania" />)
    fireEvent.click(screen.getByRole('button', { name: 'Kopiuj' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Błąd kopiowania'))
  })
})
