'use client'

import { toast, useForm } from '@payloadcms/ui'
import { useState } from 'react'

import { AiButton } from '@/components/admin/ai/AiButton'
import { AiFeedback } from '@/components/admin/ai/AiFeedback'
import { metaLimits } from '@/config/ai'
import { useAiRequest } from '@/hooks/useAiRequest'
import { useApplyAiText } from '@/hooks/useApplyAiText'
import { requestAi } from '@/lib/ai/requestAi'

import styles from './AiBlogAssistant.module.css'
import { readPostContent } from './readPostContent'

type MetaProposal = { title: string; description: string }

type MetaResult = { proposals: MetaProposal[]; warnings: string[] }

export function MetaPanel() {
  const { getData } = useForm()
  const { pending, error, run } = useAiRequest()
  const { applyToField } = useApplyAiText()
  const [result, setResult] = useState<MetaResult | null>(null)

  const generate = async () => {
    setResult(null)
    const body = readPostContent(getData())
    setResult(await run((signal) => requestAi<MetaResult>('seo-meta', body, signal)))
  }

  const choose = ({ title, description }: MetaProposal) => {
    applyToField('meta.title', title)
    applyToField('meta.description', description)
    toast.success('Opis dla Google jest w zakładce SEO.')
  }

  return (
    <>
      <AiButton variant="accent" disabled={pending} onClick={() => void generate()}>
        {pending ? 'Przygotowuję opis…' : 'Wygeneruj opis dla Google'}
      </AiButton>
      <AiFeedback error={error} warnings={result?.warnings} />
      <ul className={styles.proposals}>
        {(result?.proposals ?? []).map((proposal) => (
          <li key={proposal.title} className={styles.card}>
            <p className={styles.metaTitle}>{proposal.title}</p>
            <p className={styles.hint}>
              Tytuł: {proposal.title.length}/{metaLimits.title} znaków
            </p>
            <p>{proposal.description}</p>
            <p className={styles.hint}>
              Opis: {proposal.description.length}/{metaLimits.description} znaków
            </p>
            <AiButton size="small" variant="primary" onClick={() => choose(proposal)}>
              Użyj w zakładce SEO
            </AiButton>
          </li>
        ))}
      </ul>
    </>
  )
}
