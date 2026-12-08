import type { SpecializationIconName } from '@/components/ui/Icon/icons'

export type SpecializationSeed = {
  slug: string
  name: string
  icon: SpecializationIconName
  shortDescription: string
  lead: string
  intro: string
  help: string[]
  steps: { title: string; description: string }[]
  documents: string[]
  faq: { question: string; answer: string }[]
  related: string[]
  needsReview: boolean
}

export type CategorySeed = {
  name: string
  slug: string
  description: string
}
