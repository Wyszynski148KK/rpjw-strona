import { z } from 'zod'

import { userRoles } from '@/payload/access/roles'

export const inviteSchema = z.object({
  name: z.string().trim().min(2, 'Podaj imię i nazwisko.').max(120, 'Skróć imię i nazwisko.'),
  email: z.email('Podaj poprawny adres e-mail.').max(254, 'Adres e-mail jest za długi.'),
  role: z.enum(userRoles, 'Wybierz rolę.'),
})

export type InviteInput = z.infer<typeof inviteSchema>
