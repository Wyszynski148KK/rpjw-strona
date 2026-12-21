import { fullContactMessages, shortContactMessages } from './contact'
import {
  collectFieldErrors,
  contactSubmissionSchema,
  fullContactSchema,
  isValidPhone,
  shortContactSchema,
} from './contactSchemas'

const validFull = {
  name: 'Jan Kowalski',
  phone: '',
  email: 'jan@przyklad.pl',
  topic: 'Spory z bankami',
  message: 'Dostałem nakaz zapłaty i chcę się odwołać.',
  consent: true,
}

const validShort = {
  name: 'Jan Kowalski',
  email: 'jan@przyklad.pl',
  message: 'Nakaz zapłaty',
  consent: true,
}

function errorsOf(result: ReturnType<typeof fullContactSchema.safeParse>) {
  return result.success ? {} : collectFieldErrors(result.error.issues)
}

describe('isValidPhone', () => {
  it.each(['600100200', '600 100 200', '+48 600 100 200', '48600100200', '(600) 100-200'])(
    'akceptuje %s',
    (value) => expect(isValidPhone(value)).toBe(true),
  )

  it.each(['60010020', '6001002001', '+49 600 100 200 1', 'abc'])('odrzuca %s', (value) =>
    expect(isValidPhone(value)).toBe(false),
  )
})

describe('fullContactSchema', () => {
  it('przyjmuje poprawne dane i przycina spacje', () => {
    const result = fullContactSchema.parse({ ...validFull, name: '  Jan Kowalski  ' })
    expect(result.name).toBe('Jan Kowalski')
  })

  it('pusty formularz daje komunikaty z prototypu dla każdego wymaganego pola', () => {
    const result = fullContactSchema.safeParse({
      name: '',
      phone: '',
      email: '',
      topic: '',
      message: '',
      consent: false,
    })
    expect(errorsOf(result)).toEqual({
      name: fullContactMessages.name,
      email: fullContactMessages.email,
      topic: fullContactMessages.topic,
      message: fullContactMessages.message,
      consent: fullContactMessages.consent,
    })
  })

  it('telefon jest opcjonalny, ale gdy podany musi mieć 9 cyfr', () => {
    expect(fullContactSchema.safeParse({ ...validFull, phone: '' }).success).toBe(true)
    expect(errorsOf(fullContactSchema.safeParse({ ...validFull, phone: '600 100' }))).toEqual({
      phone: 'Numer powinien mieć 9 cyfr.',
    })
  })

  it('wiadomość musi mieć co najmniej 20 znaków', () => {
    expect(errorsOf(fullContactSchema.safeParse({ ...validFull, message: 'Za krótko' }))).toEqual({
      message: 'Wiadomość powinna mieć co najmniej 20 znaków.',
    })
    expect(fullContactSchema.safeParse({ ...validFull, message: 'x'.repeat(20) }).success).toBe(
      true,
    )
  })

  it('odrzuca niepoprawny e-mail komunikatem z prototypu', () => {
    expect(errorsOf(fullContactSchema.safeParse({ ...validFull, email: 'jan@' }))).toEqual({
      email: 'Podaj poprawny adres, np. jan@przyklad.pl.',
    })
  })
})

describe('shortContactSchema', () => {
  it('przyjmuje krótką wiadomość bez telefonu i tematu', () => {
    expect(shortContactSchema.safeParse(validShort).success).toBe(true)
  })

  it('pokazuje komunikaty ze strony głównej', () => {
    const result = shortContactSchema.safeParse({
      name: '',
      email: 'x',
      message: ' ',
      consent: false,
    })
    expect(result.success ? {} : collectFieldErrors(result.error.issues)).toEqual({
      name: shortContactMessages.name,
      email: 'Podaj poprawny adres e-mail, np. jan@przyklad.pl.',
      message: 'Napisz kilka słów o sprawie.',
      consent: 'Zaznacz zgodę, abym mógł odpowiedzieć.',
    })
  })
})

describe('contactSubmissionSchema', () => {
  it('wymaga wariantu i czasu wypełniania, pole-pułapka domyślnie puste', () => {
    const parsed = contactSubmissionSchema.parse({
      variant: 'short',
      values: validShort,
      elapsedMs: 5000,
    })
    expect(parsed.website).toBe('')
    expect(
      contactSubmissionSchema.safeParse({ variant: 'inny', values: {}, elapsedMs: 1 }).success,
    ).toBe(false)
  })
})
