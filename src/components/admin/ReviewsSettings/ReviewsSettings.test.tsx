import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { ReviewsSettingsForm } from './ReviewsSettingsForm'
import { toFormValues, toSettingsUpdate, validateSettings } from './reviewsSettingsValues'

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock('@payloadcms/ui', () => ({
  toast,
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
}))

const values = toFormValues({
  googleProfileUrl: null,
  reviews: { showOnHome: true, limit: 6, averageRating: 5, reviewCount: 27 },
})

describe('ustawienia sekcji opinii', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('zamienia wartości na format polski i z powrotem', () => {
    expect(values).toMatchObject({ averageRating: '5,0', reviewCount: '27', limit: '6' })
    expect(toSettingsUpdate({ ...values, averageRating: '4,9', reviewCount: '' })).toMatchObject({
      googleProfileUrl: null,
      reviews: { averageRating: 4.9, reviewCount: null, limit: 6 },
    })
  })

  it('sprawdza zakres średniej, liczbę i adresy', () => {
    expect(validateSettings(values)).toBeNull()
    expect(validateSettings({ ...values, averageRating: '7' })).toMatch(/od 1 do 5/)
    expect(validateSettings({ ...values, averageRating: 'abc' })).toMatch(/od 1 do 5/)
    expect(validateSettings({ ...values, reviewCount: '2,5' })).toMatch(/całkowita/)
    expect(validateSettings({ ...values, writeReviewUrl: 'g.page' })).toMatch(/https/)
  })

  it('zapisuje przełączniki i link „Wystaw opinię”', async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response('{}'))
    vi.stubGlobal('fetch', fetchMock)
    render(<ReviewsSettingsForm initialValues={values} />)
    fireEvent.click(screen.getByRole('switch', { name: 'Kontakt' }))
    fireEvent.change(screen.getByLabelText(/Wystaw opinię/), {
      target: { value: 'https://g.page/r/abc/review' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Zapisz ustawienia' }))
    await waitFor(() => expect(toast.success).toHaveBeenCalled())
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/globals/site-settings?depth=0')
    expect(JSON.parse(String(init.body)).reviews).toMatchObject({
      showOnHome: true,
      showOnContact: true,
      writeReviewUrl: 'https://g.page/r/abc/review',
    })
  })

  it('przy błędnych danych nie wysyła zapisu', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<ReviewsSettingsForm initialValues={{ ...values, averageRating: '9' }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Zapisz ustawienia' }))
    expect(toast.error).toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
