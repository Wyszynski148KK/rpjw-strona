import { getSiteEnv, isStagingSite } from './siteEnv'

describe('siteEnv', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('rozpoznaje staging i produkcję', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'staging')
    expect(getSiteEnv()).toBe('staging')
    expect(isStagingSite()).toBe(true)

    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    expect(getSiteEnv()).toBe('production')
    expect(isStagingSite()).toBe(false)
  })

  it('brak lub nieznana wartość oznacza środowisko deweloperskie', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', '')
    expect(getSiteEnv()).toBe('development')

    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'test')
    expect(getSiteEnv()).toBe('development')
    expect(isStagingSite()).toBe(false)
  })
})
