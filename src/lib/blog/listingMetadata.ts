import { withoutPlaceholder } from '@/lib/utils/placeholder'

export function listingTitle(title: string, page: number): string {
  return page > 1 ? `${title} – strona ${page}` : title
}

export function listingDescription(description: string, page: number): string {
  return page > 1 ? `${description} Strona ${page}.` : description
}

export function categoryDescription(category: {
  name: string
  description?: string | null
}): string {
  return (
    withoutPlaceholder(category.description) ??
    `Artykuły z kategorii „${category.name}” na blogu radcy prawnego Jerzego Wyszyńskiego: wyjaśnienia przepisów i praktyczne wskazówki.`
  )
}
