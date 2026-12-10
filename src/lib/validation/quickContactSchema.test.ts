import { quickContactMessages, quickContactSchema } from './quickContactSchema'

const valid = {
  name: 'Jan Kowalski',
  email: 'jan@przyklad.pl',
  message: 'Dostałem nakaz zapłaty.',
  consent: true,
}

function errorsFor(input: unknown) {
  const result = quickContactSchema.safeParse(input)
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}

describe('quickContactSchema', () => {
  it('przyjmuje poprawne dane i przycina spacje', () => {
    const result = quickContactSchema.parse({ ...valid, name: '  Jan Kowalski  ' })
    expect(result.name).toBe('Jan Kowalski')
  })

  it('zwraca komunikaty z projektu', () => {
    expect(errorsFor({ name: ' ', email: 'zly', message: '', consent: false })).toEqual({
      name: quickContactMessages.name,
      email: quickContactMessages.email,
      message: quickContactMessages.message,
      consent: quickContactMessages.consent,
    })
  })

  it('odrzuca zbyt długą wiadomość', () => {
    expect(errorsFor({ ...valid, message: 'a'.repeat(5001) })).toEqual({
      message: quickContactMessages.message,
    })
  })
})
