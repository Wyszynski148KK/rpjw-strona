import { act, fireEvent, render, screen } from '@testing-library/react'

import { ShareButtons } from './ShareButtons'

const url = 'https://rpjw.pl/blog/sankcja-kredytu-darmowego'
const encodedUrl = 'https%3A%2F%2Frpjw.pl%2Fblog%2Fsankcja-kredytu-darmowego'

describe('ShareButtons', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('Facebook i LinkedIn to linki w nowej karcie bez skryptów zewnętrznych', () => {
    render(<ShareButtons url={url} title="Sankcja kredytu darmowego" />)
    const facebook = screen.getByRole('link', { name: 'Facebook – udostępnij wpis' })
    expect(facebook).toHaveAttribute(
      'href',
      `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    )
    expect(facebook).toHaveAttribute('target', '_blank')
    expect(facebook).toHaveAttribute('rel', 'noopener noreferrer')
    expect(facebook).toHaveTextContent('Facebook')
    const linkedin = screen.getByRole('link', { name: 'LinkedIn – udostępnij wpis' })
    expect(linkedin).toHaveAttribute(
      'href',
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    )
    expect(linkedin).toHaveAttribute('target', '_blank')
  })

  it('e-mail ma temat z tytułem i treść z tytułem oraz adresem', () => {
    render(<ShareButtons url={url} title="Sankcja & kredyt?" />)
    expect(screen.getByRole('link', { name: 'E-mail – wyślij link do wpisu' })).toHaveAttribute(
      'href',
      `mailto:?subject=${encodeURIComponent('Sankcja & kredyt?')}&body=${encodeURIComponent(`Sankcja & kredyt?\n${url}`)}`,
    )
  })

  it('kopiuje link do schowka i ogłasza „Skopiowano link”', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    vi.stubGlobal('isSecureContext', true)
    render(<ShareButtons url={url} title="Wpis" />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Kopiuj link do wpisu' }))
    })
    expect(writeText).toHaveBeenCalledWith(url)
    expect(screen.getByRole('status')).toHaveTextContent('Skopiowano link')
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite')
  })

  it('gdy schowek jest niedostępny, pokazuje link do ręcznego skopiowania', async () => {
    vi.stubGlobal('navigator', { ...navigator, clipboard: undefined })
    document.execCommand = vi.fn(() => false)
    const prompt = vi.fn(() => null)
    vi.stubGlobal('prompt', prompt)
    render(<ShareButtons url={url} title="Wpis" />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Kopiuj link do wpisu' }))
    })
    expect(prompt).toHaveBeenCalledWith('Skopiuj link do wpisu:', url)
  })

  it('bez Web Share API nie pokazuje przycisku „Udostępnij…”', () => {
    render(<ShareButtons url={url} title="Wpis" />)
    expect(screen.queryByRole('button', { name: /Udostępnij…/ })).not.toBeInTheDocument()
  })

  it('z Web Share API pokazuje przycisk „Udostępnij…” i otwiera okno systemowe', async () => {
    const share = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { ...navigator, share })
    render(<ShareButtons url={url} title="Wpis" />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Udostępnij…/ }))
    })
    expect(share).toHaveBeenCalledWith({ title: 'Wpis', url })
  })
})
