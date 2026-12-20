import { useCallback, useSyncExternalStore } from 'react'

import { getRegisteredEditor, subscribeToEditors } from '@/lib/ai/editor/registry'

import type { RegisteredEditor } from '@/lib/ai/editor/registry'

export function useRegisteredEditor(path: string): RegisteredEditor | null {
  const getSnapshot = useCallback(() => getRegisteredEditor(path), [path])
  return useSyncExternalStore(subscribeToEditors, getSnapshot, () => null)
}
