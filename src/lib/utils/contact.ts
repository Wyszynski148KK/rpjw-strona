export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

export function toTelHref(phone: string, defaultCountryCode = '48'): string {
  const trimmed = phone.trim()
  const digits = digitsOnly(trimmed)
  if (trimmed.startsWith('+')) return `tel:+${digits}`
  if (digits.startsWith('00')) return `tel:+${digits.slice(2)}`
  if (digits.length === 9) return `tel:+${defaultCountryCode}${digits}`
  return `tel:+${digits}`
}

export function formatPhone(phone: string, { withCountryCode = false } = {}): string {
  const digits = digitsOnly(phone)
  const national = digits.length === 11 && digits.startsWith('48') ? digits.slice(2) : digits
  if (national.length !== 9) return phone.trim()
  const grouped = `${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`
  return withCountryCode ? `+48 ${grouped}` : grouped
}

export function toMailtoHref(email: string, subject?: string): string {
  const address = email.trim()
  return subject ? `mailto:${address}?subject=${encodeURIComponent(subject)}` : `mailto:${address}`
}
