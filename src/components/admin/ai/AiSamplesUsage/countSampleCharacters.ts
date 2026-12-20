import type { FormState } from 'payload'

const sampleTextPath = /^samples\.(\d+)\.text$/

export function countSampleCharacters(fields: FormState): number {
  return Object.entries(fields).reduce((sum, [path, field]) => {
    const index = path.match(sampleTextPath)?.[1]
    if (index === undefined || fields[`samples.${index}.active`]?.value === false) return sum
    return sum + (typeof field?.value === 'string' ? field.value.trim().length : 0)
  }, 0)
}
