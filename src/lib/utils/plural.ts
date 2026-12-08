export type PluralForms = readonly [one: string, few: string, many: string]

export function pluralForm(count: number, [one, few, many]: PluralForms): string {
  const absolute = Math.abs(count)
  if (absolute === 1) return one
  const lastDigit = absolute % 10
  const lastTwoDigits = absolute % 100
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) return few
  return many
}

export function formatCount(count: number, forms: PluralForms): string {
  return `${count} ${pluralForm(count, forms)}`
}
