import { fireEvent, render, screen } from '@testing-library/react'

import { AiAvailabilityContextProvider } from '@/components/admin/ai/AiAvailabilityContext'
import { mockResponses } from '@/lib/ai/mock/fixtures'

import { sentBody, stubAiResponse, stubDialog } from '../adminAi.test-helpers'
import { AiSpecializationWriter } from './AiSpecializationWriter'

const form = vi.hoisted(() => ({
  data: {} as Record<string, unknown>,
  dispatchFields: vi.fn(),
  setModified: vi.fn(),
  addFieldRow: vi.fn(),
  removeFieldRow: vi.fn(),
  getField: vi.fn((path: string) => ({ rows: path === 'help' ? [{}, {}] : [] })),
}))

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock('@payloadcms/ui', () => ({
  useForm: () => ({ ...form, getData: () => form.data }),
  toast,
}))

const renderWriter = () =>
  render(
    <AiAvailabilityContextProvider enabled>
      <AiSpecializationWriter />
    </AiAvailabilityContextProvider>,
  )

describe('AiSpecializationWriter', () => {
  beforeEach(stubDialog)

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('wymaga nazwy specjalizacji', () => {
    form.data = {}
    renderWriter()
    fireEvent.click(screen.getByRole('button', { name: /Napisz opis z AI/ }))
    expect(toast.error).toHaveBeenCalledWith('Najpierw wpisz nazwę specjalizacji.')
  })

  it('zaznacza puste pola, a wypełnione zastępuje tylko na życzenie', async () => {
    form.data = { name: 'Umowy', lead: 'Gotowy lead', help: [{ text: 'Analiza' }] }
    const fetchMock = stubAiResponse({
      proposal: JSON.parse(mockResponses.specialization),
      warnings: [],
    })
    renderWriter()
    fireEvent.click(screen.getByRole('button', { name: /Napisz opis z AI/ }))
    expect(await screen.findByRole('checkbox', { name: 'Lead' })).not.toBeChecked()
    expect(sentBody(fetchMock)).toEqual({ name: 'Umowy', points: ['Analiza'] })
    expect(screen.getByRole('checkbox', { name: 'Wstęp' })).toBeChecked()

    fireEvent.click(screen.getByRole('checkbox', { name: 'W czym pomagam' }))
    fireEvent.click(screen.getByRole('button', { name: 'Zastosuj zaznaczone' }))
    expect(form.dispatchFields).not.toHaveBeenCalledWith(expect.objectContaining({ path: 'lead' }))
    expect(form.dispatchFields).toHaveBeenCalledWith(expect.objectContaining({ path: 'intro' }))
    expect(form.removeFieldRow).toHaveBeenCalledTimes(2)
    expect(form.addFieldRow).toHaveBeenCalledWith(
      expect.objectContaining({
        path: 'help',
        rowIndex: 0,
        subFieldState: { text: expect.objectContaining({ value: 'Analiza umowy' }) },
      }),
    )
    expect(form.dispatchFields).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'aiGenerated', value: true }),
    )
  })
})
