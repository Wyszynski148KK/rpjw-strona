import { reviewsSeed } from '@/payload/seed/data/reviews'
import { seedReviews } from '@/payload/seed/reviews'

import { getTestPayload } from './getTestPayload'

import type { Payload } from 'payload'

let payload: Payload

const manualReview = {
  author: 'Ręczna O.',
  rating: 4,
  text: 'Opinia dodana ręcznie w panelu.',
  date: '2026-05-10T12:00:00.000Z',
  source: 'manual' as const,
}

const findAll = async () =>
  (await payload.find({ collection: 'reviews', pagination: false, depth: 0 })).docs

beforeAll(async () => {
  payload = await getTestPayload()
  await payload.delete({ collection: 'reviews', where: { id: { exists: true } } })
})

describe('seed opinii', () => {
  it('tworzy 5 opinii (4 widoczne) z treścią 1:1, a drugi raz nie duplikuje', async () => {
    const manual = await payload.create({ collection: 'reviews', data: manualReview })
    const first = await seedReviews(payload)
    expect(first.reviews).toEqual({ created: 5, skipped: 0, updated: 0, removed: 0 })

    const seeded = (await findAll()).filter((review) => review.seedKey)
    expect(seeded).toHaveLength(5)
    expect(seeded.filter((review) => review.visible)).toHaveLength(4)
    for (const item of reviewsSeed) {
      const stored = seeded.find((review) => review.seedKey === item.seedKey)
      expect(stored).toMatchObject({ author: item.author, text: item.text, source: 'manual' })
    }

    const second = await seedReviews(payload)
    expect(second.reviews).toEqual({ created: 0, skipped: 5, updated: 0, removed: 0 })
    expect(await findAll()).toHaveLength(6)
    expect(await payload.findByID({ collection: 'reviews', id: manual.id })).toMatchObject({
      ...manualReview,
      updatedAt: manual.updatedAt,
    })
  })

  it('zachowuje datę i widoczność zmienione w panelu, przywraca treść 1:1', async () => {
    const target = (await findAll()).find((review) => review.seedKey === 'przemko')
    await payload.update({
      collection: 'reviews',
      id: target?.id ?? 0,
      data: { date: '2023-07-04T12:00:00.000Z', visible: true, text: 'Skrócona treść opinii.' },
    })
    const { reviews } = await seedReviews(payload)
    expect(reviews.updated).toBe(1)
    const restored = (await findAll()).find((review) => review.seedKey === 'przemko')
    expect(restored).toMatchObject({
      date: '2023-07-04T12:00:00.000Z',
      visible: true,
      text: reviewsSeed[4].text,
    })
  })

  it('usuwa tylko poprzednie opinie startowe', async () => {
    await payload.create({
      collection: 'reviews',
      data: { ...manualReview, author: 'Dawna S.', seedKey: 'dawna-startowa' },
    })
    const { reviews } = await seedReviews(payload)
    expect(reviews.removed).toBe(1)
    const authors = (await findAll()).map((review) => review.author)
    expect(authors).not.toContain('Dawna S.')
    expect(authors).toContain('Ręczna O.')
  })

  it('nie dubluje opinii startowej dodanej wcześniej ręcznie', async () => {
    const adam = (await findAll()).find((review) => review.seedKey === 'adam-p')
    await payload.update({
      collection: 'reviews',
      id: adam?.id ?? 0,
      data: { seedKey: null },
    })
    const { reviews } = await seedReviews(payload)
    expect(reviews.created).toBe(0)
  })
})

describe('kolekcja opinii', () => {
  it('publicznie widać tylko widoczne opinie, bez klucza startowego', async () => {
    await payload.create({ collection: 'reviews', data: { ...manualReview, visible: false } })
    const { docs } = await payload.find({
      collection: 'reviews',
      overrideAccess: false,
      pagination: false,
    })
    expect(docs.length).toBeGreaterThan(0)
    expect(docs.every((review) => review.visible)).toBe(true)
    expect(docs.every((review) => review.seedKey === undefined)).toBe(true)
  })

  it('niezalogowany nie doda opinii', async () => {
    await expect(
      payload.create({ collection: 'reviews', data: manualReview, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('odrzuca za krótką treść, brak oceny i datę z przyszłości', async () => {
    const tomorrow = new Date(Date.now() + 2 * 86_400_000).toISOString()
    for (const invalid of [{ text: 'Krótko' }, { rating: 0 }, { date: tomorrow }]) {
      await expect(
        payload.create({ collection: 'reviews', data: { ...manualReview, ...invalid } }),
      ).rejects.toThrow()
    }
  })

  it('puste identyfikatory Google się nie kłócą, a powtórzony jest odrzucany', async () => {
    await payload.create({ collection: 'reviews', data: { ...manualReview, externalId: '' } })
    await payload.create({ collection: 'reviews', data: { ...manualReview, externalId: '' } })
    await payload.create({ collection: 'reviews', data: { ...manualReview, externalId: 'g-1' } })
    await expect(
      payload.create({ collection: 'reviews', data: { ...manualReview, externalId: 'g-1' } }),
    ).rejects.toThrow()
  })

  it('zapis ustawień nad listą nie kasuje nagłówka sekcji ani danych kancelarii', async () => {
    const before = await payload.findGlobal({ slug: 'site-settings' })
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { reviews: { heading: 'Własny nagłówek' } },
    })
    const after = await payload.updateGlobal({
      slug: 'site-settings',
      data: { reviews: { showOnContact: true, limit: 4 } },
    })
    expect(after.reviews).toMatchObject({
      heading: 'Własny nagłówek',
      showOnHome: true,
      showOnContact: true,
      limit: 4,
    })
    expect(after.phone).toBe(before.phone)
  })
})
