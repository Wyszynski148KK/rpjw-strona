import { auditSite } from '.'
import { checkJsonLd } from './checkJsonLd'
import { checkLinks, clicksFromHome } from './checkLinks'
import { checkPage, checkPages } from './checkPages'
import { readSitemapUrls } from './crawlSite'
import { parsePage, toInternalPath } from './parsePage'

import type { AuditedPage } from './types'

const siteUrl = 'https://rpjw.pl'

const office = {
  '@type': ['LegalService', 'Attorney'],
  '@id': '#kancelaria',
  name: 'Kancelaria',
  url: siteUrl,
  telephone: '+48 500 600 700',
  email: 'biuro@example.pl',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'ul. Testowa 1',
    postalCode: '40-001',
    addressLocality: 'Katowice',
    addressCountry: 'PL',
  },
  areaServed: 'Polska',
  logo: '/logo.png',
  image: '/logo.png',
}

const siteGraph = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    office,
    { '@type': 'Person', name: 'Jerzy Wyszyński' },
    { '@type': 'WebSite', name: 'Kancelaria', url: siteUrl, potentialAction: {} },
  ],
})

const breadcrumbs = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Strona główna' }],
})

function page(path: string, overrides: Partial<AuditedPage> = {}): AuditedPage {
  return {
    path,
    status: 200,
    location: null,
    title: `Tytuł o długości trzydziestu znaków ${path}`,
    description: `Opis strony ${path}, który ma co najmniej siedemdziesiąt znaków, żeby przejść audyt SEO.`,
    canonical: path === '/' ? siteUrl : `${siteUrl}${path}`,
    h1Count: 1,
    noindexSignals: [],
    jsonLd: path === '/' ? [siteGraph] : [siteGraph, breadcrumbs],
    images: [],
    openGraphImage: '/og.png',
    links: [],
    ...overrides,
  }
}

function site(...pages: AuditedPage[]) {
  return {
    siteUrl,
    sitemapPaths: pages.map(({ path }) => path),
    pages: new Map(pages.map((item) => [item.path, item])),
  }
}

describe('parsePage', () => {
  it('czyta z HTML dane potrzebne do audytu', () => {
    const html = `<html><head><title>Tytuł</title><meta name="description" content="Opis">
      <link rel="canonical" href="${siteUrl}/oferta"><meta name="robots" content="noindex, follow"></head>
      <body><h1>A</h1><h1>B</h1><img src="/a.jpg"><img src="/b.jpg" alt="">
      <a href="/kontakt#mapa">K</a><a href="/kontakt">K</a><a href="tel:+48500">T</a></body></html>`
    expect(
      parsePage({ path: '/oferta', status: 200, location: null, xRobotsTag: null, html }, siteUrl),
    ).toMatchObject({
      title: 'Tytuł',
      description: 'Opis',
      canonical: `${siteUrl}/oferta`,
      h1Count: 2,
      noindexSignals: ['meta robots: noindex, follow'],
      images: [
        { src: '/a.jpg', hasAlt: false },
        { src: '/b.jpg', hasAlt: true },
      ],
      links: ['/kontakt'],
    })
  })

  it('pomija linki zewnętrzne, kotwice, panel i API', () => {
    const links = ['https://kirp.pl', '#tresc', 'mailto:a@b.pl', '/admin', '/api/media/file/a.jpg']
    expect(links.map((href) => toInternalPath(href, siteUrl))).toEqual(links.map(() => null))
    expect(toInternalPath(`${siteUrl}/blog?page=2`, siteUrl)).toBe('/blog?page=2')
  })
})

describe('checkPage', () => {
  it('nie zgłasza błędów dla poprawnej strony', () => {
    expect(checkPage(page('/'), siteUrl)).toEqual([])
    expect(checkPage(page('/oferta'), siteUrl)).toEqual([])
  })

  it.each([
    [{ status: 404 }, 'status 404'],
    [{ h1Count: 2 }, 'H1: 2'],
    [{ title: 'Krótki' }, 'title ma 6 znaków'],
    [{ description: '' }, 'description ma 0 znaków'],
    [{ canonical: `${siteUrl}/oferta/` }, 'canonical'],
    [{ noindexSignals: ['meta robots: noindex'] }, 'noindex'],
    [{ images: [{ src: '/a.jpg', hasAlt: false }] }, 'obraz bez alt: /a.jpg'],
    [{ openGraphImage: null }, 'brak og:image'],
    [{ jsonLd: [siteGraph] }, 'BreadcrumbList'],
  ])('zgłasza %o', (overrides, message) => {
    const issues = checkPage(page('/oferta', overrides), siteUrl)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toContain(message)
  })

  it('zgłasza zduplikowane tytuły', () => {
    const title = 'Ten sam tytuł na dwóch różnych stronach'
    expect(checkPages(site(page('/a', { title }), page('/b', { title })))).toEqual([
      { path: '/a, /b', message: `zduplikowany title: „${title}”` },
    ])
  })
})

describe('checkJsonLd', () => {
  it('scala odwołanie po @id z pełnym opisem', () => {
    const service = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Umowy',
      url: siteUrl,
      areaServed: 'Polska',
      provider: { '@type': ['LegalService', 'Attorney'], '@id': '#kancelaria', name: 'Kancelaria' },
    })
    expect(checkJsonLd('/specjalizacje/umowy', [siteGraph, breadcrumbs, service])).toEqual([])
    expect(checkJsonLd('/specjalizacje/umowy', [siteGraph, breadcrumbs])).toEqual([
      'brak danych strukturalnych Service',
    ])
  })

  it('zgłasza błędny JSON i oceny', () => {
    const rating = JSON.stringify({ '@context': 'https://schema.org', '@type': 'AggregateRating' })
    expect(checkJsonLd('/', [siteGraph, '{', rating])).toEqual([
      'JSON-LD nie jest poprawnym JSON-em',
      'JSON-LD zawiera niedozwolony typ AggregateRating',
    ])
  })
})

describe('checkLinks', () => {
  it('zgłasza linki do 404, do przekierowań i strony bez linków', () => {
    const input = site(page('/', { links: ['/stary', '/brak'] }), page('/sierota'))
    input.pages.set('/stary', page('/stary', { status: 301, location: '/nowy' }))
    input.pages.set('/brak', page('/brak', { status: 404 }))
    expect(checkLinks(input).map(({ message }) => message)).toEqual([
      'link do /stary prowadzi przez przekierowanie 301 → /nowy',
      'link do /brak zwraca status 404',
      'strona bez linków przychodzących (orphan page)',
    ])
  })

  it('liczy kliknięcia od strony głównej', () => {
    const input = site(
      page('/', { links: ['/1'] }),
      page('/1', { links: ['/2'] }),
      page('/2', { links: ['/3'] }),
      page('/3', { links: ['/4'] }),
      page('/4'),
    )
    expect(clicksFromHome(input.pages).get('/4')).toBe(4)
    expect(checkLinks(input)).toEqual([
      { path: '/4', message: 'strona osiągalna w 4 kliknięciach (maks. 3)' },
    ])
  })
})

describe('auditSite', () => {
  it('czyta adresy stron z sitemapy, bez adresów obrazów', () => {
    expect(
      readSitemapUrls(
        `<urlset><url><loc>${siteUrl}</loc><image:image><image:loc>${siteUrl}/a.jpg</image:loc></image:image></url></urlset>`,
      ),
    ).toEqual([siteUrl])
  })

  it('przerywa, gdy nie ma sitemapy', async () => {
    const fetcher = async () => new Response(null, { status: 404 })
    await expect(auditSite({ baseUrl: siteUrl, fetcher })).rejects.toThrow('status 404')
  })
})
