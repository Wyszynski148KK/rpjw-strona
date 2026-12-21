import { render, screen } from '@testing-library/react'

import { getAbsoluteUrl } from '@/lib/seo/paths'

import { ErrorView } from './ErrorView'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ErrorView', () => {
  it('pokazuje komunikat, przyciski i telefon kancelarii z ustawień', async () => {
    const fetchMock = vi.fn(async () => Response.json({ phone: '+48 500 600 700' }))
    vi.stubGlobal('fetch', fetchMock)
    render(<ErrorView />)
    expect(
      screen.getByRole('heading', { level: 1, name: /Coś poszło nie tak/ }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Odśwież' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Strona główna' })).toHaveAttribute(
      'href',
      getAbsoluteUrl('/'),
    )
    expect(await screen.findByRole('link', { name: '+48 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
    expect(fetchMock).toHaveBeenCalledWith('/next/office-phone', expect.anything())
  })

  it('ustawia własny tytuł strony', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ phone: null })),
    )
    render(<ErrorView />)
    expect(document.title).toBe('Coś poszło nie tak | Kancelaria Jerzy Wyszyński')
  })

  it('działa także wtedy, gdy nie uda się pobrać telefonu', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new Error('brak sieci'))),
    )
    render(<ErrorView />)
    await Promise.resolve()
    expect(screen.getByRole('button', { name: 'Odśwież' })).toBeInTheDocument()
    expect(screen.queryByText(/Zadzwoń/)).not.toBeInTheDocument()
  })
})
