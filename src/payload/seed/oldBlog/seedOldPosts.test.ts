import {
  blogRevalidationTargets,
  loadOldPosts,
  mediaFileStem,
  resolvePublishedAt,
} from './seedOldPosts'

describe('seed starych wpisów – pomocnicze', () => {
  const records = loadOldPosts()

  it('używa oryginalnej daty publikacji, a gdy jej brak – daty importu', () => {
    const importDate = new Date('2026-12-12T10:00:00.000Z')
    const record = records[0]!
    expect(resolvePublishedAt(record, importDate)).toBe(record.publishedAt)
    expect(resolvePublishedAt({ ...record, publishedAt: '' }, importDate)).toBe(
      '2026-12-12T10:00:00.000Z',
    )
  })

  it('odświeża listę wpisów, kategorie, mapę strony i każdy wpis', () => {
    const { tags, paths } = blogRevalidationTargets(records)
    expect(tags).toEqual(
      expect.arrayContaining(['collection:posts', 'collection:categories', 'sitemap']),
    )
    records.forEach((record) => {
      expect(tags).toContain(`posts:${record.slug}`)
      expect(tags).toContain(`categories:${record.categorySlug}`)
      expect(paths).toContain(`/blog/${record.slug}`)
    })
    expect(paths).toContain('/blog')
    expect(paths).toContain('/blog/kategoria/firma-i-umowy')
  })

  it('rozpoznaje obrazek zapisany przez Payload z dopisanym numerem', () => {
    expect(mediaFileStem('kary-pieniezne-w-zwiazku-z-covid-19.jpg')).toBe(
      'kary-pieniezne-w-zwiazku-z-covid',
    )
    expect(mediaFileStem('odrzucenie-spadku-3.jpg')).toBe('odrzucenie-spadku')
  })
})
