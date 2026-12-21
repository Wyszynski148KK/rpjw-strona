import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { BookingsTable } from './BookingsTable'

import type { Booking } from '@/types/payload-types'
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

const booking = {
  id: 1,
  startAt: '2026-12-05T16:00:00.000Z',
  clientName: 'Jan Nowak',
  meetingType: 'online',
  location: 'https://meet.google.com/abc',
  paymentStatus: 'paid',
  status: 'confirmed',
} as Booking

describe('BookingsTable', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('pokazuje link Meet, płatność i status', () => {
    render(<BookingsTable bookings={[booking]} path="/b" />)
    expect(screen.getByRole('link', { name: 'Link Meet' })).toHaveAttribute(
      'href',
      'https://meet.google.com/abc',
    )
    expect(screen.getByText('Opłacona')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('adres inny niż https pokazuje jako tekst', () => {
    render(<BookingsTable bookings={[{ ...booking, location: 'ul. Długa 1' }]} path="/b" />)
    expect(screen.getByText('ul. Długa 1')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Link/ })).not.toBeInTheDocument()
  })

  it('spotkanie oczekujące można zatwierdzić', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ doc: { status: 'confirmed' } })),
    )
    render(<BookingsTable bookings={[{ ...booking, status: 'pending' }]} path="/b" />)
    fireEvent.click(screen.getByRole('button', { name: 'Zatwierdź spotkanie: Jan Nowak' }))
    await waitFor(() => expect(router.refresh).toHaveBeenCalled())
  })

  it('pusty widok', () => {
    render(<BookingsTable bookings={[]} path="/b" />)
    expect(screen.getByText('Brak spotkań tego rodzaju.')).toBeInTheDocument()
  })
})
