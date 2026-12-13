import { decodeViewSource, isViewSourceDocument } from './decodeViewSource'
import { plainFixture, readOldBlogFixture, viewSourceFixture } from './fixtures.test-helpers'

describe('decodeViewSource', () => {
  it('odtwarza kod HTML z zapisu „view-source” przeglądarki', () => {
    const document = readOldBlogFixture(viewSourceFixture)
    expect(isViewSourceDocument(document)).toBe(true)
    const { html, sourceUrl } = decodeViewSource(document)
    expect(sourceUrl).toBe(
      'https://web.archive.org/web/20230320163611/https://www.jerzywyszynski.pl/jak-wykreslic-sie-z-rejestru-dluznikow/',
    )
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(html).toContain('<div class="the_content_wrapper ">')
    expect(html).toContain('&#8222;rejestru dłużników&#8221;')
    expect(html).not.toContain('line-content')
  })

  it('zwykły plik HTML zwraca bez zmian', () => {
    const document = readOldBlogFixture(plainFixture)
    expect(isViewSourceDocument(document)).toBe(false)
    expect(decodeViewSource(document).html).toBe(document)
  })
})
