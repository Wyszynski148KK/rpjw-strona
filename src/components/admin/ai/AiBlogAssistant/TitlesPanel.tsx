'use client'

import { toast, useForm } from '@payloadcms/ui'
import { useState } from 'react'

import { AiButton } from '@/components/admin/ai/AiButton'
import { AiFeedback } from '@/components/admin/ai/AiFeedback'
import { useAiRequest } from '@/hooks/useAiRequest'
import { useApplyAiText } from '@/hooks/useApplyAiText'
import { requestAi } from '@/lib/ai/requestAi'

import styles from './AiBlogAssistant.module.css'
import { readPostContent } from './readPostContent'

export type TitlesPanelProps = {
  topic: string
}

type TitlesResult = { titles: string[]; warnings: string[] }

export function TitlesPanel({ topic }: TitlesPanelProps) {
  const { getData } = useForm()
  const { pending, error, run } = useAiRequest()
  const { applyToField } = useApplyAiText()
  const [result, setResult] = useState<TitlesResult | null>(null)

  const generate = async () => {
    setResult(null)
    const body = { topic, ...readPostContent(getData()) }
    setResult(await run((signal) => requestAi<TitlesResult>('titles', body, signal)))
  }

  const choose = (title: string) => {
    applyToField('title', title)
    toast.success('Tytuł został wstawiony.')
  }

  return (
    <>
      <AiButton variant="accent" disabled={pending} onClick={() => void generate()}>
        {pending ? 'Przygotowuję tytuły…' : 'Zaproponuj 5 tytułów'}
      </AiButton>
      <AiFeedback error={error} warnings={result?.warnings} />
      {result ? (
        <>
          <p className={styles.hint}>Kliknij tytuł, aby go użyć.</p>
          <ul className={styles.proposals}>
            {result.titles.map((title) => (
              <li key={title}>
                <button type="button" className={styles.proposal} onClick={() => choose(title)}>
                  {title}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  )
}
