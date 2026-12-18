import { legalPagesSeed } from '@/payload/seed/data/pages/legal'
import { seedLegalPages } from '@/payload/seed/legalPages'
import { seed } from '@/payload/seed/seed'

import { getTestPayload } from './getTestPayload'

import type { CollectionSlug, Payload, RequiredDataFromCollectionSlug } from 'payload'

let payload: Payload

const seededCollections: CollectionSlug[] = [
  'users',
  'categories',
  'specializations',
  'pages',
  'posts',
  'redirects',
]

async function countAll(): Promise<Record<string, number>> {
  const entries = await Promise.all(
    seededCollections.map(
      async (collection) => [collection, (await payload.count({ collection })).totalDocs] as const,
    ),
  )
  return Object.fromEntries(entries)
}

beforeAll(async () => {
  payload = await getTestPayload()
  await seed(payload)
})

describe('seed dokumentów prawnych', () => {
  it('odświeża szablony, ale nie rusza dokumentu zweryfikowanego przez klienta', async () => {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'rodo' } },
      depth: 0,
    })
    const verified = {
      needsReview: false,
      legal: { sections: [{ heading: 'Treść klienta', points: [{ text: 'Sprawdzona.' }] }] },
    }
    await payload.update({ collection: 'pages', id: docs[0].id, data: verified })

    expect(await seedLegalPages(payload)).toEqual({
      legalPages: { created: 0, skipped: 1, updated: legalPagesSeed.length - 1 },
    })
    const rodo = await payload.findByID({ collection: 'pages', id: docs[0].id, depth: 0 })
    expect(rodo.legal?.sections?.map(({ heading }) => heading)).toEqual(['Treść klienta'])
    const privacy = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'polityka-prywatnosci' } },
      depth: 0,
    })
    expect(privacy.docs[0].needsReview).toBe(true)
    expect(JSON.stringify(privacy.docs[0].legal)).toContain('Hostinger')
  })
})

describe('seed', () => {
  it('uruchomiony dwa razy nie duplikuje danych', async () => {
    const before = await countAll()
    const summary = await seed(payload)
    const after = await countAll()
    expect(after).toEqual(before)
    expect(Object.values(summary).every((step) => step.created === 0)).toBe(true)
    expect(after.specializations).toBe(12)
    expect(after.categories).toBeGreaterThanOrEqual(4)
  })

  it('zapisuje dane kancelarii w Ustawieniach globalnych', async () => {
    const settings = await payload.findGlobal({ slug: 'site-settings' })
    expect(settings.phone).toBe('+48 531 455 995')
    expect(settings.registryNumber).toBe('KT 4100')
  })

  it('łączy specjalizacje z maksymalnie trzema powiązanymi', async () => {
    const { docs } = await payload.find({
      collection: 'specializations',
      where: { slug: { equals: 'umowy' } },
      depth: 0,
    })
    expect(docs[0].relatedSpecializations).toHaveLength(3)
    expect(docs[0].meta?.title).toBe('Umowy | Jerzy Wyszyński – radca prawny')
    expect((docs[0].meta?.description ?? '').length).toBeLessThanOrEqual(155)
  })
})

describe('SEO', () => {
  it('strony mają tytuły z prototypu, a puste opisy uzupełniają się przy zapisie', async () => {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'strona-glowna' } },
      depth: 0,
    })
    expect(docs[0].meta?.title).toBe('Jerzy Wyszyński Radca Prawny Kancelaria Radcy Prawnego')
    expect(docs[0].meta?.description).toBeTruthy()
    const category = await payload.create({
      collection: 'categories',
      data: { name: 'Prawo pracy', slug: 'prawo-pracy', description: 'Wpisy o prawie pracy.' },
    })
    expect(category.meta?.description).toBe('Wpisy o prawie pracy.')
    expect(category.meta?.title).toContain('Prawo pracy')
  })
})

describe('slug', () => {
  it('powstaje z tytułu bez polskich znaków', async () => {
    const doc = await payload.create({
      collection: 'specializations',
      data: {
        name: 'Zażółć gęślą jaźń – Łódź',
        icon: 'umowy',
        shortDescription: 'Opis',
        lead: 'Lead',
      } as RequiredDataFromCollectionSlug<'specializations'>,
    })
    expect(doc.slug).toBe('zazolc-gesla-jazn-lodz')
  })

  it('wpisany ręcznie jest normalizowany', async () => {
    const doc = await payload.create({
      collection: 'categories',
      data: { name: 'Spółki i umowy', slug: 'Spółki ŚLĄSK  ' },
    })
    expect(doc.slug).toBe('spolki-slask')
  })

  it('musi być unikalny', async () => {
    await expect(
      payload.create({
        collection: 'categories',
        data: { name: 'Windykacja 2', slug: 'windykacja' },
      }),
    ).rejects.toThrow()
  })

  it('po zmianie w opublikowanej stronie tworzy przekierowanie 301', async () => {
    const page = await payload.create({
      collection: 'pages',
      data: { title: 'Stary adres', slug: 'stary-adres', type: 'standard', _status: 'published' },
    })
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { slug: 'nowy-adres', _status: 'published' },
    })
    const { docs } = await payload.find({
      collection: 'redirects',
      where: { from: { equals: '/stary-adres' } },
      depth: 0,
    })
    expect(docs).toHaveLength(1)
    expect(docs[0].type).toBe('301')
    expect(docs[0].to?.reference).toEqual({ relationTo: 'pages', value: page.id })
  })
})

describe('kategorie', () => {
  it('nie da się usunąć kategorii z wpisami', async () => {
    const { docs } = await payload.find({
      collection: 'categories',
      where: { slug: { equals: 'kredyty-i-banki' } },
    })
    expect(docs[0].postCount).toBeGreaterThan(0)
    await expect(payload.delete({ collection: 'categories', id: docs[0].id })).rejects.toThrow(
      /Nie można usunąć kategorii/,
    )
  })
})

describe('wpisy', () => {
  it('liczą słowa i czas czytania', async () => {
    const { docs } = await payload.find({
      collection: 'posts',
      where: { slug: { equals: 'sankcja-kredytu-darmowego' } },
      draft: true,
    })
    expect(docs[0].wordCount).toBeGreaterThan(200)
    expect(docs[0].readingTime).toBeGreaterThan(0)
    expect(docs[0].publicationStatus).toBe('draft')
  })

  it('z zaplanowaną publikacją mają status „Zaplanowany”', async () => {
    const { docs } = await payload.find({
      collection: 'posts',
      where: { slug: { equals: 'rozliczenie-z-bankiem-po-wygranej-sprawie-frankowej' } },
      draft: true,
    })
    await payload.jobs.queue({
      task: 'schedulePublish',
      waitUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
      input: { type: 'publish', doc: { relationTo: 'posts', value: docs[0].id } },
    })
    const scheduled = await payload.findByID({ collection: 'posts', id: docs[0].id, draft: true })
    expect(scheduled.publicationStatus).toBe('scheduled')
  })

  it('rozpoznają zaplanowanie zapisane z panelu (id jako tekst)', async () => {
    const { docs } = await payload.find({
      collection: 'posts',
      where: {
        slug: {
          equals: 'dostales-pozew-od-firmy-windykacyjnej-sprawdz-co-zrobic-w-pierwszej-kolejnosci',
        },
      },
      draft: true,
    })
    await payload.db.create({
      collection: 'payload-jobs',
      data: {
        taskSlug: 'schedulePublish',
        waitUntil: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        input: { type: 'publish', doc: { relationTo: 'posts', value: String(docs[0].id) } },
      },
    })
    const scheduled = await payload.findByID({ collection: 'posts', id: docs[0].id, draft: true })
    expect(scheduled.publicationStatus).toBe('scheduled')
  })
})

describe('zapytania', () => {
  it('po oznaczeniu jako odpowiedziane zapisują datę odpowiedzi', async () => {
    const inquiry = await payload.create({
      collection: 'inquiries',
      data: {
        name: 'Jan Testowy',
        email: 'jan@example.com',
        message: 'Treść wiadomości testowej',
        source: 'homePage',
        status: 'new',
        consentText: 'Wyrażam zgodę na przetwarzanie moich danych w celu odpowiedzi na wiadomość.',
        consentAt: new Date().toISOString(),
      },
    })
    expect(inquiry.status).toBe('new')
    const answered = await payload.update({
      collection: 'inquiries',
      id: inquiry.id,
      data: { status: 'answered' },
    })
    expect(answered.answeredAt).toBeTruthy()
  })
})
