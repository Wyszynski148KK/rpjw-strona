import type { JsonLdValue } from '@/lib/seo/jsonLd'

export type FaqEntry = {
  question: string
  answer: string
}

export function buildFaqJsonLd(entries: FaqEntry[]): JsonLdValue | null {
  const valid = entries.filter((entry) => entry.question && entry.answer)
  if (valid.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: valid.map((entry) => ({
      '@type': 'Question',
      name: entry.question,
      acceptedAnswer: { '@type': 'Answer', text: entry.answer },
    })),
  }
}
