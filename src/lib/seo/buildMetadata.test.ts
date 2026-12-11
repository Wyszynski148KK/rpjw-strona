import { buildMetadata } from './buildMetadata'

describe('buildMetadata – robots', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('na stagingu każda strona ma noindex, nofollow', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'staging')
    const metadata = buildMetadata({ path: '/oferta', fallbackTitle: 'Oferta' })
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('na produkcji strona jest indeksowana, chyba że ustawiono noindex', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    expect(buildMetadata({ path: '/oferta', fallbackTitle: 'Oferta' }).robots).toBeUndefined()
    expect(
      buildMetadata({ path: '/oferta', fallbackTitle: 'Oferta', meta: { noindex: true } }).robots,
    ).toEqual({ index: false, follow: true })
  })
})
