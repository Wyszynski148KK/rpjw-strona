import { fireEvent, render, screen } from '@testing-library/react'

import { AiAvailabilityContextProvider } from '@/components/admin/ai/AiAvailabilityContext'

import { sentBody, stubAiResponse } from '../adminAi.test-helpers'
import { AiBlogAssistant } from './AiBlogAssistant'
import { closedEditorMessage } from './DraftPanel'

const form = vi.hoisted(() => ({
  dispatchFields: vi.fn(),
  setModified: vi.fn(),
  getField: vi.fn(() => ({ value: false })),
  getData: () => ({ title: 'Roboczy tytuł', content: null }),
}))

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock('@payloadcms/ui', () => ({ useForm: () => form, toast }))

const renderAssistant = (enabled = true) =>
  render(
    <AiAvailabilityContextProvider enabled={enabled}>
      <AiBlogAssistant />
    </AiAvailabilityContextProvider>,
  )

describe('AiBlogAssistant', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('nie renderuje się, gdy AI jest wyłączone', () => {
    const { container } = renderAssistant(false)
    expect(container).toBeEmptyDOMElement()
  })

  it('zawsze pokazuje informację o weryfikacji i przełącza zakładki strzałkami', () => {
    renderAssistant()
    expect(
      screen.getByText('Tekst wygenerowany przez AI wymaga weryfikacji przed publikacją.'),
    ).toBeVisible()
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Szkic' }), { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Tytuły' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Tytuły' })).toHaveAttribute('aria-selected', 'true')
  })

  it('wstawia wybrany tytuł', async () => {
    const fetchMock = stubAiResponse({ titles: ['Pierwszy', 'Drugi'], warnings: [] })
    renderAssistant()
    fireEvent.click(screen.getByRole('tab', { name: 'Tytuły' }))
    fireEvent.click(screen.getByRole('button', { name: 'Zaproponuj 5 tytułów' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Drugi' }))
    expect(sentBody(fetchMock)).toMatchObject({ title: 'Roboczy tytuł' })
    expect(form.dispatchFields).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'title', value: 'Drugi' }),
    )
  })

  it('wstawia opis dla Google z licznikiem znaków', async () => {
    stubAiResponse({ proposals: [{ title: 'Meta', description: 'Opis strony' }], warnings: [] })
    renderAssistant()
    fireEvent.click(screen.getByRole('tab', { name: 'Opis dla Google' }))
    fireEvent.click(screen.getByRole('button', { name: 'Wygeneruj opis dla Google' }))
    expect(await screen.findByText('Opis: 11/155 znaków')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Użyj w zakładce SEO' }))
    for (const [path, value] of [
      ['meta.title', 'Meta'],
      ['meta.description', 'Opis strony'],
    ]) {
      expect(form.dispatchFields).toHaveBeenCalledWith(expect.objectContaining({ path, value }))
    }
  })

  it('pokazuje szkic na żywo i prosi o otwarcie edytora, gdy jest zamknięty', async () => {
    vi.stubGlobal(
      'fetch',
      async () => new Response('{"type":"text","text":"Wstęp"}\n{"type":"done","warnings":[]}\n'),
    )
    renderAssistant()
    expect(screen.getByRole('button', { name: /Napisz szkic/ })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Temat artykułu'), { target: { value: 'Najem' } })
    fireEvent.click(screen.getByRole('button', { name: /Napisz szkic/ }))
    expect(await screen.findByText('Wstęp')).toBeInTheDocument()
    fireEvent.click(await screen.findByRole('button', { name: 'Wstaw do edytora' }))
    expect(toast.error).toHaveBeenCalledWith(closedEditorMessage)
    expect(form.dispatchFields).not.toHaveBeenCalled()
  })
})
