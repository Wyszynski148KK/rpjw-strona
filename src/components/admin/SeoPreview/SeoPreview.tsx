'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'

import { getDisplayHost, getDocumentPath, isRoutableCollection } from '@/lib/seo/paths'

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

  return (
    <section className={styles.preview} aria-label="Podgląd wyniku w Google">
      <p className={styles.heading}>Podgląd w Google</p>
      <div className={styles.card}>
        <p className={styles.url}>{buildPreviewUrl(collectionSlug, slug)}</p>
        <p className={styles.title}>{title || 'Tytuł uzupełni się automatycznie przy zapisie'}</p>
        <p className={styles.description}>
          {description || 'Opis uzupełni się automatycznie przy zapisie.'}
        </p>
      </div>
    </section>
  )
}
