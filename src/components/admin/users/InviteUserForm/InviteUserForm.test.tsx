import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { InviteUserForm } from './InviteUserForm'

const router = { refresh: vi.fn() }
const fetchMock = vi.fn()

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@payloadcms/ui', () => ({
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  toast: { success: vi.fn(), error: vi.fn() },
}))

const invite = () => {
  render(<InviteUserForm />)
  fireEvent.click(screen.getByRole('button', { name: '+ Zaproś użytkownika' }))
  fireEvent.change(screen.getByLabelText('Imię i nazwisko'), { target: { value: 'Anna Nowak' } })
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'anna@example.com' } })
  fireEvent.click(screen.getByRole('button', { name: 'Wyślij zaproszenie' }))
}

describe('InviteUserForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('wysyła zaproszenie i zamyka formularz', async () => {
    fetchMock.mockResolvedValue(Response.json({ status: 'invited' }, { status: 201 }))
    invite()
    await waitFor(() => expect(router.refresh).toHaveBeenCalled())
    expect(fetchMock.mock.calls[0][0]).toBe('/api/users/invite')
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      name: 'Anna Nowak',
      email: 'anna@example.com',
      role: 'admin',
    })
    expect(screen.getByRole('button', { name: '+ Zaproś użytkownika' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('pokazuje powód odmowy', async () => {
    const error = 'Użytkownik z tym adresem e-mail już istnieje.'
    fetchMock.mockResolvedValue(Response.json({ error }, { status: 409 }))
    invite()
    expect(await screen.findByRole('alert')).toHaveTextContent(error)
  })
})
