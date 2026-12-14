import { purgeOldInquiriesSlug } from '@/payload/jobs/purgeOldInquiries'

import { getTestPayload } from './getTestPayload'

import type { Payload } from 'payload'

let payload: Payload

const monthMs = 31 * 24 * 60 * 60 * 1000

async function createInquiry(email: string, createdAt: Date) {
  const inquiry = await payload.create({
    collection: 'inquiries',
    overrideAccess: true,
    data: {
      name: 'Test',
      email,
      message: 'Wiadomość testowa',
      source: 'contactForm',
      consentText: 'Zgoda',
      consentAt: createdAt.toISOString(),
      status: 'new',
    },
  })
  await payload.db.updateOne({
    collection: 'inquiries',
    id: inquiry.id,
    data: { createdAt: createdAt.toISOString() },
  })
  return inquiry.id
}

async function exists(id: number) {
  const { totalDocs } = await payload.count({
    collection: 'inquiries',
    where: { id: { equals: id } },
    overrideAccess: true,
  })
  return totalDocs === 1
}

beforeAll(async () => {
  payload = await getTestPayload()
})

describe('zadanie usuwania starych zapytań', () => {
  it('jest zaplanowane raz dziennie', () => {
    const task = payload.config.jobs.tasks?.find((entry) => entry.slug === purgeOldInquiriesSlug)
    expect(task?.schedule).toEqual([{ cron: '0 3 * * *', queue: 'default' }])
  })

  it('usuwa zapytania starsze niż 12 miesięcy i zostawia nowsze', async () => {
    const now = Date.now()
    const oldId = await createInquiry('stare@przyklad.pl', new Date(now - 13 * monthMs))
    const recentId = await createInquiry('nowe@przyklad.pl', new Date(now - 11 * monthMs))

    await payload.jobs.queue({ task: purgeOldInquiriesSlug, input: {} })
    await payload.jobs.run({ queue: 'default' })

    expect(await exists(oldId)).toBe(false)
    expect(await exists(recentId)).toBe(true)
  })
})
