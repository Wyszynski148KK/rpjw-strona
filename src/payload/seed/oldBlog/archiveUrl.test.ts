import { getArchiveTimestamp, getOldSitePath, unwrapArchiveUrl } from './archiveUrl'

describe('archiveUrl', () => {
  it('zdejmuje prefiks web.archive.org z adresów stron i obrazków', () => {
    expect(
      unwrapArchiveUrl(
        'https://web.archive.org/web/20230320163611/https://wyszukiwarkaregon.stat.gov.pl/appBIR/index.aspx',
      ),
    ).toBe('https://wyszukiwarkaregon.stat.gov.pl/appBIR/index.aspx')
    expect(
      unwrapArchiveUrl(
        'https://web.archive.org/web/20230320163611im_/https://www.jerzywyszynski.pl/wp-content/uploads/a.jpg',
      ),
    ).toBe('https://www.jerzywyszynski.pl/wp-content/uploads/a.jpg')
    expect(unwrapArchiveUrl('/web/20230320163611/tel:322597601')).toBe('tel:322597601')
    expect(unwrapArchiveUrl('https://isap.sejm.gov.pl/')).toBe('https://isap.sejm.gov.pl/')
  })

  it('rozpoznaje adresy starej strony', () => {
    expect(getOldSitePath('https://www.jerzywyszynski.pl/kancelaria/')).toBe('/kancelaria/')
    expect(getOldSitePath('https://jerzywyszynski.pl/')).toBe('/')
    expect(getOldSitePath('https://isap.sejm.gov.pl/')).toBeNull()
  })

  it('odczytuje znacznik czasu archiwum', () => {
    expect(
      getArchiveTimestamp('https://web.archive.org/web/20230320163611im_/https://x.pl/a.jpg'),
    ).toBe('20230320163611')
  })
})
