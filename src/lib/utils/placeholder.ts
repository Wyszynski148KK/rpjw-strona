export const placeholderMarker = '[DO UZUPEŁNIENIA'

export function isPlaceholderText(value: string | null | undefined): boolean {
  return !value?.trim() || value.includes(placeholderMarker)
}

export function withoutPlaceholder(value: string | null | undefined): string | null {
  return isPlaceholderText(value) ? null : (value ?? '').trim()
}
