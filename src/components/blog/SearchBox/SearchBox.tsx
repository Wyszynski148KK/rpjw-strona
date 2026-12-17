'use client'

import { useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition } from 'react'

import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import {
  buildListingHref,
  isSearchableQuery,
  normalizeSearchQuery,
  queryParam,
  searchQueryMaxLength,
  searchQueryTooShortMessage,
} from '@/lib/blog'
import { cx } from '@/lib/utils/cx'

import styles from './SearchBox.module.css'

import type { FormEvent, MouseEvent } from 'react'

export type SearchBoxProps = {
  action: string
  defaultValue?: string
  label: string
  placeholder: string
  hideLabel?: boolean
  className?: string
}

export function SearchBox({
  action,
  defaultValue = '',
  label,
  placeholder,
  hideLabel = false,
  className,
}: SearchBoxProps) {
  const router = useRouter()
  const id = useId()
  const errorId = `${id}-blad`
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(defaultValue)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const navigate = (href: string) => {
    startTransition(() => router.push(href, { scroll: false }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = normalizeSearchQuery(value)
    if (!isSearchableQuery(query)) {
      setError(searchQueryTooShortMessage)
      inputRef.current?.focus()
      return
    }
    setError(null)
    navigate(buildListingHref(action, { query }))
  }

  const handleClear = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    setValue('')
    setError(null)
    inputRef.current?.focus()
    if (normalizeSearchQuery(defaultValue)) navigate(action)
  }

  return (
    <form
      role="search"
      action={action}
      method="get"
      noValidate
      onSubmit={handleSubmit}
      className={cx(styles.form, className)}
      aria-busy={isPending || undefined}
    >
      <label htmlFor={id} className={cx(styles.label, hideLabel && 'srOnly')}>
        {label}
      </label>
      <div className={styles.row}>
        <div className={styles.field}>
          <Input
            ref={inputRef}
            id={id}
            type="search"
            name={queryParam}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={placeholder}
            maxLength={searchQueryMaxLength}
            autoComplete="off"
            enterKeyHint="search"
            invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={styles.input}
          />
          {value && (
            <a
              href={action}
              onClick={handleClear}
              className={styles.clear}
              aria-label="Wyczyść wyszukiwanie"
            >
              <Icon name="close" size={18} />
            </a>
          )}
        </div>
        <Button
          type="submit"
          icon="search"
          loading={isPending}
          loadingLabel="Szukam…"
          className={styles.submit}
        >
          Szukaj
        </Button>
      </div>
      <p id={errorId} className={styles.error} aria-live="polite">
        {error}
      </p>
    </form>
  )
}
