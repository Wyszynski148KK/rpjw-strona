import { getAbsoluteUrl, getDocumentPath, homePageSlug, isRoutableCollection } from './paths'

describe('getDocumentPath', () => {
  it('zwraca „/” dla strony głównej', () => {
    expect(getDocumentPath('pages', homePageSlug)).toBe('/')
  })

  it('buduje adresy stron, specjalizacji, wpisów i kategorii', () => {
    expect(getDocumentPath('pages', 'o-mnie')).toBe('/o-mnie')
    expect(getDocumentPath('specializations', 'umowy')).toBe('/specjalizacje/umowy')
    expect(getDocumentPath('posts', 'zachowek')).toBe('/blog/zachowek')
    expect(getDocumentPath('categories', 'windykacja')).toBe('/blog/kategoria/windykacja')
  })

  it('bez sluga zwraca adres listy', () => {
    expect(getDocumentPath('posts', undefined)).toBe('/blog')
  })
})

describe('getAbsoluteUrl', () => {
  it('nie dodaje końcowego slasha', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl/')
    expect(getAbsoluteUrl('/')).toBe('https://rpjw.pl')
    expect(getAbsoluteUrl('/oferta')).toBe('https://rpjw.pl/oferta')
    vi.unstubAllEnvs()
  })
})

describe('isRoutableCollection', () => {
  it('rozpoznaje kolekcje z publicznymi adresami', () => {
    expect(isRoutableCollection('posts')).toBe(true)
    expect(isRoutableCollection('inquiries')).toBe(false)
  })
})
