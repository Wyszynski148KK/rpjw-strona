import { defaultReviewLimit, maxRating } from '@/config/reviews'

import type { SiteSetting } from '@/types/payload-types'

export type ReviewsSettingsValues = {
  showOnHome: boolean
  showOnAbout: boolean
  showOnContact: boolean
  limit: string
  averageRating: string
  reviewCount: string
  googleProfileUrl: string
  writeReviewUrl: string
}

export function toFormValues(
  settings: Pick<SiteSetting, 'reviews' | 'googleProfileUrl'>,
): ReviewsSettingsValues {
  const { reviews, googleProfileUrl } = settings
  return {
    showOnHome: Boolean(reviews?.showOnHome),
    showOnAbout: Boolean(reviews?.showOnAbout),
    showOnContact: Boolean(reviews?.showOnContact),
    limit: String(reviews?.limit ?? defaultReviewLimit),
    averageRating: reviews?.averageRating ? reviews.averageRating.toFixed(1).replace('.', ',') : '',
    reviewCount: reviews?.reviewCount ? String(reviews.reviewCount) : '',
    googleProfileUrl: googleProfileUrl ?? '',
    writeReviewUrl: reviews?.writeReviewUrl ?? '',
  }
}

function parseNumber(value: string): number | null {
  const normalized = value.trim().replace(',', '.')
  return normalized ? Number(normalized) : null
}

function isOptionalUrl(value: string): boolean {
  return !value.trim() || /^https:\/\/\S+$/.test(value.trim())
}

export function validateSettings(values: ReviewsSettingsValues): string | null {
  const average = parseNumber(values.averageRating)
  if (average !== null && !(average >= 1 && average <= maxRating)) {
    return 'Średnia ocena to liczba od 1 do 5, np. 5,0.'
  }
  const count = parseNumber(values.reviewCount)
  if (count !== null && !(Number.isInteger(count) && count >= 1)) {
    return 'Liczba opinii to liczba całkowita, np. 27.'
  }
  if (!isOptionalUrl(values.googleProfileUrl) || !isOptionalUrl(values.writeReviewUrl)) {
    return 'Wklej pełny adres zaczynający się od https://'
  }
  return null
}

export function toSettingsUpdate(values: ReviewsSettingsValues) {
  return {
    googleProfileUrl: values.googleProfileUrl.trim() || null,
    reviews: {
      showOnHome: values.showOnHome,
      showOnAbout: values.showOnAbout,
      showOnContact: values.showOnContact,
      limit: Number(values.limit),
      averageRating: parseNumber(values.averageRating),
      reviewCount: parseNumber(values.reviewCount),
      writeReviewUrl: values.writeReviewUrl.trim() || null,
    },
  }
}

export async function saveReviewsSettings(
  apiUrl: string,
  values: ReviewsSettingsValues,
): Promise<void> {
  const response = await fetch(`${apiUrl}/globals/site-settings?depth=0`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toSettingsUpdate(values)),
  })
  if (!response.ok) throw new Error(`Nie udało się zapisać ustawień (${response.status})`)
}
