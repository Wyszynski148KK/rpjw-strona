import { getDocumentPath } from '@/lib/seo/paths'

import type { Specialization } from '@/types/payload-types'

export type SpecializationReference = {
  label: string
  href: string
}

type RelatedValue = number | Specialization

export function toSpecializationReferences(
  values: RelatedValue[] | null | undefined,
): SpecializationReference[] {
  const published = (values ?? []).filter(
    (value): value is Specialization => typeof value === 'object' && value._status !== 'draft',
  )
  const unique = new Map(published.map((item) => [item.slug, item.name]))
  return [...unique].map(([slug, label]) => ({
    label,
    href: getDocumentPath('specializations', slug),
  }))
}
