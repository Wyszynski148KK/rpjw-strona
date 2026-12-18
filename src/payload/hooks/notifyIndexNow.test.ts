import { notifyIndexNow } from './notifyIndexNow'

import type { CollectionAfterChangeHook } from 'payload'

type HookArgs = Parameters<CollectionAfterChangeHook>[0]

const queue = vi.fn(async (_job: unknown) => ({}))
const error = vi.fn()
const req = { payload: { jobs: { queue }, logger: { error } } }

const published = { id: 1, slug: 'wpis', _status: 'published' }

function change(context: Record<string, unknown> = {}) {
  const [hook] = notifyIndexNow('posts').afterChange
  return hook({ doc: published, previousDoc: {}, req, context } as unknown as HookArgs)
}

describe('notifyIndexNow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl')
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    vi.stubEnv('INDEXNOW_KEY', 'klucz-testowy-123')
  })
  afterEach(() => vi.unstubAllEnvs())

  it('dodaje zgłoszenie do kolejki', async () => {
    await change()
    expect(queue).toHaveBeenCalledWith({
      task: 'pingIndexNow',
      input: { urls: ['https://rpjw.pl/blog/wpis'] },
    })
  })

  it('milczy na stagingu i podczas seeda', async () => {
    await change({ isSeed: true })
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'staging')
    await change()
    expect(queue).not.toHaveBeenCalled()
  })

  it('błąd kolejki nie przerywa zapisu dokumentu', async () => {
    queue.mockRejectedValueOnce(new Error('brak bazy'))
    await expect(change()).resolves.toEqual(published)
    expect(error).toHaveBeenCalled()
  })
})
