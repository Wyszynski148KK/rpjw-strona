import { buildRobotsTxt, resolveRobotsMeta } from './robots'

describe('robots', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('staging blokuje całą stronę i nie podaje sitemapy', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'staging')
    expect(buildRobotsTxt()).toEqual({ rules: { userAgent: '*', disallow: '/' } })
  })

  it('produkcja pozwala indeksować stronę i media, blokuje trasy techniczne', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl')
    const robots = buildRobotsTxt()

    expect(robots.sitemap).toBe('https://rpjw.pl/sitemap.xml')
    expect(robots.rules).toEqual({
      userAgent: '*',
      allow: ['/', '/api/media/'],
      disallow: ['/admin', '/api/', '/next/', '/dev/'],
    })
  })

  it('meta robots na stagingu zawsze noindex, nofollow', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'staging')
    expect(resolveRobotsMeta(false)).toEqual({ index: false, follow: false })
    expect(resolveRobotsMeta(true)).toEqual({ index: false, follow: false })
  })

  it('meta robots poza stagingiem zależy od ustawienia strony', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    expect(resolveRobotsMeta(false)).toBeUndefined()
    expect(resolveRobotsMeta(true)).toEqual({ index: false, follow: true })
  })
})
