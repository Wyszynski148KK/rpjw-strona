'use client'

import { toolbarTextCommands } from '@/lib/ai/textCommands'

import { AiDialog } from './AiDialog'
import { AiTextRewriter } from './AiTextRewriter'

export type AiCompareDialogProps = {
  text: string
  note?: string | null
  onApply: (text: string) => string | null
  onClose: () => void
}

export function AiCompareDialog({ text, note, onApply, onClose }: AiCompareDialogProps) {
  const applyAndClose = (next: string) => {
    const failure = onApply(next)
    if (!failure) onClose()
    return failure
  }

  return (
    <AiDialog title="Asystent AI" onClose={onClose}>
      <AiTextRewriter
        text={text}
        commands={toolbarTextCommands}
        note={note}
        onApply={applyAndClose}
        onReject={onClose}
      />
    </AiDialog>
  )
}
