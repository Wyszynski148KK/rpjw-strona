import { trackContentUpdate } from './trackContentUpdate'

import type { CollectionBeforeChangeHook } from 'payload'

type HookArgs = Parameters<CollectionBeforeChangeHook>[0]

const original = {
  id: 1,
  title: 'Tytuł',
  excerpt: 'Zajawka',
  content: { root: { children: [{ text: 'Treść' }] } },
  publishedAt: '2026-11-12T10:00:00.000Z',
}

function run(
  data: Record<string, unknown>,
  originalDoc: Record<string, unknown> = original,
  context: Record<string, unknown> = {},
  operation = 'update',
) {
  return trackContentUpdate({ data, originalDoc, operation, context } as unknown as HookArgs) as {
    contentUpdatedAt?: string
  }
}

describe('trackContentUpdate', () => {
  it('zapisuje datę po zmianie treści opublikowanego wpisu', () => {
    expect(run({ ...original, title: 'Nowy tytuł' }).contentUpdatedAt).toMatch(/^\d{4}-/)
    expect(
      run({ content: { root: { children: [{ text: 'Nowa treść' }] } } }).contentUpdatedAt,
    ).toBeDefined()
  })

  it('pomija zapis bez zmiany treści', () => {
    expect(run(structuredClone(original)).contentUpdatedAt).toBeUndefined()
    expect(run({ meta: { title: 'SEO' } }).contentUpdatedAt).toBeUndefined()
  })

  it('pomija szkice, nowe wpisy i seed', () => {
    expect(
      run({ title: 'Inny' }, { ...original, publishedAt: null }).contentUpdatedAt,
    ).toBeUndefined()
    expect(run({ title: 'Inny' }, original, { isSeed: true }).contentUpdatedAt).toBeUndefined()
    expect(run({ title: 'Inny' }, original, {}, 'create').contentUpdatedAt).toBeUndefined()
  })
})
