import { zodResolver } from '@hookform/resolvers/zod'

import { fullContactSchema, shortContactSchema } from '@/lib/validation/contactSchemas'

export const fullContactResolver = zodResolver(fullContactSchema)

export const shortContactResolver = zodResolver(shortContactSchema)
