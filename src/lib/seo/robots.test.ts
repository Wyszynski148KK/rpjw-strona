import { aiSearchBots, aiTrainingBots, buildRobotsTxt, resolveRobotsMeta } from './robots'

describe('robots', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('staging blokuje całą stronę i nie podaje sitemapy', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'staging')
    expect(buildRobotsTxt({ allowSearchBots: true, allowTrainingBots: true })).toEqual({
      rules: { userAgent: '*', disallow: '/' },
    })
  })

  describe('produkcja', () => {
    beforeEach(() => {
      vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
      vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl')
    })

    const crawlRules = {
      allow: ['/', '/api/media/'],
      disallow: ['/admin', '/api', '/next/', '/szukaj', '/dziekujemy', '/dev'],
    }

    it('pozwala indeksować stronę i media, blokuje trasy techniczne', () => {
      const robots = buildRobotsTxt()
      expect(robots.sitemap).toBe('https://rpjw.pl/sitemap.xml')
      expect(robots.host).toBe('rpjw.pl')
      expect(robots.rules).toEqual([
        { userAgent: '*', ...crawlRules },
        { userAgent: aiSearchBots, ...crawlRules },
        { userAgent: aiTrainingBots, ...crawlRules },
      ])
    })

    it('przełączniki blokują wybraną grupę botów AI', () => {
      const robots = buildRobotsTxt({ allowSearchBots: true, allowTrainingBots: false })
      expect(robots.rules).toContainEqual({ userAgent: aiTrainingBots, disallow: '/' })
      expect(robots.rules).toContainEqual({ userAgent: aiSearchBots, ...crawlRules })
      expect(buildRobotsTxt({ allowSearchBots: false }).rules).toContainEqual({
        userAgent: aiSearchBots,
        disallow: '/',
      })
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
