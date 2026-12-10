export const optionalConsentCategories = ['analytics', 'marketing', 'externalMedia'] as const

export type OptionalConsentCategory = (typeof optionalConsentCategories)[number]

export type ConsentCategory = 'necessary' | OptionalConsentCategory

export type ConsentState = Record<OptionalConsentCategory, boolean>
