'use client'

import { toast, useField, useFormModified } from '@payloadcms/ui'
import { useState } from 'react'

import { useAiAvailability } from '@/components/admin/ai/AiAvailabilityContext'
import { AiButton } from '@/components/admin/ai/AiButton'
import { AiFeedback } from '@/components/admin/ai/AiFeedback'
import { useAiRequest } from '@/hooks/useAiRequest'
import { requestAi } from '@/lib/ai/requestAi'

import styles from './AiStyleAnalyzer.module.css'

export type AiStyleAnalyzerProps = {
  path: string
}

export function AiStyleAnalyzer({ path }: AiStyleAnalyzerProps) {
  const enabled = useAiAvailability()
  const isModified = useFormModified()
  const { value, setValue } = useField<string>({ path })
  const { pending, error, run } = useAiRequest()
  const [previous, setPrevious] = useState<string | null>(null)

  if (!enabled) return null

  const analyze = async () => {
    if (isModified) {
      toast.error('Najpierw zapisz zmiany – analiza bierze pod uwagę zapisane próbki.')
      return
    }
    const result = await run((signal) =>
      requestAi<{ description: string }>('style-analysis', {}, signal),
    )
    if (!result) return
    setPrevious(value?.trim() ? value : null)
    setValue(result.description)
    toast.success('Opis stylu jest gotowy. Popraw go w razie potrzeby i zapisz.')
  }

  const restore = () => {
    setValue(previous)
    setPrevious(null)
  }

  return (
    <div className={styles.analyzer}>
      <div className={styles.actions}>
        <AiButton variant="accent" disabled={pending} onClick={() => void analyze()}>
          {pending ? 'Analizuję teksty…' : '✦ Przeanalizuj moje teksty'}
        </AiButton>
        {previous === null ? null : (
          <AiButton variant="primary" onClick={restore}>
            Przywróć poprzedni opis
          </AiButton>
        )}
      </div>
      <AiFeedback error={error} />
    </div>
  )
}
