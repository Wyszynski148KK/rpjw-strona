import { truncateAtWord } from '@/lib/utils/truncate'

export const metaTitleLimit = 60

export const defaultTitleTemplate = '%s | Jerzy Wyszyński – radca prawny'

export const homePageTitle = 'Jerzy Wyszyński Radca Prawny Kancelaria Radcy Prawnego'

const titleMarker = '%s'

const separatorPattern = /\s[–|-]\s/g

function lastSeparatorIndex(text: string): number {
  return [...text.matchAll(separatorPattern)].at(-1)?.index ?? -1
}

export function titleTemplateVariants(template: string): string[] {
  const suffixStart = template.indexOf(titleMarker) + titleMarker.length
  const prefix = template.slice(0, suffixStart)
  const variants = [template]
  let suffix = template.slice(suffixStart)
  for (let index = lastSeparatorIndex(suffix); index >= 0; index = lastSeparatorIndex(suffix)) {
    suffix = suffix.slice(0, index)
    variants.push(`${prefix}${suffix}`)
  }
  return variants
}

export function applyTitleTemplate(title: string, template: string | null | undefined): string {
  const pattern = template?.includes(titleMarker) ? template : defaultTitleTemplate
  const candidates = titleTemplateVariants(pattern).map((variant) =>
    variant.replace(titleMarker, () => title),
  )
  return (
    candidates.find((candidate) => candidate.length <= metaTitleLimit) ??
    truncateAtWord(title, metaTitleLimit)
  )
}
