import { createRedirectOnSlugChange } from './createRedirectOnSlugChange'

import type { CollectionAfterChangeHook } from 'payload'

type HookArgs = Parameters<CollectionAfterChangeHook>[0]

const api = {
  find: vi.fn(async (): Promise<{ docs: { id: number }[] }> => ({ docs: [] })),
  create: vi.fn(async () => ({})),
  update: vi.fn(async () => ({})),
  delete: vi.fn(async () => ({})),
  logger: { info: vi.fn() },
}

function run(overrides: Record<string, unknown> = {}) {
  return createRedirectOnSlugChange('posts')({
    doc: { id: 7, slug: 'nowy', _status: 'published' },
    previousDoc: { id: 7, slug: 'stary', _status: 'published' },
    operation: 'update',
    req: { payload: api },
    context: {},
    ...overrides,
  } as unknown as HookArgs)
}

const redirect = {
  from: '/blog/stary',
  to: { type: 'reference', reference: { relationTo: 'posts', value: 7 } },
  type: '301',
}

describe('createRedirectOnSlugChange', () => {
  beforeEach(() => vi.clearAllMocks())

  it('po zmianie sluga tworzy przekierowanie 301 ze starego adresu na dokument', async () => {
    await run()
    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'redirects', data: redirect }),
    )
  })

  it('usuwa przekierowanie wychodzące z nowego adresu, żeby nie powstała pętla', async () => {
    await run()
    expect(api.delete).toHaveBeenCalledWith(
      expect.objectContaining({ where: { from: { equals: '/blog/nowy' } } }),
    )
  })

  it('aktualizuje istniejące przekierowanie zamiast tworzyć duplikat', async () => {
    api.find.mockResolvedValueOnce({ docs: [{ id: 3 }] })
    await run()
    expect(api.update).toHaveBeenCalledWith(expect.objectContaining({ id: 3, data: redirect }))
    expect(api.create).not.toHaveBeenCalled()
  })

  it.each([
    ['slug bez zmian', { previousDoc: { id: 7, slug: 'nowy', _status: 'published' } }],
    ['wcześniej szkic', { previousDoc: { id: 7, slug: 'stary', _status: 'draft' } }],
    ['zapis szkicu', { doc: { id: 7, slug: 'nowy', _status: 'draft' } }],
    ['nowy dokument', { operation: 'create' }],
    ['seed', { context: { skipRedirectOnSlugChange: true } }],
  ])('nie tworzy przekierowania: %s', async (_name, overrides) => {
    await run(overrides)
    expect(api.create).not.toHaveBeenCalled()
    expect(api.update).not.toHaveBeenCalled()
  })
})
