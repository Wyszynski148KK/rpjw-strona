'use client'

import {
  Button,
  FieldDescription,
  FieldError,
  FieldLabel,
  toast,
  useDocumentInfo,
  useField,
  useForm,
} from '@payloadcms/ui'
import { useState } from 'react'

import { cx } from '@/lib/utils/cx'

import { describeLength, getLengthStatus, getMeterWidth } from './getLengthStatus'
import styles from './SeoMetaField.module.css'

import type { TextFieldClientProps } from 'payload'

export type SeoMetaKind = 'title' | 'description'

export type SeoMetaFieldProps = Omit<TextFieldClientProps, 'field'> & {
  field: TextFieldClientProps['field']
  kind: SeoMetaKind
  maxLength: number
}

export async function requestGeneratedMeta(
  collection: string,
  kind: SeoMetaKind,
  doc: Record<string, unknown>,
): Promise<string> {
  const response = await fetch('/api/seo/generate', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ collection, field: kind, doc }),
  })
  if (!response.ok) throw new Error(`Generowanie nie powiodło się (${response.status})`)
  const { result } = (await response.json()) as { result?: string }
  return result ?? ''
}

export function SeoMetaField({ field, path, readOnly, kind, maxLength }: SeoMetaFieldProps) {
  const { value, setValue, showError } = useField<string>({ path })
  const { getData } = useForm()
  const { collectionSlug } = useDocumentInfo()
  const [isGenerating, setIsGenerating] = useState(false)
  const inputId = `field-${path.replace(/\./g, '__')}`
  const counterId = `${inputId}-counter`
  const length = (value ?? '').length
  const status = getLengthStatus(length, maxLength)
  const description =
    typeof field.admin?.description === 'string' ? field.admin.description : undefined

  async function generate() {
    if (!collectionSlug) return
    setIsGenerating(true)
    try {
      setValue(await requestGeneratedMeta(collectionSlug, kind, getData()))
    } catch {
      toast.error('Nie udało się wygenerować propozycji. Spróbuj ponownie.')
    } finally {
      setIsGenerating(false)
    }
  }

  const inputProps = {
    id: inputId,
    className: styles.input,
    value: value ?? '',
    readOnly,
    'aria-invalid': showError || undefined,
    'aria-describedby': counterId,
    onChange: (event: { target: { value: string } }) => setValue(event.target.value),
  }

  return (
    <div className={styles.field}>
      <div className={styles.header}>
        <FieldLabel htmlFor={inputId} label={field.label} required={field.required} path={path} />
        {!readOnly && collectionSlug ? (
          <Button
            buttonStyle="pill"
            size="small"
            disabled={isGenerating}
            onClick={() => void generate()}
          >
            {isGenerating ? 'Generuję…' : 'Wygeneruj automatycznie'}
          </Button>
        ) : null}
      </div>
      <FieldError path={path} showError={showError} />
      {kind === 'description' ? (
        <textarea {...inputProps} rows={3} />
      ) : (
        <input {...inputProps} type="text" />
      )}
      <div className={cx(styles.meter, styles[status])} aria-hidden="true">
        <span style={{ width: getMeterWidth(length, maxLength) }} />
      </div>
      <p id={counterId} className={cx(styles.counter, styles[status])} aria-live="polite">
        {describeLength(length, maxLength)}
      </p>
      {description ? <FieldDescription description={description} path={path} /> : null}
    </div>
  )
}
