import { useForm } from '@payloadcms/ui'

import { useApplyAiText } from '@/hooks/useApplyAiText'

import type { ProposedSection } from './specializationSections'
import type { FormState } from 'payload'

function toRowState(row: Record<string, string>): FormState {
  return Object.fromEntries(
    Object.entries(row).map(([name, value]) => [
      name,
      { value, initialValue: value, valid: true, passesCondition: true },
    ]),
  )
}

export function useApplySections() {
  const { addFieldRow, getField, removeFieldRow } = useForm()
  const { applyToField, markAsGenerated } = useApplyAiText()

  const replaceRows = (path: string, rows: Record<string, string>[]) => {
    const existing = getField(path)?.rows?.length ?? 0
    for (let rowIndex = existing - 1; rowIndex >= 0; rowIndex--) removeFieldRow({ path, rowIndex })
    rows.forEach((row, rowIndex) =>
      addFieldRow({ path, rowIndex, schemaPath: path, subFieldState: toRowState(row) }),
    )
  }

  return (sections: ProposedSection[]) => {
    for (const section of sections) {
      if (section.rows) replaceRows(section.name, section.rows)
      else applyToField(section.name, section.text)
    }
    markAsGenerated()
  }
}
