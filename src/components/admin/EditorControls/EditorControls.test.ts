import { getEditorStatus } from './editorStatus'

describe('status edytora', () => {
  const saved = { isModified: false, initialUpdatedAt: '1', currentUpdatedAt: '2' }

  it('przed zmianą i w trakcie edycji', () => {
    expect(getEditorStatus({ ...saved, currentUpdatedAt: '1' }).label).toBe('Bez zmian')
    expect(getEditorStatus({ ...saved, isModified: true }).label).toBe('Niezapisane zmiany')
  })

  it('po zapisaniu szkicu i po publikacji', () => {
    expect(getEditorStatus({ ...saved, currentStatus: 'draft' }).label).toBe('Szkic zapisany')
    expect(getEditorStatus({ ...saved, currentStatus: 'published' }).label).toBe('Opublikowano')
  })
})
