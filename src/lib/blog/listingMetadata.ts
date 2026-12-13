export function listingTitle(title: string, page: number): string {
  return page > 1 ? `${title} – strona ${page}` : title
}

export function isPlaceholderText(value: string | null | undefined): boolean {
  return !value || value.includes('[DO UZUPEŁNIENIA')
}
