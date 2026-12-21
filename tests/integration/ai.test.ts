import { createLocalReq } from 'payload'

import { aiPublishBlockedMessage } from '@/config/ai'
import { mockResponses } from '@/lib/ai/mock/fixtures'
import { aiRateLimiter } from '@/lib/ai/rateLimit'
import { findSiteSamples } from '@/lib/ai/samples'
import { getMonthlyTokens } from '@/lib/ai/usage'
import { aiEndpoints } from '@/payload/endpoints/ai'
import { seed } from '@/payload/seed/seed'
import { seedAiStyle } from '@/payload/seed/styleSamples/seedAiStyle'

import { getTestPayload } from './getTestPayload'

import type { StyleSampleRecord } from '@/payload/seed/styleSamples/styleSampleRecord'
import type { Post, User } from '@/types/payload-types'
import type { Payload, PayloadRequest } from 'payload'

let payload: Payload
let admin: User

const validInputs: Record<string, unknown> = {
  'blog-draft': { topic: 'Najem', length: 'short' },
  titles: { topic: 'Najem' },
  'seo-meta': { title: 'Najem' },
  improve: { mode: 'style', text: 'Tekst' },
  'page-text': { mode: 'shorten', text: 'Tekst' },
  specialization: { name: 'Umowy', points: ['Analiza umowy'] },
}

const actions = Object.keys(validInputs)

const lexicalParagraph = (text: string): NonNullable<Post['content']> => ({
  root: {
    type: 'root',
    version: 1,
    format: '',
    indent: 0,
    direction: null,
    children: [{ type: 'paragraph', version: 1, children: [{ type: 'text', version: 1, text }] }],
  },
})

async function call(action: string, body: unknown, user: User | null = admin): Promise<Response> {
  const endpoint = aiEndpoints.find(({ path }) => path === `/ai/${action}`)
  if (!endpoint) throw new Error(`Brak endpointu ${action}`)
  const req = await createLocalReq(
    { user: user ? { ...user, collection: 'users' } : undefined },
    payload,
  )
  return endpoint.handler(Object.assign(req, { json: async () => body }) as PayloadRequest)
}

const setAiEnabled = (aiEnabled: boolean) =>
  payload.updateGlobal({
    slug: 'site-settings',
    data: { aiEnabled },
    context: { disableRevalidate: true },
  })

const clearUsage = () => payload.delete({ collection: 'ai-usage', where: { id: { exists: true } } })

beforeAll(async () => {
  payload = await getTestPayload()
  await seed(payload)
  const { docs } = await payload.find({
    collection: 'users',
    where: { email: { equals: 'admin@example.com' } },
  })
  admin = docs[0]
})

beforeEach(async () => {
  vi.stubEnv('AI_ENABLED', 'true')
  vi.stubEnv('AI_MOCK', 'true')
  vi.stubEnv('AI_MONTHLY_TOKEN_LIMIT', '100000')
  aiRateLimiter.reset()
  await clearUsage()
  await setAiEnabled(true)
})

afterEach(() => vi.unstubAllEnvs())

describe('endpointy AI', () => {
  it.each(actions)('%s: 401 bez logowania', async (action) => {
    expect((await call(action, validInputs[action], null)).status).toBe(401)
  })

  it.each(actions)('%s: 403 przy wyłączonym AI w ustawieniach i w środowisku', async (action) => {
    await setAiEnabled(false)
    expect((await call(action, validInputs[action])).status).toBe(403)
    await setAiEnabled(true)
    vi.stubEnv('AI_ENABLED', 'false')
    expect((await call(action, validInputs[action])).status).toBe(403)
  })

  it.each(actions)('%s: 400 przy błędnych i za długich danych', async (action) => {
    expect((await call(action, undefined)).status).toBe(400)
    const tooLong = { ...(validInputs[action] as object), text: 'a'.repeat(8_001) }
    const oversized = {
      ...tooLong,
      topic: 'a'.repeat(301),
      title: 'a'.repeat(301),
      name: 'a'.repeat(301),
    }
    const response = await call(action, oversized)
    expect(response.status).toBe(400)
    expect(((await response.json()) as { error: string }).error).toContain('za długi')
  })

  it('429 po wyczerpaniu miesięcznego limitu', async () => {
    vi.stubEnv('AI_MONTHLY_TOKEN_LIMIT', '1000')
    expect((await call('titles', validInputs.titles)).status).toBe(200)
    const blocked = await call('titles', validInputs.titles)
    expect(blocked.status).toBe(429)
    expect(((await blocked.json()) as { error: string }).error).toContain('1. dnia')
  })

  it('429 po 30 zapytaniach w ciągu godziny', async () => {
    for (let index = 0; index < 30; index++) aiRateLimiter.consume(String(admin.id))
    expect((await call('titles', validInputs.titles)).status).toBe(429)
  })

  it('zwraca propozycje i zapisuje użycie', async () => {
    const response = await call('titles', validInputs.titles)
    expect(response.status).toBe(200)
    expect(((await response.json()) as { titles: string[] }).titles).toHaveLength(5)
    const { docs } = await payload.find({ collection: 'ai-usage', depth: 0 })
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({
      action: 'titles',
      user: admin.id,
      model: 'mock',
      inputTokens: 1000,
      outputTokens: 400,
      limitTokens: 1400,
    })
  })

  it('każda akcja odpowiada poprawnie z mockiem', async () => {
    for (const action of actions) {
      const response = await call(action, validInputs[action])
      expect(response.status, action).toBe(200)
      await response.text()
    }
  })

  it('szkic przychodzi strumieniem i kończy się ostrzeżeniami', async () => {
    const response = await call('blog-draft', validInputs['blog-draft'])
    const events = (await response.text())
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line) as { type: string; text?: string; warnings?: string[] })
    expect(events.length).toBeGreaterThan(3)
    expect(events.map(({ text }) => text ?? '').join('')).toBe(mockResponses['blog-draft'])
    expect(events.at(-1)).toMatchObject({ type: 'done' })
    expect(events.at(-1)?.warnings?.[0]).toContain('DO WERYFIKACJI')
    const { totalDocs } = await payload.count({ collection: 'ai-usage' })
    expect(totalDocs).toBe(1)
  })

  it('jedno wywołanie szkicu to jeden wpis użycia i jedno doliczenie do limitu', async () => {
    expect(await getMonthlyTokens(payload)).toBe(0)
    await (await call('blog-draft', validInputs['blog-draft'])).text()
    const { docs } = await payload.find({ collection: 'ai-usage', depth: 0 })
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({
      action: 'blog-draft',
      inputTokens: 1000,
      outputTokens: 400,
      limitTokens: 1400,
    })
    expect(await getMonthlyTokens(payload)).toBe(1400)
  })

  it('użycia AI nie widać bez logowania', async () => {
    await expect(payload.find({ collection: 'ai-usage', overrideAccess: false })).rejects.toThrow()
  })
})

describe('publikacja tekstu z AI', () => {
  it('jest zablokowana bez weryfikacji, a szkic zapisuje się normalnie', async () => {
    const { docs } = await payload.find({ collection: 'specializations', limit: 1, depth: 0 })
    const { id } = docs[0]
    const update = (data: object, draft = false) =>
      payload.update({
        collection: 'specializations',
        id,
        data,
        draft,
        context: { disableRevalidate: true },
      })
    await expect(
      update({ _status: 'draft', aiGenerated: true, aiVerified: false }, true),
    ).resolves.toBeTruthy()
    await expect(
      update({ _status: 'published', aiGenerated: true, aiVerified: false }),
    ).rejects.toThrow(aiPublishBlockedMessage)
    await expect(
      update({ _status: 'published', aiGenerated: true, aiVerified: true }),
    ).resolves.toMatchObject({ _status: 'published' })
  })

  it('działa tak samo dla stron', async () => {
    const data = { title: 'Strona AI', slug: 'strona-ai', type: 'standard' as const }
    const context = { disableRevalidate: true }
    await expect(
      payload.create({
        collection: 'pages',
        data: { ...data, _status: 'published', aiGenerated: true },
        context,
      }),
    ).rejects.toThrow(aiPublishBlockedMessage)
  })
})

describe('styl autora', () => {
  const records: StyleSampleRecord[] = [
    { title: 'Najem', part: 1, parts: 1, kind: 'post', text: 'Tekst o najmie.', characters: 15 },
  ]

  it('seed jest idempotentny i nie rusza ręcznych próbek ani opisu', async () => {
    await payload.updateGlobal({
      slug: 'ai-style',
      data: {
        styleDescription: 'Mój opis',
        samples: [{ title: 'Ręczna', kind: 'other', text: 'Własny tekst.' }],
      },
    })
    expect((await seedAiStyle(payload, records)).aiStyle.created).toBe(1)
    expect((await seedAiStyle(payload, records)).aiStyle).toMatchObject({ created: 0, skipped: 1 })
    const style = await payload.findGlobal({ slug: 'ai-style', depth: 0 })
    expect(style.styleDescription).toBe('Mój opis')
    expect(style.samples?.map(({ title }) => title)).toEqual(['Ręczna', 'Najem'])
  })

  it('kopiuje treść wybranego wpisu i wymaga tytułu albo wpisu', async () => {
    const { docs } = await payload.find({ collection: 'posts', limit: 1, depth: 0 })
    const [post] = docs
    const saveSamples = (samples: { kind: 'post'; post?: number }[]) =>
      payload.updateGlobal({
        slug: 'ai-style',
        data: { samples },
        depth: 0,
        user: { ...admin, collection: 'users' },
      })
    const setContent = (text: string) =>
      payload.update({
        collection: 'posts',
        id: post.id,
        data: { content: lexicalParagraph(text) },
        context: { disableRevalidate: true },
      })
    await setContent('Umowa najmu powinna być na piśmie.')
    const style = await saveSamples([{ kind: 'post', post: post.id }])
    expect(style.samples?.[0]).toMatchObject({
      title: post.title,
      text: 'Umowa najmu powinna być na piśmie.',
    })
    await setContent('[DO UZUPEŁNIENIA: treść]')
    await expect(saveSamples([{ kind: 'post', post: post.id }])).rejects.toThrow('nie ma jeszcze')
    await expect(saveSamples([{ kind: 'post' }])).rejects.toThrow()
  })

  it('krótkie próbki nie zawierają placeholderów i stron prawnych', async () => {
    const samples = await findSiteSamples(payload)
    expect(samples.length).toBeGreaterThan(0)
    expect(samples.map(({ text }) => text).join('\n')).not.toMatch(
      /\[DO UZUPEŁNIENIA|\[DO WERYFIKACJI|\{[a-z-]+\}/,
    )
    const { docs } = await payload.find({
      collection: 'pages',
      where: { type: { not_equals: 'standard' } },
      pagination: false,
    })
    const excluded = new Set(docs.map(({ id }) => id))
    expect(samples.some(({ collection, id }) => collection === 'pages' && excluded.has(id))).toBe(
      false,
    )
  })

  it('analiza zwraca tekst, a lista próbek wymaga logowania', async () => {
    const response = await call('style-analysis', {})
    expect(response.status).toBe(200)
    expect(((await response.json()) as { description: string }).description).toContain('Ton:')
    expect((await call('style-samples', undefined, null)).status).toBe(401)
    const list = (await (await call('style-samples', undefined)).json()) as { limit: number }
    expect(list.limit).toBe(30_000)
  })
})
