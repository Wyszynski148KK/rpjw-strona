import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { ReviewToggleCell } from './ReviewToggleCell'

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock('@payloadcms/ui', () => ({
  toast,
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
}))

const props = { cellData: true, rowData: { id: 7, author: 'Anna K.' }, field: { name: 'visible' } }

describe('ReviewToggleCell', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('zapisuje zmianę widoczności', async () => {
    const fetchMock = vi.fn(async () => new Response('{}'))
    vi.stubGlobal('fetch', fetchMock)
    render(<ReviewToggleCell {...props} />)
    const control = screen.getByRole('switch', { name: 'Widoczna na stronie: Anna K.' })
    fireEvent.click(control)
    await waitFor(() => expect(toast.success).toHaveBeenCalled())
    expect(control).toHaveAttribute('aria-checked', 'false')
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/reviews/7?depth=0',
      expect.objectContaining({ method: 'PATCH', body: '{"visible":false}' }),
    )
  })

  it('cofa przełącznik, gdy zapis się nie uda', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 500 })),
    )
    render(<ReviewToggleCell {...props} />)
    fireEvent.click(screen.getByRole('switch'))
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
  })
})
