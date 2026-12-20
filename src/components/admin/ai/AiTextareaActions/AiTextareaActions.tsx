'use client'

import { useField } from '@payloadcms/ui'
import { useState } from 'react'

import { useAiAvailability } from '@/components/admin/ai/AiAvailabilityContext'
import { AiCompareDialog } from '@/components/admin/ai/AiCompareDialog'
import { useApplyAiText } from '@/hooks/useApplyAiText'

import styles from './AiTextareaActions.module.css'

export type AiTextareaActionsProps = {
  path: string
  readOnly?: boolean
}

export function AiTextareaActions({ path, readOnly }: AiTextareaActionsProps) {
  const enabled = useAiAvailability()
  const { value } = useField<string>({ path })
  const { applyToField } = useApplyAiText()
  const [text, setText] = useState<string | null>(null)
  const current = value?.trim() ?? ''

  if (!enabled || readOnly || !current) return null

  const apply = (next: string) => {
    applyToField(path, next)
    return null
  }

  return (
    <>
      <button type="button" className={styles.button} onClick={() => setText(current)}>
        ✨ AI
      </button>
      {text === null ? null : (
        <AiCompareDialog text={text} onApply={apply} onClose={() => setText(null)} />
      )}
    </>
  )
}
