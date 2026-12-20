import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  COMMAND_PRIORITY_EDITOR,
} from '@payloadcms/richtext-lexical/lexical'
import { createHeadlessEditor } from '@payloadcms/richtext-lexical/lexical/headless'
import { act, fireEvent, render, screen } from '@testing-library/react'

import { AiAvailabilityContextProvider } from '@/components/admin/ai/AiAvailabilityContext'

import { AiToolbarButton } from './AiToolbarButton'
import { OPEN_AI_TEXT_COMMAND } from './openAiTextCommand'

function createEditor() {
  const editor = createHeadlessEditor()
  editor.update(
    () => {
      $getRoot().append($createParagraphNode().append($createTextNode('Tekst wpisu')))
    },
    { discrete: true },
  )
  return editor
}

const renderButton = (isAvailable: boolean, editor = createEditor()) => {
  render(
    <AiAvailabilityContextProvider enabled={isAvailable}>
      <AiToolbarButton editor={editor} />
    </AiAvailabilityContextProvider>,
  )
  return editor
}

describe('AiToolbarButton', () => {
  it('włącza się po zaznaczeniu tekstu i otwiera okno AI', () => {
    const editor = renderButton(true)
    const open = vi.fn(() => true)
    editor.registerCommand(OPEN_AI_TEXT_COMMAND, open, COMMAND_PRIORITY_EDITOR)
    expect(screen.getByRole('button', { name: /AI/ })).toBeDisabled()
    act(() => {
      editor.update(() => void $getRoot().select(0, 1), { discrete: true })
    })
    fireEvent.click(screen.getByRole('button', { name: /AI/ }))
    expect(open).toHaveBeenCalled()
  })

  it('znika przy wyłączonym AI', () => {
    renderButton(false)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
