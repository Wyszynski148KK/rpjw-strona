import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { AiAvailabilityContextProvider } from '@/components/admin/ai/AiAvailabilityContext'

import { stubAiResponse } from '../adminAi.test-helpers'
import { AiStyleAnalyzer } from './AiStyleAnalyzer'

const state = vi.hoisted(() => ({ modified: false, setValue: vi.fn() }))

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock('@payloadcms/ui', () => ({
  toast,
  useFormModified: () => state.modified,
  useField: () => ({ value: 'Stary opis', setValue: state.setValue }),
}))

const renderAnalyzer = () =>
  render(
    <AiAvailabilityContextProvider enabled>
      <AiStyleAnalyzer path="styleDescription" />
    </AiAvailabilityContextProvider>,
  )

describe('AiStyleAnalyzer', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('wstawia opis do pola i pozwala przywrócić poprzedni', async () => {
    state.modified = false
    stubAiResponse({ description: 'Nowy opis' })
    renderAnalyzer()
    fireEvent.click(screen.getByRole('button', { name: /Przeanalizuj moje teksty/ }))
    await waitFor(() => expect(state.setValue).toHaveBeenCalledWith('Nowy opis'))
    fireEvent.click(await screen.findByRole('button', { name: 'Przywróć poprzedni opis' }))
    expect(state.setValue).toHaveBeenLastCalledWith('Stary opis')
  })

  it('przy niezapisanych zmianach prosi o zapis', () => {
    state.modified = true
    const fetchMock = stubAiResponse({})
    renderAnalyzer()
    fireEvent.click(screen.getByRole('button', { name: /Przeanalizuj moje teksty/ }))
    expect(toast.error).toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
