export const optionalConsentCategories = ['analytics', 'marketing'] as const

export type OptionalConsentCategory = (typeof optionalConsentCategories)[number]

export type ConsentState = Record<OptionalConsentCategory, boolean>

export type ConsentSnapshot = {
  status: 'pending' | 'undecided' | 'decided'
  consent: ConsentState
}
