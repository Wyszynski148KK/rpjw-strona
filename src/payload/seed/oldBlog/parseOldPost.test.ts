import { decodeViewSource } from './decodeViewSource'
import { plainFixture, readOldBlogFixture, viewSourceFixture } from './fixtures.test-helpers'
import { parseOldPost } from './parseOldPost'

describe('parseOldPost', () => {
  it('odczytuje tytuł, datę, stary adres, tagi i obrazek wpisu', () => {
    const { html, sourceUrl } = decodeViewSource(readOldBlogFixture(viewSourceFixture))
    const post = parseOldPost(html, sourceUrl)
    expect(post.title).toBe('Jak wykreślić się z „rejestru dłużników”?')
    expect(post.publishedAt).toBe('2020-03-24T00:34:54.000Z')
    expect(post.oldPath).toBe('/jak-wykreslic-sie-z-rejestru-dluznikow/')
    expect(post.oldSlug).toBe('jak-wykreslic-sie-z-rejestru-dluznikow')
    expect(post.tags).toEqual(['firmy windykacyjne', 'ochrona dłużników', 'prawo cywilne'])
    expect(post.imageUrl).toBe(
      'https://www.jerzywyszynski.pl/wp-content/uploads/2020/03/pożyczka-scaled.jpg',
    )
    expect(post.imageArchiveUrl).toContain(
      'web.archive.org/web/20230320163611im_/https://www.jerzywyszynski.pl/',
    )
  })

  it('bierze treść tylko z obszaru wpisu – bez menu, stopki i elementów archiwum', () => {
    const { html, sourceUrl } = decodeViewSource(readOldBlogFixture(viewSourceFixture))
    const { content } = parseOldPost(html, sourceUrl)
    expect(content.text).toContain('Szanowni Państwo')
    expect(content.text).not.toContain('Wayback')
    expect(content.text).not.toContain('Udostępnij')
    expect(content.querySelector('script')).toBeNull()
  })

  it('obsługuje zwykły zapis HTML i zajawkę z opisu meta', () => {
    const post = parseOldPost(readOldBlogFixture(plainFixture))
    expect(post.title).toBe(
      'Klauzula rebus sic stantibus – sposób na zmianę sposobu wykonania umowy',
    )
    expect(
      post.excerpt.startsWith('Tematem przewodnim tego artykułu jest klauzula rebus sic stantibus'),
    ).toBe(true)
    expect(post.publishedAt).toBe('2020-03-30T21:46:26.000Z')
  })

  it('zgłasza błąd, gdy w pliku nie ma treści wpisu', () => {
    expect(() => parseOldPost('<html><body><p>x</p></body></html>')).toThrow(/Brak treści/)
  })
})
