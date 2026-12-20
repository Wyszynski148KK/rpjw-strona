'use client'

import { $getSelection, $isRangeSelection } from '@payloadcms/richtext-lexical/lexical'
import { useCallback, useSyncExternalStore } from 'react'

import { useAiAvailability } from '@/components/admin/ai/AiAvailabilityContext'

import styles from './AiTextActions.module.css'
import { OPEN_AI_TEXT_COMMAND } from './openAiTextCommand'

import type { LexicalEditor } from '@payloadcms/richtext-lexical/lexical'

export type AiToolbarButtonProps = {
  editor: LexicalEditor
}

function $hasSelectedText(): boolean {
  const selection = $getSelection()
  return $isRangeSelection(selection) && !selection.isCollapsed()
}

export function AiToolbarButton({ editor }: AiToolbarButtonProps) {
  const isAvailable = useAiAvailability()
  const subscribe = useCallback(
    (onChange: () => void) => editor.registerUpdateListener(onChange),
    [editor],
  )
  const hasSelectedText = useSyncExternalStore(
    subscribe,
    () => editor.getEditorState().read($hasSelectedText),
    () => false,
  )
  if (!isAvailable) return null

  return (
    <button
      type="button"
      className={styles.button}
      disabled={!hasSelectedText}
      title={
        hasSelectedText ? 'Asystent AI dla zaznaczonego tekstu' : 'Najpierw zaznacz fragment tekstu'
      }
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => editor.dispatchCommand(OPEN_AI_TEXT_COMMAND, undefined)}
    >
      ✨ AI
    </button>
  )
}
