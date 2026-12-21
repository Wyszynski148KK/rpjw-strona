import { fireEvent, render, screen } from '@testing-library/react'

import { MediaDetails } from './MediaDetails'

import type { ReactNode } from 'react'

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }))
vi.mock('@payloadcms/ui', () => ({
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  toast: { success: vi.fn(), error: vi.fn() },
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

const item = {
  id: 4,
  filename: 'biuro.jpg',
  alt: '',
  thumbnailUrl: null,
  before: '5472 × 3648 px · JPG · 6,2 MB',
  after: '2560 × 1707 px · JPG · 1 MB',
  webp: null,
}

describe('MediaDetails', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('wymaga tekstu alternatywnego i zapisuje go', async () => {
    const fetchMock = vi.fn(async () => Response.json({ doc: {} }))
    vi.stubGlobal('fetch', fetchMock)
    render(<MediaDetails item={item} editHref="/e" listHref="/l" />)
    fireEvent.click(screen.getByRole('button', { name: 'Zapisz' }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Tekst alternatywny jest wymagany dla dostępności i SEO.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Tekst alternatywny (wymagany)'), {
      target: { value: 'Biuro kancelarii' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Zapisz' }))
    expect(await screen.findByText('Zapisano')).toBeInTheDocument()
  })
})
