import type { SelectedText } from './selection'
import type { LexicalEditor } from '@payloadcms/richtext-lexical/lexical'
import type { Transformer } from '@payloadcms/richtext-lexical/lexical/markdown'

export type RegisteredEditor = {
  editor: LexicalEditor
  transformers: Transformer[]
  selected: SelectedText | null
}

const editors = new Map<string, RegisteredEditor>()

const listeners = new Set<() => void>()

function notify(): void {
  listeners.forEach((listener) => listener())
}

export function registerEditor(
  path: string,
  editor: LexicalEditor,
  transformers: Transformer[],
): () => void {
  editors.set(path, { editor, transformers, selected: null })
  notify()
  return () => {
    if (editors.get(path)?.editor !== editor) return
    editors.delete(path)
    notify()
  }
}

export function rememberSelection(
  path: string,
  editor: LexicalEditor,
  selected: SelectedText | null,
): void {
  const entry = editors.get(path)
  if (entry?.editor !== editor || (!entry.selected && !selected)) return
  editors.set(path, { ...entry, selected })
  notify()
}

export function getRegisteredEditor(path: string): RegisteredEditor | null {
  return editors.get(path) ?? null
}

export function subscribeToEditors(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
