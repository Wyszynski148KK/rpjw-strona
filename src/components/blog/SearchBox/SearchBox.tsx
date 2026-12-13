'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import {
  buildListingHref,
  normalizeSearchQuery,
  queryParam,
  searchQueryMaxLength,
} from '@/lib/blog'
import { cx } from '@/lib/utils/cx'

import styles from './SearchBox.module.css'

import type { FormEvent } from 'react'

export type SearchBoxProps = {
  action: string
  defaultValue?: string
  label: string
  placeholder: string
  hideLabel?: boolean
  clearLabel?: string
  debounceMs?: number
  className?: string
}

export function SearchBox({
  action,
  defaultValue = '',
  label,
  placeholder,
  hideLabel = false,
  clearLabel,
  debounceMs = 400,
  className,
}: SearchBoxProps) {
  const router = useRouter()
  const id = useId()
  const [value, setValue] = useState(defaultValue)
  const debounced = useDebouncedValue(value, debounceMs)
  const lastQuery = useRef(normalizeSearchQuery(defaultValue))

  useEffect(() => {
    const query = normalizeSearchQuery(debounced)
    if (query === lastQuery.current) return
    lastQuery.current = query
    router.replace(buildListingHref(action, { query }), { scroll: false })
  }, [action, debounced, router])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = normalizeSearchQuery(value)
    lastQuery.current = query
    router.replace(buildListingHref(action, { query }), { scroll: false })
  }

  const handleClear = () => {
    setValue('')
    lastQuery.current = ''
    router.replace(action, { scroll: false })
  }

  return (
    <form
      role="search"
      action={action}
      method="get"
      onSubmit={handleSubmit}
      className={cx(styles.form, className)}
    >
      <label htmlFor={id} className={cx(styles.label, hideLabel && 'srOnly')}>
        {label}
      </label>
      <div className={styles.row}>
        <Input
          id={id}
          type="search"
          name={queryParam}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          maxLength={searchQueryMaxLength}
          autoComplete="off"
          className={styles.input}
        />
        {clearLabel && (
          <Button type="button" variant="line" onClick={handleClear}>
            {clearLabel}
          </Button>
        )}
        <button type="submit" className="srOnly">
          Szukaj
        </button>
      </div>
    </form>
  )
}
