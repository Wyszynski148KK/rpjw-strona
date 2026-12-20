'use client'

import styles from './CategoriesPanel.module.css'
import { CategoryRow } from './CategoryRow'
import { useCategoryActions } from './useCategoryActions'

import type { CategoryItem } from './CategoryRow'
import type { FormEvent } from 'react'

export type CategoriesPanelProps = { categories: CategoryItem[] }

const normalize = (name: string) => name.trim().toLocaleLowerCase('pl')

export function CategoriesPanel({ categories }: CategoriesPanelProps) {
  const { isBusy, error, setError, create, rename, remove } = useCategoryActions()

  const isTaken = (name: string, ownId?: number) =>
    categories.some((item) => item.id !== ownId && normalize(item.name) === normalize(name))

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const value = new FormData(form).get('name')
    const name = typeof value === 'string' ? value.trim() : ''
    if (!name) return setError('Wpisz nazwę kategorii.')
    if (isTaken(name)) return setError('Taka kategoria już istnieje.')
    if (await create(name)) form.reset()
  }

  async function changeName(id: number, name: string): Promise<boolean> {
    if (!name || isTaken(name, id)) {
      setError(name ? 'Taka kategoria już istnieje.' : 'Nazwa kategorii nie może być pusta.')
      return false
    }
    return rename(id, name)
  }

  return (
    <section className={`pnl ${styles.panel}`} aria-label="Kategorie bloga">
      <form className={styles.form} noValidate onSubmit={(event) => void add(event)}>
        <div className={`fld ${styles.field}`}>
          <label htmlFor="new-category">Nowa kategoria</label>
          <input
            id="new-category"
            className="inp"
            name="name"
            placeholder="np. Prawo karne"
            aria-describedby={error ? 'category-error' : undefined}
          />
        </div>
        <button type="submit" className={`abtn abtn-g ${styles.submit}`} disabled={isBusy}>
          + Dodaj kategorię
        </button>
      </form>
      {error ? (
        <p id="category-error" role="alert" className="emsg">
          {error}
        </p>
      ) : null}
      <div className="scroll-x">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">Kategoria</th>
              <th scope="col">Wpisy</th>
              <th scope="col">Adres</th>
              <th scope="col">
                <span className="adm-sr">Akcje</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                isBusy={isBusy}
                onRename={(name) => changeName(category.id, name)}
                onRemove={() => remove(category.id)}
              />
            ))}
          </tbody>
        </table>
      </div>
      <p className="adm-note">
        Kategorie są widoczne na stronie bloga (filtr nad listą wpisów), na kartach wpisów i w
        adresie strony kategorii.
      </p>
    </section>
  )
}
