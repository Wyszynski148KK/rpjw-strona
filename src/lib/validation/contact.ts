import type { FullContactInput } from './contactSchemas'

export const contactVariants = ['full', 'short'] as const

export type ContactVariant = (typeof contactVariants)[number]

export const otherTopic = 'Inna sprawa'

export const contactLimits = {
  name: 120,
  email: 254,
  phone: 20,
  topic: 120,
  message: 5000,
  minMessage: 20,
} as const

export const fullContactMessages = {
  name: 'Podaj imię i nazwisko.',
  phone: 'Numer powinien mieć 9 cyfr.',
  email: 'Podaj poprawny adres, np. jan@przyklad.pl.',
  topic: 'Wybierz temat – jeśli nie pasuje żaden, wybierz „Inna sprawa”.',
  message: 'Wiadomość powinna mieć co najmniej 20 znaków.',
  consent: 'Zgoda jest wymagana, abym mógł odpowiedzieć.',
} as const

export const shortContactMessages = {
  name: 'Podaj imię i nazwisko.',
  email: 'Podaj poprawny adres e-mail, np. jan@przyklad.pl.',
  message: 'Napisz kilka słów o sprawie.',
  consent: 'Zaznacz zgodę, abym mógł odpowiedzieć.',
} as const

export const contactFormAlert = 'Popraw zaznaczone pola, aby wysłać wiadomość.'

export const contactConsentTexts: Record<ContactVariant, string> = {
  full: 'Wyrażam zgodę na przetwarzanie moich danych osobowych w celu udzielenia odpowiedzi na wiadomość, zgodnie z polityką prywatności.',
  short:
    'Wyrażam zgodę na przetwarzanie moich danych w celu odpowiedzi na wiadomość. Polityka prywatności.',
}

export type ContactField = keyof FullContactInput

export type ContactFieldErrors = Partial<Record<ContactField, string>>

export type ContactResult =
  | { status: 'success' }
  | { status: 'invalid'; fieldErrors: ContactFieldErrors }
  | { status: 'rateLimited' }
  | { status: 'verificationFailed' }
  | { status: 'error' }
