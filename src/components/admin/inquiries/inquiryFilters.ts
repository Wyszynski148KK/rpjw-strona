import type { Payload, Where } from 'payload'

export const inquiryFilterKeys = ['all', 'new', 'read', 'answered', 'waiting'] as const

export type InquiryFilter = (typeof inquiryFilterKeys)[number]

const visibleFilters: { key: InquiryFilter; label: string }[] = [
  { key: 'all', label: 'Wszystkie' },
  { key: 'new', label: 'Nowe' },
  { key: 'read', label: 'Przeczytane' },
  { key: 'answered', label: 'Odpowiedziane' },
]

const waitingFilter: { key: InquiryFilter; label: string } = {
  key: 'waiting',
  label: 'Bez odpowiedzi',
}

export function getInquiryWhere(filter: InquiryFilter): Where {
  if (filter === 'all') return {}
  if (filter === 'waiting') return { status: { in: ['new', 'read'] } }
  return { status: { equals: filter } }
}

export async function getInquiryFilters(
  payload: Payload,
  current: InquiryFilter,
): Promise<{ key: InquiryFilter; label: string }[]> {
  const filters = current === 'waiting' ? [...visibleFilters, waitingFilter] : visibleFilters
  return Promise.all(
    filters.map(async ({ key, label }) => {
      const { totalDocs } = await payload.count({
        collection: 'inquiries',
        where: getInquiryWhere(key),
      })
      return { key, label: `${label} (${totalDocs})` }
    }),
  )
}
