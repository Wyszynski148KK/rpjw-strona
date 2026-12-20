'use client'

import { useRouter } from 'next/navigation'
import { useId } from 'react'

import { buildListHref } from '../listParams'
import styles from './ListSearch.module.css'

import type { FormEvent } from 'react'

export type ListSearchProps = {
  path: string
  label: string
  placeholder: string
  query?: string
  params?: Record<string, string | undefined>
}

export function ListSearch({ path, label, placeholder, query = '', params = {} }: ListSearchProps) {
  const router = useRouter()
  const inputId = useId()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('q')
    router.push(
      buildListHref(path, { ...params, q: typeof value === 'string' ? value.trim() : '' }),
    )
  }

  return (
    <form role="search" action={path} className={styles.search} onSubmit={submit}>
      <label htmlFor={inputId} className="adm-sr">
        {label}
      </label>
      <input
        key={query}
        id={inputId}
        className="inp"
        type="search"
        name="q"
        placeholder={placeholder}
        defaultValue={query}
      />
      <button type="submit" className="abtn">
        Szukaj
      </button>
    </form>
  )
}
