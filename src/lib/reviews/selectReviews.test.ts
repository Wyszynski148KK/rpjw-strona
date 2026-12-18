import { resolveReviewLimit, selectReviews } from './selectReviews'

import type { SelectableReview } from './selectReviews'

const review = (id: number, date: string, rest: Partial<SelectableReview> = {}) => ({
  id,
  date,
  visible: true,
  featured: false,
  ...rest,
})

const ids = (reviews: { id: number }[]) => reviews.map(({ id }) => id)

describe('selectReviews', () => {
  it('sortuje od najnowszych', () => {
    const reviews = [review(1, '2024-01-01'), review(2, '2026-01-01'), review(3, '2025-01-01')]
    expect(ids(selectReviews(reviews))).toEqual([2, 3, 1])
  })

  it('wyróżnione pokazuje jako pierwsze, też od najnowszych', () => {
    const reviews = [
      review(1, '2026-01-01'),
      review(2, '2020-01-01', { featured: true }),
      review(3, '2021-01-01', { featured: true }),
    ]
    expect(ids(selectReviews(reviews))).toEqual([3, 2, 1])
  })

  it('pomija ukryte, także wyróżnione', () => {
    const reviews = [
      review(1, '2026-01-01', { visible: false, featured: true }),
      review(2, '2025-01-01', { visible: null }),
      review(3, '2024-01-01'),
    ]
    expect(ids(selectReviews(reviews))).toEqual([3])
  })

  it('stosuje limit 3–6, domyślnie 6, i nie zmienia listy wejściowej', () => {
    const reviews = Array.from({ length: 9 }, (_, index) => review(index, `202${index}-01-01`))
    const before = ids(reviews)
    expect(selectReviews(reviews)).toHaveLength(6)
    expect(selectReviews(reviews, 4)).toHaveLength(4)
    expect(selectReviews(reviews, 1)).toHaveLength(3)
    expect(selectReviews(reviews, 20)).toHaveLength(6)
    expect(ids(reviews)).toEqual(before)
    expect(resolveReviewLimit(Number.NaN)).toBe(6)
  })

  it('bez opinii zwraca pustą listę', () => {
    expect(selectReviews([])).toEqual([])
  })
})
