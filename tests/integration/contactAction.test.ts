import { submitContactForm } from '@/app/(frontend)/kontakt/actions'
import { contactRateLimiter } from '@/lib/security/rateLimit'
import { turnstileVerifyUrl } from '@/lib/security/turnstile'
import { contactConsentTexts } from '@/lib/validation/contact'
import { seed } from '@/payload/seed/seed'

import { getTestPayload } from './getTestPayload'

import type { ContactSubmission } from '@/lib/validation/contactSchemas'
import type { Payload } from 'payload'

const request = vi.hoisted(() => ({
  ip: '203.0.113.10',
  afterCallbacks: [] as Array<() => Promise<void> | void>,
}))

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': `${request.ip}, 10.0.0.1` }),
}))

vi.mock('next/server', () => ({
  after: (callback: () => Promise<void> | void) => request.afterCallbacks.push(callback),
}))

const turnstileFetch = vi.fn<typeof fetch>()

let payload: Payload
let sequence = 0
const originalMailTo = process.env.MAIL_TO

function uniqueEmail() {
  sequence += 1
  return `klient-${Date.now()}-${sequence}@przyklad.pl`
}

function fullSubmission(
  email: string,
  overrides: Partial<ContactSubmission> = {},
): ContactSubmission {
  return {
    variant: 'full',
    values: {
      name: 'Jan Kowalski',
      phone: '600 100 200',
      email,
      topic: 'Spory z bankami',
      message: 'Dostałem pismo z banku i chcę się umówić na konsultację.',
      consent: true,
    },
    website: '',
    elapsedMs: 15_000,
    turnstileToken: 'token-z-widzetu',
    ...overrides,
  }
}

async function inquiriesFor(email: string) {
  const { docs } = await payload.find({
    collection: 'inquiries',
    where: { email: { equals: email } },
    overrideAccess: true,
  })
  return docs
}

function turnstileAnswers(success: boolean) {
  turnstileFetch.mockImplementation(async () => new Response(JSON.stringify({ success })))
}

function enableTurnstile() {
  process.env.TURNSTILE_SITE_KEY = '1x00000000000000000000AA'
  process.env.TURNSTILE_SECRET_KEY = '1x0000000000000000000000000000000AA'
}

beforeAll(async () => {
  payload = await getTestPayload()
  await seed(payload)
})

beforeEach(() => {
  contactRateLimiter.reset()
  request.afterCallbacks.length = 0
  request.ip = `203.0.113.${(sequence % 200) + 1}`
  turnstileFetch.mockReset()
  vi.stubGlobal('fetch', turnstileFetch)
  enableTurnstile()
  delete process.env.MAIL_TO
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  delete process.env.TURNSTILE_SITE_KEY
  delete process.env.TURNSTILE_SECRET_KEY
  if (originalMailTo === undefined) delete process.env.MAIL_TO
  else process.env.MAIL_TO = originalMailTo
})

describe('submitContactForm', () => {
  it('poprawny token Turnstile: zapisuje zapytanie z treścią zgody i wysyła dwa e-maile', async () => {
    turnstileAnswers(true)
    const sendEmail = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined)
    const email = uniqueEmail()

    await expect(submitContactForm(fullSubmission(email))).resolves.toEqual({ status: 'success' })

    const [inquiry] = await inquiriesFor(email)
    expect(inquiry).toMatchObject({
      name: 'Jan Kowalski',
      phone: '600 100 200',
      topic: 'Spory z bankami',
      source: 'contactForm',
      status: 'new',
      consentText: contactConsentTexts.full,
    })
    expect(Date.now() - new Date(inquiry!.consentAt).getTime()).toBeLessThan(60_000)

    const [url, init] = turnstileFetch.mock.calls[0]!
    expect(url).toBe(turnstileVerifyUrl)
    const body = init?.body as URLSearchParams
    expect(body.get('response')).toBe('token-z-widzetu')
    expect(body.get('remoteip')).toBe(request.ip)

    expect(request.afterCallbacks).toHaveLength(1)
    await request.afterCallbacks[0]!()
    const recipients = sendEmail.mock.calls.map(([message]) => message?.to)
    expect(recipients).toEqual(['j.wyszynski@rpjw.pl', email])
    expect(sendEmail.mock.calls[0]![0]).toMatchObject({ replyTo: email })
    const confirmation = sendEmail.mock.calls[1]![0]!
    expect(confirmation).toMatchObject({
      to: email,
      replyTo: 'j.wyszynski@rpjw.pl',
      subject: 'Otrzymałem Twoją wiadomość – Kancelaria Radcy Prawnego Jerzy Wyszyński',
    })
    expect(confirmation.text).toContain('Dostałem pismo z banku i chcę się umówić na konsultację.')
    expect(confirmation.text).toContain(
      'Odpowiem w ciągu jednego dnia roboczego na adres e-mail podany w formularzu.',
    )
    expect(confirmation.html).toContain('Spory z bankami')
  })

  it('MAIL_TO nadpisuje adres kancelarii z ustawień (np. na stagingu)', async () => {
    turnstileAnswers(true)
    process.env.MAIL_TO = 'staging@example.pl'
    const sendEmail = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined)
    const email = uniqueEmail()

    await submitContactForm(fullSubmission(email))
    await request.afterCallbacks[0]!()

    expect(sendEmail.mock.calls.map(([message]) => message?.to)).toEqual([
      'staging@example.pl',
      email,
    ])
  })

  it('błędny token Turnstile: odrzuca i niczego nie zapisuje', async () => {
    turnstileAnswers(false)
    const email = uniqueEmail()

    await expect(submitContactForm(fullSubmission(email))).resolves.toEqual({
      status: 'verificationFailed',
    })
    expect(await inquiriesFor(email)).toHaveLength(0)
    expect(request.afterCallbacks).toHaveLength(0)
  })

  it('bez kluczy Turnstile formularz działa (krótki wariant ze strony głównej)', async () => {
    delete process.env.TURNSTILE_SECRET_KEY
    const email = uniqueEmail()

    const result = await submitContactForm({
      variant: 'short',
      values: { name: 'Anna Nowak', email, message: 'Nakaz zapłaty', consent: true },
      elapsedMs: 8_000,
    })

    expect(result).toEqual({ status: 'success' })
    expect(turnstileFetch).not.toHaveBeenCalled()
    const [inquiry] = await inquiriesFor(email)
    expect(inquiry).toMatchObject({
      source: 'homePage',
      consentText: contactConsentTexts.short,
      phone: null,
      topic: null,
    })
  })

  it('przekroczony limit: szóste zapytanie z tego samego IP w ciągu godziny jest odrzucane', async () => {
    turnstileAnswers(true)
    const email = uniqueEmail()

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await expect(submitContactForm(fullSubmission(email))).resolves.toEqual({ status: 'success' })
    }
    await expect(submitContactForm(fullSubmission(email))).resolves.toEqual({
      status: 'rateLimited',
    })
    expect(await inquiriesFor(email)).toHaveLength(5)

    request.ip = '198.51.100.7'
    await expect(submitContactForm(fullSubmission(email))).resolves.toEqual({ status: 'success' })
  })

  it('honeypot: udaje sukces, ale nie zapisuje i nie pyta Cloudflare', async () => {
    const email = uniqueEmail()

    await expect(
      submitContactForm(fullSubmission(email, { website: 'https://spam.example' })),
    ).resolves.toEqual({ status: 'success' })
    expect(await inquiriesFor(email)).toHaveLength(0)
    expect(turnstileFetch).not.toHaveBeenCalled()
  })

  it('zbyt szybkie wysłanie: udaje sukces bez zapisu', async () => {
    const email = uniqueEmail()

    await expect(submitContactForm(fullSubmission(email, { elapsedMs: 800 }))).resolves.toEqual({
      status: 'success',
    })
    expect(await inquiriesFor(email)).toHaveLength(0)
  })

  it('walidacja po stronie serwera zwraca komunikaty pól', async () => {
    const email = uniqueEmail()
    const submission = fullSubmission(email)

    const result = await submitContactForm({
      ...submission,
      values: { ...submission.values, phone: '123', message: 'krótko' },
    })

    expect(result).toEqual({
      status: 'invalid',
      fieldErrors: {
        phone: 'Numer powinien mieć 9 cyfr.',
        message: 'Wiadomość powinna mieć co najmniej 20 znaków.',
      },
    })
    expect(turnstileFetch).not.toHaveBeenCalled()
  })

  it('niepoprawna struktura danych zwraca błąd', async () => {
    const result = await submitContactForm({
      variant: 'nieznany',
      values: {},
      elapsedMs: 5000,
    } as unknown as ContactSubmission)
    expect(result).toEqual({ status: 'error' })
  })
})
