import { fireEvent, render, screen } from '@testing-library/react'

import { AiSamplesUsage } from '@/components/admin/ai/AiSamplesUsage'

import { stubAiResponse } from '../adminAi.test-helpers'
import { AiSiteSamples } from './AiSiteSamples'

const state = vi.hoisted(() => ({
  fields: {} as Record<string, { value: unknown }>,
  dispatchFields: vi.fn(),
  setModified: vi.fn(),
}))

vi.mock('@payloadcms/ui', () => ({
  useForm: () => ({ dispatchFields: state.dispatchFields, setModified: state.setModified }),
  useFormFields: (selector: (context: [typeof state.fields]) => unknown) =>
    selector([state.fields]),
}))

const response = {
  limit: 1_000,
  samples: [
    { collection: 'pages', id: 1, title: 'O mnie', characters: 300 },
    { collection: 'specializations', id: 1, title: 'Umowy', characters: 200 },
  ],
}

describe('teksty ze strony w stylu autora', () => {
  beforeEach(() => {
    stubAiResponse(response)
    state.fields = {
      excludedPages: { value: [1] },
      'samples.0.text': { value: 'a'.repeat(100) },
      'samples.1.text': { value: 'b'.repeat(50) },
      'samples.1.active': { value: false },
    }
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('pokazuje listę i pozwala wykluczyć pojedynczą specjalizację', async () => {
    render(<AiSiteSamples />)
    expect(await screen.findByRole('switch', { name: 'O mnie' })).not.toBeChecked()
    fireEvent.click(screen.getByRole('switch', { name: 'Umowy' }))
    expect(state.dispatchFields).toHaveBeenCalledWith({
      type: 'UPDATE',
      path: 'excludedSpecializations',
      value: [1],
    })
  })

  it('licznik pomija wyłączone próbki i wykluczone strony', async () => {
    render(<AiSamplesUsage />)
    expect(await screen.findByRole('status')).toHaveTextContent(/Użyte znaki: 300 \/ limit 1\s?000/)
  })
})
