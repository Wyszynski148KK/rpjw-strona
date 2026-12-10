import { normalizeMapEmbedUrl, validateMapEmbedUrl } from './mapEmbedUrl'

const embedUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2550'

describe('validateMapEmbedUrl', () => {
  it.each([null, undefined, '', embedUrl])('akceptuje %s', (value) => {
    expect(validateMapEmbedUrl(value)).toBe(true)
  })

  it.each([
    'https://maps.google.com/?q=Katowice',
    'http://www.google.com/maps/embed?pb=1',
    'https://www.google.com/maps/place/Kancelaria',
    'https://evil.example/https://www.google.com/maps/embed',
    `${embedUrl} onload=x`,
    'https://www.google.com/maps/embedded.evil',
  ])('odrzuca %s', (value) => {
    expect(validateMapEmbedUrl(value)).toMatch(/musi zaczynać się od/)
  })
})

describe('normalizeMapEmbedUrl', () => {
  it('wyciąga adres z wklejonego kodu iframe', () => {
    expect(
      normalizeMapEmbedUrl(
        `<iframe src="${embedUrl}&amp;hl=pl" width="600" height="450" loading="lazy"></iframe>`,
      ),
    ).toBe(`${embedUrl}&hl=pl`)
  })

  it('przycina spacje i zostawia inne wartości bez zmian', () => {
    expect(normalizeMapEmbedUrl(`  ${embedUrl}  `)).toBe(embedUrl)
    expect(normalizeMapEmbedUrl(null)).toBeNull()
  })
})
