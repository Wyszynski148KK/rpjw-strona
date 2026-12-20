'use client'

import { useEditorConfigContext } from '@payloadcms/richtext-lexical/client'
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_EDITOR,
} from '@payloadcms/richtext-lexical/lexical'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import { useEffect, useState } from 'react'

import { useAiAvailability } from '@/components/admin/ai/AiAvailabilityContext'
import { AiCompareDialog } from '@/components/admin/ai/AiCompareDialog'
import { useApplyAiText } from '@/hooks/useApplyAiText'
import { registerEditor, rememberSelection } from '@/lib/ai/editor/registry'
import { $readSelectedText, replaceSelectedText } from '@/lib/ai/editor/selection'

import { linkNotice, lostSelectionMessage } from './messages'
import { OPEN_AI_TEXT_COMMAND } from './openAiTextCommand'

import type { SelectedText } from '@/lib/ai/editor/selection'

export function AiTextActionsPlugin() {
  const [editor] = useLexicalComposerContext()
  const { editorConfig, fieldProps } = useEditorConfigContext()
  const { markAsGenerated } = useApplyAiText()
  const enabled = useAiAvailability()
  const [selected, setSelected] = useState<SelectedText | null>(null)
  const { path } = fieldProps
  const transformers = editorConfig.features.markdownTransformers

  useEffect(() => {
    if (!enabled) return
    const unregister = registerEditor(path, editor, transformers)
    const stopListening = editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        if ($isRangeSelection($getSelection())) {
          rememberSelection(path, editor, $readSelectedText())
        }
      })
    })
    const stopCommand = editor.registerCommand(
      OPEN_AI_TEXT_COMMAND,
      () => {
        setSelected($readSelectedText())
        return true
      },
      COMMAND_PRIORITY_EDITOR,
    )
    return () => {
      stopCommand()
      stopListening()
      unregister()
    }
  }, [editor, enabled, path, transformers])

  if (!enabled || !selected) return null

  const apply = (text: string) => {
    if (!replaceSelectedText(editor, selected, text)) return lostSelectionMessage
    markAsGenerated()
    return null
  }

  return (
    <AiCompareDialog
      text={selected.text}
      note={selected.hasLink ? linkNotice : null}
      onApply={apply}
      onClose={() => setSelected(null)}
    />
  )
}
