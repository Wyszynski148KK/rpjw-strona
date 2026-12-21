'use client'

import { FieldDescription, FieldError, useDocumentInfo, useField } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { SelectionCountLabel } from '@/components/admin/SelectionCountLabel'
import { useAdminApi } from '@/hooks/useAdminApi'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'

import styles from './RelatedSpecializationsField.module.css'

import type { RelationshipFieldClientProps } from 'payload'

type Option = { id: number; name: string }

export type RelatedSpecializationsFieldProps = Pick<
  RelationshipFieldClientProps,
  'field' | 'path' | 'readOnly'
> & { max: number }

const failureMessage = 'Nie udało się wczytać listy specjalizacji. Odśwież stronę.'

export function toggleRelated(selected: number[], id: number, max: number): number[] {
  if (selected.includes(id)) return selected.filter((item) => item !== id)
  return selected.length >= max ? selected : [...selected, id]
}

export function RelatedSpecializationsField({
  field,
  path,
  readOnly,
  max,
}: RelatedSpecializationsFieldProps) {
  const apiUrl = useAdminApi()
  const { id: documentId } = useDocumentInfo()
  const { value, setValue, showError } = useField<(number | string)[]>({ path })
  const [options, setOptions] = useState<Option[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const selected = (value ?? []).map(Number)
  const labelId = `field-${path}-label`
  const description =
    typeof field.admin?.description === 'string' ? field.admin.description : undefined

  useEffect(() => {
    const query = 'limit=0&depth=0&draft=true&sort=_order&select[name]=true'
    requestAdminApi<{ docs: Option[] }>(`${apiUrl}/specializations?${query}`, {
      method: 'GET',
      fallbackMessage: failureMessage,
    })
      .then(({ docs }) => setOptions(docs))
      .catch((failure: unknown) => setLoadError(getErrorMessage(failure, failureMessage)))
  }, [apiUrl])

  return (
    <div className={styles.field} role="group" aria-labelledby={labelId} id={`field-${path}`}>
      <div id={labelId}>
        <SelectionCountLabel path={path} label="Powiązane specjalizacje" max={max} />
      </div>
      <FieldError path={path} showError={showError} />
      <div className={styles.options}>
        {options
          .filter(({ id }) => id !== Number(documentId))
          .map(({ id, name }) => {
            const isSelected = selected.includes(id)
            return (
              <button
                key={id}
                type="button"
                className={styles.option}
                aria-pressed={isSelected}
                disabled={readOnly || (!isSelected && selected.length >= max)}
                onClick={() => setValue(toggleRelated(selected, id, max))}
              >
                {name}
              </button>
            )
          })}
      </div>
      {loadError ? (
        <p role="alert" className="emsg">
          {loadError}
        </p>
      ) : null}
      {description ? <FieldDescription description={description} path={path} /> : null}
    </div>
  )
}
