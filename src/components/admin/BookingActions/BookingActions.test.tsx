import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { BookingActions } from './BookingActions'

const dispatch = vi.fn()
const setModified = vi.fn()
const toastSuccess = vi.fn()
const toastError = vi.fn()
const fields: Record<string, { value: unknown }> = {}

vi.mock('@payloadcms/ui', () => ({
  useDocumentInfo: () => ({ id: 12 }),
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  useForm: () => ({ setModified }),
  useFormFields: (selector: (context: [typeof fields, typeof dispatch]) => unknown) =>
    selector([fields, dispatch]),
  toast: {
    success: (message: string) => toastSuccess(message),
    error: (message: string) => toastError(message),
  },
}))

const fetchMock = vi.fn()

describe('BookingActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('fetch', fetchMock)
    fields.status = { value: 'pending' }
  })

  afterEach(() => vi.unstubAllGlobals())

  it('nic nie pokazuje przy rezerwacji, która nie czeka na zatwierdzenie', () => {
    fields.status = { value: 'confirmed' }
    const { container } = render(<BookingActions />)
    expect(container).toBeEmptyDOMElement()
  })

  it('pokazuje „Zatwierdź” i link „Odrzuć w Cal.com ↗”', () => {
    render(<BookingActions />)
    expect(screen.getByRole('button', { name: 'Zatwierdź' })).toBeInTheDocument()
    const reject = screen.getByRole('link', { name: 'Odrzuć w Cal.com ↗' })
    expect(reject).toHaveAttribute('href', 'https://app.cal.com/bookings/unconfirmed')
    expect(reject).toHaveAttribute('target', '_blank')
  })

  it('po sukcesie zmienia status na Potwierdzone', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'confirmed', doc: { status: 'confirmed' } }),
    })
    render(<BookingActions />)
    fireEvent.click(screen.getByRole('button', { name: 'Zatwierdź' }))
    await waitFor(() =>
      expect(dispatch).toHaveBeenCalledWith({ type: 'UPDATE', path: 'status', value: 'confirmed' }),
    )
    expect(fetchMock.mock.calls[0][0]).toBe('/api/bookings/12/confirm')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'POST', credentials: 'include' })
    expect(toastSuccess).toHaveBeenCalled()
  })

  it('przy błędzie API pokazuje przyjazny komunikat z linkiem do Cal.com', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({
        error: 'Nie udało się zatwierdzić rezerwacji przez Cal.com.',
        calcomUrl: 'https://app.cal.com/bookings/unconfirmed',
      }),
    })
    render(<BookingActions />)
    fireEvent.click(screen.getByRole('button', { name: 'Zatwierdź' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Nie udało się zatwierdzić rezerwacji przez Cal.com.')
    expect(screen.getByRole('link', { name: 'Otwórz rezerwacje w Cal.com ↗' })).toHaveAttribute(
      'href',
      'https://app.cal.com/bookings/unconfirmed',
    )
    expect(dispatch).not.toHaveBeenCalled()
    expect(toastError).toHaveBeenCalled()
  })
})
