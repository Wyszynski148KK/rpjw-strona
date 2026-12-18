import {
  buildBlogPostingJsonLd,
  buildLawyerJsonLd,
  buildLegalServiceJsonLd,
  buildServiceJsonLd,
  buildSiteGraphJsonLd,
  buildWebsiteJsonLd,
  parseOpeningHours,
} from '.'

import type { SiteSetting } from '@/types/payload-types'

const settings = {
  id: 1,
  officeName: 'Kancelaria Testowa',
  address: { street: 'ul. Testowa 1/2', postalCode: '40-001', city: 'Katowice' },
  phone: '+48 500 600 700',
  email: 'biuro@example.pl',
  meetingHours: 'Spotkania (online i stacjonarne): pon.–sob., godz. 15:30–21:30',
  consultationPriceGross: '369 – 615 zł brutto',
  nip: '1234567890',
  registryNumber: 'KT 1',
  mapCoordinates: { latitude: 50.26, longitude: 19.02 },
  googleProfileUrl: 'https://g.page/test',
  facebookUrl: null,
  defaultSeo: { description: 'Opis kancelarii' },
} as unknown as SiteSetting

describe('dane strukturalne', () => {
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl'))
  afterEach(() => vi.unstubAllEnvs())

  it('LegalService i Attorney z danymi z ustawień', () => {
    expect(buildLegalServiceJsonLd({ settings, specializationNames: ['Umowy'] })).toMatchObject({
      '@type': ['LegalService', 'Attorney'],
      '@id': 'https://rpjw.pl/#kancelaria',
      name: 'Kancelaria Testowa',
      url: 'https://rpjw.pl',
      logo: expect.stringMatching(/^https:\/\/rpjw\.pl\/brand\//),
      image: expect.stringMatching(/^https:/),
      telephone: '+48 500 600 700',
      email: 'biuro@example.pl',
      taxID: '1234567890',
      description: 'Opis kancelarii',
      address: { streetAddress: 'ul. Testowa 1/2', postalCode: '40-001' },
      geo: { latitude: 50.26, longitude: 19.02 },
      openingHoursSpecification: [{ opens: '15:30', closes: '21:30' }],
      areaServed: { name: 'Polska' },
      priceRange: '369 – 615 zł brutto',
      knowsAbout: ['Umowy'],
      sameAs: ['https://g.page/test'],
    })
  })

  it('pomija puste dane zamiast podawać puste pola', () => {
    const minimal = {
      ...settings,
      nip: null,
      meetingHours: null,
      mapCoordinates: undefined,
      googleProfileUrl: null,
      consultationPriceGross: null,
    } as unknown as SiteSetting
    const data = buildLegalServiceJsonLd({ settings: minimal, specializationNames: [] })
    for (const key of ['taxID', 'openingHoursSpecification', 'geo', 'sameAs', 'priceRange']) {
      expect(data).not.toHaveProperty(key)
    }
  })

  it('Person z numerem wpisu i izbą, WebSite z wyszukiwarką', () => {
    expect(buildLawyerJsonLd(settings)).toMatchObject({
      '@type': 'Person',
      name: 'Jerzy Wyszyński',
      jobTitle: 'Radca prawny',
      url: 'https://rpjw.pl/o-mnie',
      hasCredential: { identifier: 'KT 1' },
      memberOf: { name: 'Okręgowa Izba Radców Prawnych w Katowicach' },
    })
    expect(buildWebsiteJsonLd(settings)).toMatchObject({
      potentialAction: {
        target: { urlTemplate: 'https://rpjw.pl/szukaj?q={search_term_string}' },
      },
    })
  })

  it('graf strony nie zawiera ocen ani opinii', () => {
    const graph = JSON.stringify(buildSiteGraphJsonLd({ settings, specializationNames: [] }))
    expect(graph).not.toMatch(/Review|AggregateRating/)
    expect(JSON.parse(graph)['@graph']).toHaveLength(3)
  })

  it('Service wskazuje kancelarię, obszar i adres', () => {
    expect(
      buildServiceJsonLd({
        name: 'Umowy',
        description: 'Opis',
        path: '/specjalizacje/umowy',
        providerName: 'Kancelaria Testowa',
      }),
    ).toMatchObject({
      '@type': 'Service',
      name: 'Umowy',
      url: 'https://rpjw.pl/specjalizacje/umowy',
      areaServed: { name: 'Polska' },
      provider: { '@id': 'https://rpjw.pl/#kancelaria' },
    })
  })

  it('BlogPosting łączy autora z osobą i podaje daty', () => {
    const base = {
      title: 'Wpis',
      description: 'Opis',
      path: '/blog/wpis',
      publishedAt: '2026-11-12T10:00:00.000Z',
      publisherName: 'Kancelaria Testowa',
    }
    expect(
      buildBlogPostingJsonLd({ ...base, authorName: 'Jerzy Wyszyński', image: '/a.webp' }),
    ).toMatchObject({
      '@type': 'BlogPosting',
      author: { '@id': 'https://rpjw.pl/#jerzy-wyszynski', name: 'Jerzy Wyszyński' },
      datePublished: base.publishedAt,
      dateModified: base.publishedAt,
      image: 'https://rpjw.pl/a.webp',
      mainEntityOfPage: { '@id': 'https://rpjw.pl/blog/wpis' },
    })
    expect(
      buildBlogPostingJsonLd({ ...base, authorName: 'Inna Osoba', modifiedAt: '2026-12-01' }),
    ).toMatchObject({
      author: { '@type': 'Person', name: 'Inna Osoba' },
      dateModified: '2026-12-01',
      image: 'https://rpjw.pl/brand/sygnet-kancelaria-radcy-prawnego.png',
    })
  })
})

describe('parseOpeningHours', () => {
  it('czyta dni i godziny ze zdania w ustawieniach', () => {
    expect(parseOpeningHours(settings.meetingHours)).toMatchObject({
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '15:30',
      closes: '21:30',
    })
    expect(parseOpeningHours('śr., godz. 9.00–12.00')).toMatchObject({
      dayOfWeek: ['Wednesday'],
      opens: '09:00',
      closes: '12:00',
    })
  })

  it('nie zgaduje, gdy tekst jest niepełny', () => {
    expect(parseOpeningHours('Spotkania po uzgodnieniu')).toBeNull()
    expect(parseOpeningHours('pon.–pt.')).toBeNull()
    expect(parseOpeningHours(null)).toBeNull()
  })
})
