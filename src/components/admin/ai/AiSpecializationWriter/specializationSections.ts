import type { SpecializationProposal } from '@/lib/ai/schemas'

export type SpecializationSection = keyof SpecializationProposal

type TextSection = { name: SpecializationSection; label: string; text: string; rows?: never }

type RowsSection = {
  name: SpecializationSection
  label: string
  text?: never
  rows: Record<string, string>[]
}

export type ProposedSection = TextSection | RowsSection

export function toSections(proposal: SpecializationProposal): ProposedSection[] {
  return [
    { name: 'shortDescription', label: 'Krótki opis (kafelek)', text: proposal.shortDescription },
    { name: 'lead', label: 'Lead', text: proposal.lead },
    { name: 'intro', label: 'Wstęp', text: proposal.intro },
    { name: 'help', label: 'W czym pomagam', rows: proposal.help.map((text) => ({ text })) },
    { name: 'steps', label: 'Jak wygląda sprawa', rows: proposal.steps },
    {
      name: 'documents',
      label: 'Jakie dokumenty przygotować',
      rows: proposal.documents.map((text) => ({ text })),
    },
    { name: 'faq', label: 'FAQ', rows: proposal.faq },
  ]
}

export function isFilled(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0
  return typeof value === 'string' && value.trim().length > 0
}

export function readPoints(help: unknown): string[] {
  if (!Array.isArray(help)) return []
  return help
    .map((row) => (row as { text?: string | null } | null)?.text?.trim() ?? '')
    .filter(Boolean)
}
