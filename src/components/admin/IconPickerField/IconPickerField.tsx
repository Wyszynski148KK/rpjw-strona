'use client'

import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'

import { icons } from '@/components/ui/Icon/icons'
import { cx } from '@/lib/utils/cx'

import styles from './IconPickerField.module.css'

import type { IconName } from '@/components/ui/Icon/icons'
import type { SelectFieldClientProps } from 'payload'

function isIconName(value: string): value is IconName {
  return value in icons
}

export function getIconOptions(options: SelectFieldClientProps['field']['options']): IconName[] {
  return options
    .map((option) => (typeof option === 'string' ? option : option.value))
    .filter(isIconName)
}

export function IconPickerField({ field, path, readOnly }: SelectFieldClientProps) {
  const { value, setValue, showError } = useField<string>({ path })
  const options = getIconOptions(field.options)
  const labelId = `label-${path.replace(/\./g, '__')}`
  const description =
    typeof field.admin?.description === 'string' ? field.admin.description : undefined

  return (
    <div className={styles.field}>
      <FieldLabel label={field.label} required={field.required} path={path} as="span" />
      <span id={labelId} className={styles.hidden}>
        Wybierz ikonę
      </span>
      <div className={styles.grid} role="group" aria-labelledby={labelId}>
        {options.map((name) => {
          const Glyph = icons[name]
          const selected = value === name
          return (
            <button
              key={name}
              type="button"
              className={cx(styles.option, selected && styles.selected)}
              aria-pressed={selected}
              aria-label={`Ikona ${name}`}
              title={name}
              disabled={readOnly}
              onClick={() => setValue(selected && !field.required ? null : name)}
            >
              <Glyph width={22} height={22} aria-hidden="true" focusable="false" />
            </button>
          )
        })}
      </div>
      <FieldError path={path} showError={showError} />
      {description ? <FieldDescription path={path} description={description} /> : null}
    </div>
  )
}
