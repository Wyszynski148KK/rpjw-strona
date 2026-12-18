import { normalizeContainerId, normalizeMeasurementId } from '@/lib/consent'

function optionalId(normalize: (value: string) => string | null, message: string) {
  return (value: unknown): true | string => {
    if (value === null || value === undefined || value === '') return true
    return typeof value === 'string' && normalize(value) ? true : message
  }
}

export const validateMeasurementId = optionalId(
  normalizeMeasurementId,
  'Identyfikator GA4 ma postać G-XXXXXXXXXX. Znajdziesz go w Google Analytics → Administracja → Strumienie danych.',
)

export const validateContainerId = optionalId(
  normalizeContainerId,
  'Identyfikator GTM ma postać GTM-XXXXXXX. Znajdziesz go u góry ekranu w Google Tag Manager.',
)
