import { fireEvent, render, screen } from '@testing-library/react'

import { AiAvailabilityContextProvider } from '@/components/admin/ai/AiAvailabilityContext'

import { sentBody, stubAiResponse, stubDialog } from '../adminAi.test-helpers'
import { AiTextareaActions } from './AiTextareaActions'

const form = vi.hoisted(() => ({
  dispatchFields: vi.fn(),
  setModified: vi.fn(),
  getField: vi.fn(() => ({ value: false })),
}))

vi.mock('@payloadcms/ui', () => ({
  useForm: () => form,
  useField: () => ({ value: 'Długi opis specjalizacji.' }),
}))

const renderActions = (enabled = true) =>
  render(
    <AiAvailabilityContextProvider enabled={enabled}>
      <AiTextareaActions path="lead" />
    </AiAvailabilityContextProvider>,
  )

describe('AiTextareaActions', () => {
  beforeEach(stubDialog)

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('nie renderuje się, gdy AI jest wyłączone', () => {
    renderActions(false)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('pokazuje porównanie i po akceptacji wstawia tekst do pola', async () => {
    const fetchMock = stubAiResponse({ text: 'Krótki opis.', warnings: ['Sprawdź zwrot.'] })
    renderActions()
    fireEvent.click(screen.getByRole('button', { name: /AI/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Skróć' }))
    expect(await screen.findByText('Krótki opis.')).toBeInTheDocument()
    expect(screen.getByText('Długi opis specjalizacji.')).toBeInTheDocument()
    expect(screen.getByText('Sprawdź zwrot.')).toBeInTheDocument()
    expect(fetchMock.mock.calls[0][0]).toBe('/api/ai/page-text')
    expect(sentBody(fetchMock)).toEqual({ mode: 'shorten', text: 'Długi opis specjalizacji.' })

    fireEvent.click(screen.getByRole('button', { name: 'Zastosuj' }))
    expect(form.dispatchFields).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'lead', value: 'Krótki opis.' }),
    )
    expect(form.dispatchFields).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'aiGenerated', value: true }),
    )
    expect(form.dispatchFields).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'aiVerified', value: false }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('odrzucenie zamyka okno bez zmian, a błąd serwera jest widoczny', async () => {
    stubAiResponse({ error: 'Limit zapytań.' }, 429)
    renderActions()
    fireEvent.click(screen.getByRole('button', { name: /AI/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Popraw błędy' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Limit zapytań.')

    stubAiResponse({ text: 'Nowy tekst.', warnings: [] })
    fireEvent.click(screen.getByRole('button', { name: 'Popraw błędy' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Odrzuć' }))
    expect(form.dispatchFields).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
