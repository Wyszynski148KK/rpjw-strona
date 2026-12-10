import { createInquiry } from '@/lib/payload/inquiries/createInquiry'
import { quickContactConsentText } from '@/lib/validation/quickContactSchema'

import { submitQuickContact } from './submitQuickContact'

vi.mock('@/lib/payload/inquiries/createInquiry', () => ({ createInquiry: vi.fn() }))

const valid = { name: 'Jan', email: 'jan@przyklad.pl', message: 'Sprawa', consent: true }

describe('submitQuickContact', () => {
  beforeEach(() => vi.mocked(createInquiry).mockReset())

  it('zapisuje zapytanie ze źródłem strony głównej i treścią zgody', async () => {
    await expect(submitQuickContact(valid)).resolves.toEqual({ status: 'success' })
    expect(createInquiry).toHaveBeenCalledWith({
      name: 'Jan',
      email: 'jan@przyklad.pl',
      message: 'Sprawa',
      source: 'homePage',
      consentText: quickContactConsentText,
    })
  })

  it('waliduje dane po stronie serwera', async () => {
    const result = await submitQuickContact({ ...valid, email: 'x', consent: false })
    expect(result).toEqual({
      status: 'invalid',
      fieldErrors: {
        email: 'Podaj poprawny adres e-mail, np. jan@przyklad.pl.',
        consent: 'Zaznacz zgodę, abym mógł odpowiedzieć.',
      },
    })
    expect(createInquiry).not.toHaveBeenCalled()
  })

  it('wypełnione pole-pułapka udaje sukces bez zapisu', async () => {
    await expect(submitQuickContact({ ...valid, website: 'spam.example' })).resolves.toEqual({
      status: 'success',
    })
    expect(createInquiry).not.toHaveBeenCalled()
  })

  it('błąd zapisu zwraca status błędu', async () => {
    vi.mocked(createInquiry).mockRejectedValueOnce(new Error('db'))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await expect(submitQuickContact(valid)).resolves.toEqual({ status: 'error' })
  })
})
