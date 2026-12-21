export type LengthStatus = 'empty' | 'tooShort' | 'good' | 'tooLong'

const goodLengthRatio = 0.6

const statusHints: Record<LengthStatus, string> = {
  empty: 'puste – uzupełni się przy zapisie',
  tooShort: 'może być dłuższy',
  good: 'dobra długość',
  tooLong: 'za długi – Google go przytnie',
}

export function getLengthStatus(length: number, maxLength: number): LengthStatus {
  if (length === 0) return 'empty'
  if (length > maxLength) return 'tooLong'
  return length >= maxLength * goodLengthRatio ? 'good' : 'tooShort'
}

export function getMeterWidth(length: number, maxLength: number): string {
  return `${Math.min(100, Math.round((length / maxLength) * 100))}%`
}

export function describeLength(length: number, maxLength: number): string {
  return `${length} / ${maxLength} znaków – ${statusHints[getLengthStatus(length, maxLength)]}`
}
