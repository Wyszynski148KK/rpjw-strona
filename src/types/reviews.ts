export type ReviewCardData = {
  id: number
  author: string
  rating: number
  text: string
  date: string
  reviewUrl: string | null
}

export type ReviewsSectionData = {
  eyebrow: string | null
  heading: string
  averageRating: number | null
  reviewCount: number | null
  profileUrl: string | null
  writeReviewUrl: string | null
  reviews: ReviewCardData[]
}
