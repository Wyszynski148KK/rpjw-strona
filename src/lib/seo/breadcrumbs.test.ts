import { buildBreadcrumbJsonLd, toAbsoluteUrl } from './breadcrumbs'
import { serializeJsonLd } from './jsonLd'

describe('breadcrumbs JSON-LD', () => {
  it('buduje adresy bezwzględne bez końcowego slasha', () => {
    expect(toAbsoluteUrl('/', 'https://rpjw.pl')).toBe('https://rpjw.pl')
    expect(toAbsoluteUrl('/oferta', 'https://rpjw.pl/')).toBe('https://rpjw.pl/oferta')
  })

  it('buduje BreadcrumbList z pozycjami', () => {
    const data = buildBreadcrumbJsonLd(
      [
        { label: 'Strona główna', href: '/' },
        { label: 'Oferta', href: '/oferta' },
      ],
      'https://rpjw.pl',
    )
    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Strona główna', item: 'https://rpjw.pl' },
        { '@type': 'ListItem', position: 2, name: 'Oferta', item: 'https://rpjw.pl/oferta' },
      ],
    })
  })

  it('serializacja chroni przed zamknięciem znacznika script', () => {
    expect(serializeJsonLd({ name: '</script><b>' })).not.toContain('</script>')
  })
})
