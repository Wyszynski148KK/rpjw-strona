import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { InquiryDetails } from './InquiryDetails'

import type { Inquiry } from '@/types/payload-types'
import type { ReactNode } from 'react'

const router = { refresh: vi.fn() }

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@payloadcms/ui', () => ({
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  toast: { success: vi.fn(), error: vi.fn() },
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

const inquiry = {
  id: 5,
  name: 'Anna Kowalska',
  email: 'anna@example.com',
  phone: '600100200',
  topic: 'Spadki',
  message: 'Treść',
  status: 'new',
  createdAt: '2026-12-01T10:00:00.000Z',
} as Inquiry

const fetchMock = vi.fn(async (_url: string, init: RequestInit) =>
  Response.json({ doc: { status: JSON.parse(init.body as string).status } }),
)

const renderDetails = (overrides: Partial<Inquiry> = {}) =>
  render(
    <InquiryDetails inquiry={{ ...inquiry, ...overrides }} closeHref="/lista" recordHref="/r" />,
  )

describe('InquiryDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('otwarcie nowego zapytania oznacza je jako przeczytane', async () => {
    renderDetails()
    expect(await screen.findByText('Przeczytane')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(router.refresh).toHaveBeenCalled()
  })

  it('odpowiedź mailem ustawia status Odpowiedziane', async () => {
    renderDetails({ status: 'read' })
    const reply = screen.getByRole('link', { name: 'Odpowiedz mailem' })
    expect(reply).toHaveAttribute('href', 'mailto:anna@example.com?subject=Re%3A%20Spadki')
    fireEvent.click(reply)
    await waitFor(() => expect(screen.getByText('Odpowiedziane')).toBeInTheDocument())
  })

  it('bez telefonu nie ma przycisku Zadzwoń, a odpowiedziane nie da się oznaczyć ponownie', () => {
    renderDetails({ status: 'answered', phone: null })
    expect(screen.queryByRole('link', { name: 'Zadzwoń' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Oznacz jako odpowiedziane' })).toBeDisabled()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
