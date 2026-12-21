import { z } from 'zod'

export const minPasswordLength = 12

export const accountSchema = z
  .object({
    name: z.string().trim().min(2, 'Podaj imię i nazwisko.'),
    email: z.email('Podaj poprawny adres e-mail.'),
    password: z.string().refine((value) => value === '' || value.length >= minPasswordLength, {
      message: `Hasło musi mieć co najmniej ${minPasswordLength} znaków.`,
    }),
    confirmPassword: z.string(),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ['confirmPassword'],
    message: 'Hasła nie są takie same.',
  })

export type AccountInput = z.infer<typeof accountSchema>

export function toAccountUpdate({ name, email, password }: AccountInput) {
  return password ? { name, email, password } : { name, email }
}
