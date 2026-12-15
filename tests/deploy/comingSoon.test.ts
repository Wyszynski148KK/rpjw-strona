import { readFileSync } from 'node:fs'
import path from 'node:path'

import { getDirectionsUrl } from '@/components/sections/contact/MapFacade/mapUrls'
import { toMailtoHref, toTelHref } from '@/lib/utils/contact'
import { siteSettingsSeed } from '@/payload/seed/data/siteSettings'

const root = process.cwd()
const comingSoonDir = path.join(root, 'deploy', 'coming-soon')
const html = readFileSync(path.join(comingSoonDir, 'index.html'), 'utf8')
const document = new DOMParser().parseFromString(html, 'text/html')

const normalize = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim()
const { street, postalCode, city } = siteSettingsSeed.address
const fullAddress = `${street}, ${postalCode} ${city}`

function textNodes(): string[] {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const texts: string[] = []
  while (walker.nextNode()) texts.push(walker.currentNode.textContent ?? '')
  return texts
}

describe('deploy/coming-soon/index.html', () => {
  it('ma język polski, noindex, tytuł i favicon', () => {
    expect(document.documentElement.getAttribute('lang')).toBe('pl')
    expect(document.querySelector('meta[charset]')?.getAttribute('charset')).toBe('utf-8')
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex')
    expect(document.querySelector('meta[name="viewport"]')).not.toBeNull()
    expect(document.title).toBe('Radca prawny Jerzy Wyszyński – strona w przygotowaniu')
    expect(document.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe('/favicon.ico')
  })

  it('zawiera wymaganą treść i jeden nagłówek H1', () => {
    const headings = document.querySelectorAll('h1')
    expect(headings).toHaveLength(1)
    expect(normalize(headings[0].textContent)).toBe(siteSettingsSeed.officeName)
    expect(normalize(document.body.textContent)).toContain('Strona w przygotowaniu')
    expect(normalize(document.body.textContent)).toContain(
      'Zapraszamy do kontaktu telefonicznego lub mailowego.',
    )
  })

  it('ma dane kontaktowe zgodne z SiteSettings', () => {
    const contact = normalize(document.querySelector('address')?.textContent)
    expect(contact).toContain(fullAddress)
    expect(contact).toContain(siteSettingsSeed.secretariatHours)
    expect(document.querySelector('a[href^="tel:"]')?.getAttribute('href')).toBe(
      toTelHref(siteSettingsSeed.phone),
    )
    expect(normalize(document.querySelector('a[href^="tel:"]')?.textContent)).toBe(
      siteSettingsSeed.phone,
    )
    const mail = document.querySelector('a[href^="mailto:"]')
    expect(mail?.getAttribute('href')).toBe(toMailtoHref(siteSettingsSeed.email))
    expect(normalize(mail?.textContent)).toBe(siteSettingsSeed.email)
  })

  it('link „Wyznacz trasę” prowadzi do Google Maps z adresem kancelarii', () => {
    const link = [...document.querySelectorAll('a')].find(
      (anchor) => normalize(anchor.textContent) === 'Wyznacz trasę',
    )
    expect(link?.getAttribute('href')).toBe(getDirectionsUrl(null, fullAddress))
  })

  it('nie ma JavaScriptu, komentarzy ani zasobów zewnętrznych', () => {
    expect(document.querySelectorAll('script, iframe, link[rel="stylesheet"], form')).toHaveLength(
      0,
    )
    const inlineHandlers = [...document.querySelectorAll('*')].flatMap((element) =>
      element.getAttributeNames().filter((name) => name.startsWith('on')),
    )
    expect(inlineHandlers).toEqual([])
    expect(html).not.toMatch(/<!--/)
    expect(document.querySelector('style')?.textContent).not.toMatch(/\/\*/)
    expect(html).not.toMatch(/url\(|@import|@font-face/)

    const resources = [...document.querySelectorAll('[src], link[href]')].map(
      (element) => element.getAttribute('src') ?? element.getAttribute('href') ?? '',
    )
    for (const resource of resources) {
      expect(resource).toMatch(/^(data:|\/favicon\.ico$)/)
    }
    const links = [...document.querySelectorAll('a[href]')].map((anchor) =>
      anchor.getAttribute('href'),
    )
    for (const href of links) {
      expect(href).toMatch(/^(tel:|mailto:|https:\/\/www\.google\.com\/maps\/)/)
    }
  })

  it('logo jest wbudowane, ma opis i wymiary, zgodne z public/brand', () => {
    const logo = document.querySelector('img')
    expect(logo?.getAttribute('alt')).toMatch(/Jerzy Wyszyński/)
    expect(logo?.getAttribute('width')).toBe('1000')
    expect(logo?.getAttribute('height')).toBe('166')
    const brandLogo = readFileSync(
      path.join(root, 'public', 'brand', 'logo-kancelaria-radcy-prawnego-jasne.png'),
    ).toString('base64')
    expect(logo?.getAttribute('src')).toBe(`data:image/png;base64,${brandLogo}`)
  })

  it('favicon i robots.txt w katalogu strony', () => {
    expect(readFileSync(path.join(comingSoonDir, 'favicon.png'))).toEqual(
      readFileSync(path.join(root, 'public', 'brand', 'sygnet-kancelaria-radcy-prawnego.png')),
    )
    expect(readFileSync(path.join(comingSoonDir, 'robots.txt'), 'utf8')).toBe(
      'User-agent: *\nAllow: /\n',
    )
  })

  it('nie ma sierotek: jednoliterowe wyrazy połączone twardą spacją', () => {
    const orphans = textNodes().flatMap((text) => text.match(/(^|[\s(])[aiouwzAIOUWZ] /g) ?? [])
    expect(orphans).toEqual([])
    expect(html).toContain('Jerzy&nbsp;Wyszyński')
  })
})
