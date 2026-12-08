import { formatCount } from '@/lib/utils/plural'

export type LengthStatus = 'empty' | 'tooShort' | 'good' | 'tooLong'

const characterForms = ['znak', 'znaki', 'znaków'] as const

const statusLabels: Record<LengthStatus, string> = {
  empty: 'Puste – uzupełni się przy zapisie',
  tooShort: 'Za krótko',
  good: 'Dobra długość',
  tooLong: 'Za długo',
}

export function getLengthStatus(
  length: number,
  minLength: number,
  maxLength: number,
): LengthStatus {
  if (length === 0) return 'empty'
  if (length < minLength) return 'tooShort'
  if (length > maxLength) return 'tooLong'
  return 'good'
}

export function describeLength(length: number, minLength: number, maxLength: number): string {
  const status = getLengthStatus(length, minLength, maxLength)
  return `${statusLabels[status]}: ${formatCount(length, characterForms)} (zalecane ${minLength}–${maxLength})`
}
