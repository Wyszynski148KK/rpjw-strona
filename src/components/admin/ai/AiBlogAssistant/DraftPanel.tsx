'use client'

import { toast } from '@payloadcms/ui'
import { useId, useState } from 'react'

import { AiButton } from '@/components/admin/ai/AiButton'
import { AiFeedback } from '@/components/admin/ai/AiFeedback'
import { aiInputLimits, draftLengthLabels, draftLengths } from '@/config/ai'
import { useAiRequest } from '@/hooks/useAiRequest'
import { useApplyAiText } from '@/hooks/useApplyAiText'
import { useRegisteredEditor } from '@/hooks/useRegisteredEditor'
import { insertMarkdown } from '@/lib/ai/editor/insertMarkdown'
import { streamDraft } from '@/lib/ai/requestAi'

import styles from './AiBlogAssistant.module.css'
import { DraftPreview } from './DraftPreview'

import type { DraftLength } from '@/config/ai'

export type DraftPanelProps = {
  topic: string
  onTopicChange: (topic: string) => void
}

export const contentPath = 'content'

export const closedEditorMessage = 'Otwórz zakładkę „Treść”, aby wstawić tekst do edytora.'

export function DraftPanel({ topic, onTopicChange }: DraftPanelProps) {
  const id = useId()
  const { pending, error, run, cancel } = useAiRequest()
  const { markAsGenerated } = useApplyAiText()
  const registered = useRegisteredEditor(contentPath)
  const [keywords, setKeywords] = useState('')
  const [length, setLength] = useState<DraftLength>('medium')
  const [draft, setDraft] = useState('')
  const [warnings, setWarnings] = useState<string[] | null>(null)

  const generate = async () => {
    setDraft('')
    setWarnings(null)
    const result = await run((signal) =>
      streamDraft(
        { topic, keywords, length },
        (text) => setDraft((current) => current + text),
        signal,
      ),
    )
    setWarnings(result)
  }

  const insert = () => {
    if (!registered) {
      toast.error(closedEditorMessage)
      return
    }
    insertMarkdown(registered.editor, registered.transformers, draft)
    markAsGenerated()
    toast.success('Szkic jest w edytorze. Przeczytaj go i sprawdź przed publikacją.')
  }

  return (
    <>
      <label className={styles.field}>
        <span>Temat artykułu</span>
        <input
          type="text"
          value={topic}
          maxLength={aiInputLimits.topic}
          placeholder="np. Sankcja kredytu darmowego"
          onChange={(event) => onTopicChange(event.target.value)}
        />
      </label>
      <label className={styles.field}>
        <span>Słowa kluczowe (opcjonalnie)</span>
        <input
          type="text"
          value={keywords}
          maxLength={aiInputLimits.keywords}
          onChange={(event) => setKeywords(event.target.value)}
        />
      </label>
      <fieldset className={styles.lengths}>
        <legend>Długość</legend>
        {draftLengths.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={`${id}-length`}
              checked={length === option}
              onChange={() => setLength(option)}
            />
            <span>{draftLengthLabels[option]}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.actions}>
        <AiButton
          variant="accent"
          disabled={pending || !topic.trim()}
          onClick={() => void generate()}
        >
          {pending ? 'Generuję szkic…' : '✦ Napisz szkic'}
        </AiButton>
        {pending ? <AiButton onClick={cancel}>Przerwij</AiButton> : null}
      </div>
      {draft ? <DraftPreview draft={draft} pending={pending} /> : null}
      <AiFeedback error={error} warnings={warnings ?? []} />
      {warnings ? (
        <AiButton variant="primary" onClick={insert}>
          Wstaw do edytora
        </AiButton>
      ) : null}
    </>
  )
}
