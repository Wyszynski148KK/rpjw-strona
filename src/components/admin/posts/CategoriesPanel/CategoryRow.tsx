import { useState } from 'react'

import { getDocumentPath } from '@/lib/seo/paths'

export type CategoryItem = { id: number; name: string; slug: string; postCount: number }

export type CategoryRowProps = {
  category: CategoryItem
  isBusy: boolean
  onRename: (name: string) => Promise<boolean>
  onRemove: () => Promise<boolean>
}

type RowMode = 'idle' | 'editing' | 'confirming'

export function CategoryRow({ category, isBusy, onRename, onRemove }: CategoryRowProps) {
  const [mode, setMode] = useState<RowMode>('idle')
  const [draft, setDraft] = useState(category.name)
  const cancel = () => setMode('idle')

  async function save() {
    if (await onRename(draft.trim())) setMode('idle')
  }

  async function remove() {
    if (!(await onRemove())) setMode('idle')
  }

  return (
    <tr>
      <td data-l="Kategoria">
        {mode === 'editing' ? (
          <input
            className="inp"
            aria-label="Nowa nazwa kategorii"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        ) : (
          <strong>{category.name}</strong>
        )}
      </td>
      <td data-l="Wpisy">{category.postCount}</td>
      <td data-l="Adres">
        <code className="adm-code">{getDocumentPath('categories', category.slug)}</code>
      </td>
      <td className="td-act">
        <span className="adm-row-actions">
          {mode === 'editing' ? (
            <button
              type="button"
              className="abtn abtn-s abtn-g"
              disabled={isBusy}
              onClick={() => void save()}
            >
              Zapisz
            </button>
          ) : null}
          {mode === 'confirming' ? (
            <>
              <span className="adm-confirm">Usunąć kategorię?</span>
              <button
                type="button"
                className="abtn abtn-s abtn-del"
                disabled={isBusy}
                onClick={() => void remove()}
              >
                Usuń
              </button>
            </>
          ) : null}
          {mode === 'idle' ? (
            <>
              <button
                type="button"
                className="abtn abtn-s"
                aria-label={`Zmień nazwę: ${category.name}`}
                onClick={() => {
                  setDraft(category.name)
                  setMode('editing')
                }}
              >
                Zmień nazwę
              </button>
              <button
                type="button"
                className="abtn abtn-s abtn-del"
                aria-label={`Usuń kategorię: ${category.name}`}
                onClick={() => setMode('confirming')}
              >
                Usuń
              </button>
            </>
          ) : (
            <button type="button" className="abtn abtn-s" onClick={cancel}>
              Anuluj
            </button>
          )}
        </span>
      </td>
    </tr>
  )
}
