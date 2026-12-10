'use server'

import { createInquiry } from '@/lib/payload/inquiries/createInquiry'
import { quickContactConsentText, quickContactSchema } from '@/lib/validation/quickContactSchema'

import type { QuickContactInput } from '@/lib/validation/quickContactSchema'

export type QuickContactField = 'name' | 'email' | 'message' | 'consent'

export type QuickContactResult =
  | { status: 'success' }
  | { status: 'invalid'; fieldErrors: Partial<Record<QuickContactField, string>> }
  | { status: 'error' }

export async function submitQuickContact(input: QuickContactInput): Promise<QuickContactResult> {
  const parsed = quickContactSchema.safeParse(input)
  if (!parsed.success) {
    const fieldErrors: Partial<Record<QuickContactField, string>> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as QuickContactField
      fieldErrors[field] ??= issue.message
    }
    return { status: 'invalid', fieldErrors }
  }

  if (parsed.data.website) return { status: 'success' }

  try {
    await createInquiry({
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
      source: 'homePage',
      consentText: quickContactConsentText,
    })
    return { status: 'success' }
  } catch (error) {
    console.error('Nie udało się zapisać zapytania z formularza', error)
    return { status: 'error' }
  }
}
