'use client'

import {
  Button,
  FieldDescription,
  FieldError,
  FieldLabel,
  useField,
  useFormFields,
} from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { getDisplayHost } from '@/lib/seo/paths'
import { slugify } from '@/lib/utils/slugify'

import styles from './SlugField.module.css'

import type { TextFieldClientProps } from 'payload'

export type SlugFieldProps = TextFieldClientProps & {
  sourceField: string
  urlPrefix: string
}

export function buildSlugPreview(
  host: string,
  urlPrefix: string,
  slug: string | undefined,
): string {
  const prefix = urlPrefix.startsWith('/') ? urlPrefix : `/${urlPrefix}`
  return `${host}${prefix}${slug || '…'}`
}

export function SlugField({ field, path, readOnly, sourceField, urlPrefix }: SlugFieldProps) {
  const { value, setValue, showError } = useField<string>({ path })
  const sourceValue = useFormFields(([fields]) => fields[sourceField]?.value)
  const [isManual, setIsManual] = useState(() => Boolean(value))
  const inputId = `field-${path.replace(/\./g, '__')}`

  useEffect(() => {
    if (isManual || typeof sourceValue !== 'string') return
    const generated = slugify(sourceValue)
    if (generated !== value) setValue(generated)
  }, [isManual, sourceValue, value, setValue])

  const description =
    typeof field.admin?.description === 'string' ? field.admin.description : undefined

  return (
    <div className={styles.field}>
      <FieldLabel htmlFor={inputId} label={field.label} required={field.required} path={path} />
      <div className={styles.inputRow}>
        <input
          id={inputId}
          className={styles.input}
          value={value ?? ''}
          readOnly={readOnly || !isManual}
          aria-invalid={showError || undefined}
          onChange={(event) => setValue(event.target.value)}
          onBlur={() => setValue(slugify(value ?? ''))}
        />
        <Button
          buttonStyle="secondary"
          size="small"
          disabled={readOnly}
          onClick={() => setIsManual(!isManual)}
        >
          {isManual ? 'Twórz z tytułu' : 'Edytuj ręcznie'}
        </Button>
      </div>
      <p className={styles.preview}>{buildSlugPreview(getDisplayHost(), urlPrefix, value)}</p>
      <FieldError path={path} showError={showError} />
      {description ? <FieldDescription path={path} description={description} /> : null}
    </div>
  )
}
