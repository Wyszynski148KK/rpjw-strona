import { getInquiryRetentionMonths } from '@/config/inquiries'

import type { Payload, TaskConfig } from 'payload'

export const purgeOldInquiriesSlug = 'purgeOldInquiries'

export const purgeOldInquiriesCron = '0 3 * * *'

export function retentionCutoff(now: Date, months: number): Date {
  const cutoff = new Date(now)
  const day = cutoff.getUTCDate()
  cutoff.setUTCDate(1)
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months)
  const lastDay = new Date(
    Date.UTC(cutoff.getUTCFullYear(), cutoff.getUTCMonth() + 1, 0),
  ).getUTCDate()
  cutoff.setUTCDate(Math.min(day, lastDay))
  return cutoff
}

export async function purgeOldInquiries(
  payload: Payload,
  now: Date = new Date(),
  months: number = getInquiryRetentionMonths(),
): Promise<number> {
  const cutoff = retentionCutoff(now, months)
  const { docs, errors } = await payload.delete({
    collection: 'inquiries',
    where: { createdAt: { less_than: cutoff.toISOString() } },
    overrideAccess: true,
    depth: 0,
  })
  if (errors.length > 0) {
    payload.logger.error({ errors }, 'Nie udało się usunąć części starych zapytań')
  }
  return docs.length
}

type PurgeOldInquiriesIO = {
  input: Record<string, never>
  output: { deleted: number }
}

export const purgeOldInquiriesTask: TaskConfig<PurgeOldInquiriesIO> = {
  slug: purgeOldInquiriesSlug,
  label: 'Usuwanie starych zapytań',
  retries: 2,
  schedule: [{ cron: purgeOldInquiriesCron, queue: 'default' }],
  outputSchema: [{ name: 'deleted', type: 'number', required: true }],
  handler: async ({ req }) => {
    const deleted = await purgeOldInquiries(req.payload)
    req.payload.logger.info(`Usunięto stare zapytania: ${deleted}`)
    return { output: { deleted } }
  },
}
