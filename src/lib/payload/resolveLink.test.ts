import { resolveLink, resolveLinks } from './resolveLink'

import type { PayloadLink } from './resolveLink'

const contact = { phone: '+48 531 455 995', email: 'kontakt@example.pl' }

const pageReference = (slug: string) =>
  ({
    relationTo: 'pages',
    value: { id: 1, slug },
  }) as unknown as PayloadLink['reference']

describe('resolveLink', () => {
  it('buduje adres strony wewnętrznej ze sluga', () => {
    expect(
      resolveLink({ type: 'internal', label: 'Oferta', reference: pageReference('oferta') }),
    ).toEqual({ href: '/oferta', label: 'Oferta', newTab: false })
  })

  it('stronę główną kieruje na /', () => {
    expect(
      resolveLink({ type: 'internal', label: 'Start', reference: pageReference('strona-glowna') })
        ?.href,
    ).toBe('/')
  })

  it('buduje adres specjalizacji z prefiksem', () => {
    const reference = {
      relationTo: 'specializations',
      value: { id: 2, slug: 'umowy' },
    } as unknown as PayloadLink['reference']
    expect(resolveLink({ type: 'internal', label: 'Umowy', reference })?.href).toBe(
      '/specjalizacje/umowy',
    )
  })

  it('pomija link wewnętrzny bez pobranej strony docelowej', () => {
    const reference = { relationTo: 'pages', value: 5 } as PayloadLink['reference']
    expect(resolveLink({ type: 'internal', label: 'Oferta', reference })).toBeNull()
  })

  it('przekazuje adres zewnętrzny i nową kartę', () => {
    expect(
      resolveLink({
        type: 'external',
        label: 'Mapa',
        url: 'https://maps.example.com',
        newTab: true,
      }),
    ).toEqual({ href: 'https://maps.example.com', label: 'Mapa', newTab: true })
  })

  it('telefon i e-mail bierze z danych kancelarii', () => {
    expect(resolveLink({ type: 'phone', label: 'Zadzwoń' }, contact)?.href).toBe('tel:+48531455995')
    expect(resolveLink({ type: 'email', label: 'Napisz' }, contact)?.href).toBe(
      'mailto:kontakt@example.pl',
    )
  })

  it('pomija linki bez tekstu, typu „brak” lub bez danych', () => {
    expect(resolveLink({ type: 'external', label: '', url: '/blog' })).toBeNull()
    expect(resolveLink({ type: 'none', label: 'Nic' })).toBeNull()
    expect(resolveLink({ type: 'phone', label: 'Zadzwoń' })).toBeNull()
    expect(resolveLink(null)).toBeNull()
  })

  it('resolveLinks odfiltrowuje nieprawidłowe pozycje', () => {
    expect(
      resolveLinks([
        { type: 'external', label: 'Blog', url: '/blog' },
        { type: 'external', label: 'Pusty', url: '' },
      ]),
    ).toEqual([{ href: '/blog', label: 'Blog', newTab: false }])
  })
})
