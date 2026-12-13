import type { ImageResolution, ImageSource } from './resolveImage'

export type ImageReportEntry = {
  title: string
  slug: string
  featured: ImageResolution
  contentImages: ImageResolution[]
}

function countBySource(images: ImageResolution[], source: ImageSource): number {
  return images.filter((image) => image.source === source).length
}

export function formatImageReport(entries: ImageReportEntry[]): string[] {
  const lines = ['', 'Raport obrazków', '']
  entries.forEach((entry, index) => {
    lines.push(`${index + 1}. ${entry.title}`)
    lines.push(`   slug: ${entry.slug}`)
    lines.push(`   obrazek wyróżniający: ${entry.featured.source} – ${entry.featured.detail}`)
    if (entry.contentImages.length > 0) {
      const summary = (['dysk', 'archiwum', 'brak'] as const)
        .map((source) => `${source} ${countBySource(entry.contentImages, source)}`)
        .join(', ')
      lines.push(`   obrazki w treści: ${entry.contentImages.length} (${summary})`)
    } else {
      lines.push('   obrazki w treści: brak w HTML')
    }
  })
  const featured = entries.map((entry) => entry.featured)
  lines.push('')
  lines.push(
    `Obrazki wyróżniające: dysk ${countBySource(featured, 'dysk')}, archiwum ${countBySource(featured, 'archiwum')}, brak ${countBySource(featured, 'brak')}`,
  )
  return lines
}

export function printImageReport(entries: ImageReportEntry[]): void {
  formatImageReport(entries).forEach((line) => console.log(line))
}
