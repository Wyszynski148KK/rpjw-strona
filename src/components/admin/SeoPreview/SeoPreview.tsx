'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'

import { getDisplayHost, getDocumentPath, isRoutableCollection } from '@/lib/seo/paths'
import { cx } from '@/lib/utils/cx'

import styles from './SeoPreview.module.css'

export type SeoPreviewProps = {
  titlePath?: string
  descriptionPath?: string
}

export function buildPreviewUrl(collection: string | undefined, slug: unknown): string {
  const host = getDisplayHost()
  if (!collection || !isRoutableCollection(collection)) return host
  const path = getDocumentPath(collection, typeof slug === 'string' ? slug : undefined)
  return [host, ...path.split('/').filter(Boolean)].join(' › ')
}

const devices = [
  { id: 'desktop', label: 'Desktop', maxDescription: 155 },
  { id: 'mobile', label: 'Mobile', maxDescription: 118 },
] as const

export function cutDescription(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function SeoPreview({
  titlePath = 'meta.title',
  descriptionPath = 'meta.description',
}: SeoPreviewProps) {
  const { collectionSlug } = useDocumentInfo()
  const title = useFormFields(([fields]) => asText(fields[titlePath]?.value))
  const description = useFormFields(([fields]) => asText(fields[descriptionPath]?.value))
  const slug = useFormFields(([fields]) => fields.slug?.value)
  const [device, setDevice] = useState<(typeof devices)[number]>(devices[0])

  return (
    <section className={styles.preview} aria-label="Podgląd wyniku w Google">
      <div className={styles.heading}>
        <strong>Podgląd w Google</strong>
        <div className="seg">
          {devices.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === device.id}
              onClick={() => setDevice(option)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className={cx(styles.card, device.id === 'mobile' && styles.mobile)}>
        <p className={styles.url}>{buildPreviewUrl(collectionSlug, slug)}</p>
        <p className={styles.title}>{title || 'Tytuł uzupełni się automatycznie przy zapisie'}</p>
        <p className={styles.description}>
          {cutDescription(description, device.maxDescription) ||
            'Opis uzupełni się automatycznie przy zapisie.'}
        </p>
      </div>
    </section>
  )
}
