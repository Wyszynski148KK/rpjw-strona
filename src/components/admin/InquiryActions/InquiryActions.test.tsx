import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { InquiryActions } from './InquiryActions'

const dispatch = vi.fn()
const setModified = vi.fn()
const toastSuccess = vi.fn()
const fields: Record<string, { value: unknown }> = {}

vi.mock('@payloadcms/ui', () => ({
  useDocumentInfo: () => ({ id: 7 }),
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  useForm: () => ({ setModified }),
  useFormFields: (selector: (context: [typeof fields, typeof dispatch]) => unknown) =>
    selector([fields, dispatch]),
  toast: { success: (message: string) => toastSuccess(message), error: vi.fn() },
}))

const fetchMock = vi.fn()

describe('InquiryActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    fetchMock.mockImplementation(async (_url: string, init: { body: string }) => ({
      ok: true,
      json: async () => ({ doc: { status: JSON.parse(init.body).status, answeredAt: null } }),
    }))
    vi.stubGlobal('fetch', fetchMock)
    Object.assign(fields, {
      status: { value: 'read' },
      email: { value: 'klient@example.com' },
      phone: { value: '600100200' },
      topic: { value: 'Umowy' },
    })
  })

  afterEach(() => vi.unstubAllGlobals())

  it('oznacza nowe zapytanie jako przeczytane po otwarciu', async () => {
    fields.status = { value: 'new' }
    render(<InquiryActions />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(fetchMock.mock.calls[0][0]).toBe('/api/inquiries/7?depth=0')
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ status: 'read' })
    expect(dispatch).toHaveBeenCalledWith({ type: 'UPDATE', path: 'status', value: 'read' })
  })

  it('pokazuje linki do odpowiedzi mailem i telefonu', () => {
    render(<InquiryActions />)
    expect(screen.getByRole('link', { name: 'Odpowiedz mailem' })).toHaveAttribute(
      'href',
      'mailto:klient@example.com?subject=Re%3A%20Umowy',
    )
    expect(screen.getByRole('link', { name: 'Zadzwoń' })).toHaveAttribute(
      'href',
      'tel:+48600100200',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('oznacza zapytanie jako odpowiedziane', async () => {
    render(<InquiryActions />)
    fireEvent.click(screen.getByRole('button', { name: 'Oznacz jako odpowiedziane' }))
    await waitFor(() => expect(toastSuccess).toHaveBeenCalled())
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ status: 'answered' })
  })
})
