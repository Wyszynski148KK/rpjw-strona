import { z } from 'zod'

export const quickContactLimits = {
  name: 120,
  email: 254,
  message: 5000,
} as const

export const quickContactMessages = {
  name: 'Podaj imię i nazwisko.',
  email: 'Podaj poprawny adres e-mail, np. jan@przyklad.pl.',
  message: 'Napisz kilka słów o sprawie.',
  consent: 'Zaznacz zgodę, abym mógł odpowiedzieć.',
} as const

export const quickContactConsentText =
  'Wyrażam zgodę na przetwarzanie moich danych w celu odpowiedzi na wiadomość. Polityka prywatności.'

export const quickContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, quickContactMessages.name)
    .max(quickContactLimits.name, quickContactMessages.name),
  email: z
    .string()
    .trim()
    .max(quickContactLimits.email, quickContactMessages.email)
    .pipe(z.email({ error: quickContactMessages.email })),
  message: z
    .string()
    .trim()
    .min(1, quickContactMessages.message)
    .max(quickContactLimits.message, quickContactMessages.message),
  consent: z.boolean().refine((value) => value, quickContactMessages.consent),
  website: z.string().optional(),
})

export type QuickContactInput = z.input<typeof quickContactSchema>
export type QuickContactValues = z.output<typeof quickContactSchema>
