import type { PillStatus } from '@/components/admin/StatusPill'

export type EditorState = {
  isModified: boolean
  initialUpdatedAt?: string
  currentUpdatedAt?: string
  currentStatus?: unknown
}

export function getEditorStatus({
  isModified,
  initialUpdatedAt,
  currentUpdatedAt,
  currentStatus,
}: EditorState): PillStatus {
  if (isModified) return { label: 'Niezapisane zmiany', tone: 'wait' }
  if (initialUpdatedAt === currentUpdatedAt) return { label: 'Bez zmian', tone: 'off' }
  return currentStatus === 'published'
    ? { label: 'Opublikowano', tone: 'ok' }
    : { label: 'Szkic zapisany', tone: 'new' }
}
