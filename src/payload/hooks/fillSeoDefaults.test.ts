import { fillSeoDefaults } from './fillSeoDefaults'

import type { CollectionBeforeChangeHook, PayloadRequest } from 'payload'

type HookArgs = Parameters<CollectionBeforeChangeHook>[0]

const req = {
  payload: {
    findGlobal: vi.fn(async () => ({ defaultSeo: { titleTemplate: '%s | Kancelaria' } })),
  },
} as unknown as PayloadRequest

function run(collection: Parameters<typeof fillSeoDefaults>[0], data: Record<string, unknown>) {
  return fillSeoDefaults(collection)({ data, req } as unknown as HookArgs)
}

describe('fillSeoDefaults', () => {
  it('uzupełnia puste meta specjalizacji z nazwy i leadu', async () => {
    const result = await run('specializations', {
      name: 'Spadki',
      lead: 'Pomagam w sprawach spadkowych.',
    })
    expect(result.meta).toEqual({
      title: 'Spadki – radca prawny Jerzy Wyszyński',
      description: 'Pomagam w sprawach spadkowych.',
    })
  })

  it('tytuł strony buduje z szablonu w ustawieniach', async () => {
    const result = await run('pages', { title: 'Kontakt', meta: {} })
    expect(result.meta.title).toBe('Kontakt | Kancelaria')
  })

  it('nie nadpisuje wartości wpisanych ręcznie', async () => {
    const meta = { title: 'Własny tytuł', description: 'Własny opis', image: 3 }
    const result = await run('posts', { title: 'Wpis', excerpt: 'Zajawka', meta })
    expect(result.meta).toEqual(meta)
  })

  it('opis wpisu bierze z zajawki, a pusty zostawia pusty', async () => {
    expect((await run('posts', { title: 'Wpis', excerpt: 'Zajawka' })).meta.description).toBe(
      'Zajawka',
    )
    expect((await run('categories', { name: 'Windykacja' })).meta.description).toBeUndefined()
  })
})
