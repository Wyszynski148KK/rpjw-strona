'use client'

import { toast } from '@payloadcms/ui'

import { AiTextRewriter } from '@/components/admin/ai/AiCompareDialog'
import { linkNotice, lostSelectionMessage } from '@/components/admin/ai/AiTextActions/messages'
import { useApplyAiText } from '@/hooks/useApplyAiText'
import { useRegisteredEditor } from '@/hooks/useRegisteredEditor'
import { replaceSelectedText } from '@/lib/ai/editor/selection'
import { assistantTextCommands } from '@/lib/ai/textCommands'

import styles from './AiBlogAssistant.module.css'
import { contentPath } from './DraftPanel'

export function ImprovePanel() {
  const registered = useRegisteredEditor(contentPath)
  const { markAsGenerated } = useApplyAiText()
  const selected = registered?.selected

  if (!registered || !selected) {
    return (
      <p className={styles.hint}>
        Zaznacz fragment treści w edytorze, a potem wybierz tutaj, co poprawić.
      </p>
    )
  }

  const apply = (text: string) => {
    if (!replaceSelectedText(registered.editor, selected, text)) return lostSelectionMessage
    markAsGenerated()
    toast.success('Poprawiony tekst jest w edytorze.')
    return null
  }

  return (
    <>
      <p className={styles.hint}>Zaznaczony tekst:</p>
      <AiTextRewriter
        key={selected.text}
        text={selected.text}
        commands={assistantTextCommands}
        note={selected.hasLink ? linkNotice : null}
        onApply={apply}
      />
    </>
  )
}
