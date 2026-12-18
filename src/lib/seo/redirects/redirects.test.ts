import { buildRedirectMap, matchRedirect, normalizeRedirectPath } from '.'

import type { Redirect } from '@/types/payload-types'

describe('normalizeRedirectPath', () => {
  it('ujednolica ścieżki: bez końcowego ukośnika, bez parametrów, małe litery', () => {
    expect(normalizeRedirectPath('/Kancelaria/')).toBe('/kancelaria')
    expect(normalizeRedirectPath('/kontakt.html?x=1')).toBe('/kontakt.html')
    expect(normalizeRedirectPath('/')).toBe('/')
    expect(normalizeRedirectPath('oferta')).toBe('/oferta')
    expect(normalizeRedirectPath('/s%C4%85d/')).toBe('/sąd')
  })
})

describe('matchRedirect', () => {
  const map = {
    '/kancelaria': '/o-mnie',
    '/category/*': '/blog',
    '/oferta/klienci-indywidualni': '/oferta',
    '/blog': '/blog',
  }

  it('dopasowuje dokładne ścieżki niezależnie od końcowego ukośnika', () => {
    expect(matchRedirect(map, '/kancelaria/')).toBe('/o-mnie')
    expect(matchRedirect(map, '/oferta/klienci-indywidualni/')).toBe('/oferta')
  })

  it('dopasowuje całe katalogi z gwiazdką', () => {
    expect(matchRedirect(map, '/category/porady/')).toBe('/blog')
    expect(matchRedirect(map, '/category')).toBe('/blog')
    expect(matchRedirect(map, '/categoryx')).toBeNull()
  })

  it('nie przekierowuje na ten sam adres ani nieznanych ścieżek', () => {
    expect(matchRedirect(map, '/blog')).toBeNull()
    expect(matchRedirect(map, '/kontakt')).toBeNull()
  })
})

describe('buildRedirectMap', () => {
  const redirect = (from: string, to: Redirect['to']): Pick<Redirect, 'from' | 'to'> => ({
    from,
    to,
  })

  it('zamienia przekierowania z panelu na mapę ścieżek', () => {
    const map = buildRedirectMap([
      redirect('/kancelaria/', { type: 'custom', url: '/o-mnie' }),
      redirect('/Category/*', { type: 'custom', url: '/blog' }),
      redirect('/jak-wykreslic', {
        type: 'reference',
        reference: {
          relationTo: 'posts',
          value: { slug: 'jak-wykreslic', _status: 'published' } as never,
        },
      }),
    ])
    expect(map).toEqual({
      '/kancelaria': '/o-mnie',
      '/category/*': '/blog',
      '/jak-wykreslic': '/blog/jak-wykreslic',
    })
  })

  it('pomija nieopublikowane cele, puste adresy i przekierowania na siebie', () => {
    const map = buildRedirectMap([
      redirect('/stary-wpis', {
        type: 'reference',
        reference: {
          relationTo: 'posts',
          value: { slug: 'stary-wpis', _status: 'draft' } as never,
        },
      }),
      redirect('/bez-celu', { type: 'custom', url: '' }),
      redirect('/oferta/', { type: 'custom', url: '/oferta' }),
      redirect('/niewczytany', { type: 'reference', reference: { relationTo: 'posts', value: 5 } }),
    ])
    expect(map).toEqual({})
  })
})

describe('łańcuchy przekierowań', () => {
  const custom = (from: string, url: string): Pick<Redirect, 'from' | 'to'> => ({
    from,
    to: { type: 'custom', url },
  })

  it('skraca łańcuch do jednego skoku, także przez katalog z gwiazdką', () => {
    const map = buildRedirectMap([
      custom('/a', '/b'),
      custom('/b/', '/c'),
      custom('/c', '/category/x'),
      custom('/category/*', '/blog'),
    ])
    expect(map).toEqual({ '/a': '/blog', '/b': '/blog', '/c': '/blog', '/category/*': '/blog' })
    for (const target of Object.values(map)) expect(matchRedirect(map, target)).toBeNull()
  })

  it('pomija pętle i nie rusza adresów zewnętrznych', () => {
    expect(
      buildRedirectMap([
        custom('/x', '/y'),
        custom('/y', '/x'),
        custom('/zewn', 'https://example.com/a'),
      ]),
    ).toEqual({ '/zewn': 'https://example.com/a' })
  })
})
