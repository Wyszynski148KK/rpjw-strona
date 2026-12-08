import type { RelationshipFieldManyValidation } from 'payload'

export const maxRelatedSpecializations = 3

function relationId(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'object' && 'id' in value) return String((value as { id: unknown }).id)
  if (typeof value === 'object' && 'value' in value)
    return String((value as { value: unknown }).value)
  return String(value)
}

export const validateRelated: RelationshipFieldManyValidation = (value, { id }) => {
  const ids = (Array.isArray(value) ? value : [])
    .map(relationId)
    .filter((item): item is string => item !== null)
  if (ids.length > maxRelatedSpecializations) {
    return `Możesz wybrać najwyżej ${maxRelatedSpecializations} powiązane specjalizacje.`
  }
  if (id !== undefined && ids.includes(String(id))) {
    return 'Specjalizacja nie może wskazywać samej siebie.'
  }
  return true
}
