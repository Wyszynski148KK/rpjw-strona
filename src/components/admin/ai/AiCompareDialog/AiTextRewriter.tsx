'use client'

import { useState } from 'react'

import { AiButton } from '@/components/admin/ai/AiButton'
import { AiFeedback, AiVerificationNotice } from '@/components/admin/ai/AiFeedback'
import { useAiRequest } from '@/hooks/useAiRequest'
import { runTextCommand } from '@/lib/ai/textCommands'

import styles from './AiCompareDialog.module.css'

import type { TextCommand, TextCommandResult } from '@/lib/ai/textCommands'

export type AiTextRewriterProps = {
  text: string
  commands: TextCommand[]
  note?: string | null
  onApply: (text: string) => string | null
  onReject?: () => void
}

export function AiTextRewriter({ text, commands, note, onApply, onReject }: AiTextRewriterProps) {
  const { pending, error, run } = useAiRequest()
  const [result, setResult] = useState<TextCommandResult | null>(null)
  const [applyError, setApplyError] = useState<string | null>(null)

  const start = async (command: TextCommand) => {
    setResult(null)
    setApplyError(null)
    const next = await run((signal) => runTextCommand(command, text, signal))
    if (next) setResult(next)
  }

  const apply = () => {
    if (!result) return
    const failure = onApply(result.text)
    setApplyError(failure)
    if (!failure) setResult(null)
  }

  const reject = () => {
    setResult(null)
    onReject?.()
  }

  return (
    <div className={styles.rewriter}>
      <div className={styles.commands} role="group" aria-label="Polecenia dla zaznaczonego tekstu">
        {commands.map((command) => (
          <AiButton
            key={command.label}
            size="small"
            disabled={pending}
            onClick={() => void start(command)}
          >
            {command.label}
          </AiButton>
        ))}
      </div>
      <div className={styles.comparison}>
        <section>
          <h3 className={styles.before}>Przed</h3>
          <p className={styles.text}>{text}</p>
        </section>
        <section aria-live="polite" aria-busy={pending}>
          <h3 className={styles.after}>Po</h3>
          <p className={styles.text}>
            {pending ? 'Przygotowuję propozycję…' : (result?.text ?? 'Wybierz polecenie powyżej.')}
          </p>
        </section>
      </div>
      {note ? <p className={styles.note}>{note}</p> : null}
      <AiFeedback error={applyError ?? error} warnings={result?.warnings} />
      <AiVerificationNotice />
      {result ? (
        <div className={styles.commands}>
          <AiButton variant="accent" onClick={apply}>
            Zastosuj
          </AiButton>
          <AiButton onClick={reject}>Odrzuć</AiButton>
        </div>
      ) : null}
    </div>
  )
}
