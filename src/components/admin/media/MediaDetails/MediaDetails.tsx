'use client'

import { Link } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { ConfirmDeleteButton } from '@/components/admin/ConfirmDeleteButton'
import { useAdminApi } from '@/hooks/useAdminApi'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'

import styles from './MediaDetails.module.css'

import type { MediaItem } from '../mediaItem'
import type { FormEvent } from 'react'

export type MediaDetailsProps = { item: MediaItem; editHref: string; listHref: string }

const failureMessage = 'Nie udało się zapisać opisu. Spróbuj ponownie.'

export function MediaDetails({ item, editHref, listHref }: MediaDetailsProps) {
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [alt, setAlt] = useState(item.alt)
  const [status, setStatus] = useState<'idle' | 'busy' | 'saved'>('idle')
  const [error, setError] = useState<string | null>(null)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = alt.trim()
    if (!value) {
      setError('Tekst alternatywny jest wymagany dla dostępności i SEO.')
      return
    }
    setStatus('busy')
    setError(null)
    try {
      await requestAdminApi(`${apiUrl}/media/${item.id}`, {
        method: 'PATCH',
        body: { alt: value },
        fallbackMessage: failureMessage,
      })
      setStatus('saved')
      router.refresh()
    } catch (failure) {
      setError(getErrorMessage(failure, failureMessage))
      setStatus('idle')
    }
  }

  return (
    <section className={`pnl ${styles.details}`} aria-label={`Plik: ${item.filename}`}>
      <h2>{item.filename}</h2>
      <dl className={styles.sizes}>
        <dt>Przed</dt>
        <dd>{item.before ?? '–'}</dd>
        <dt>Po</dt>
        <dd className={styles.after}>{item.after ?? '–'}</dd>
        {item.webp ? (
          <>
            <dt>Wersja na stronę</dt>
            <dd className={styles.after}>{item.webp}</dd>
          </>
        ) : null}
      </dl>
      <form className={styles.form} noValidate onSubmit={(event) => void save(event)}>
        <div className="fld">
          <label htmlFor="media-alt">Tekst alternatywny (wymagany)</label>
          <input
            id="media-alt"
            className="inp"
            value={alt}
            placeholder="Opisz, co jest na obrazie"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'media-alt-error' : undefined}
            onChange={(event) => {
              setAlt(event.target.value)
              setStatus('idle')
            }}
          />
          {error ? (
            <p id="media-alt-error" role="alert" className="emsg">
              {error}
            </p>
          ) : null}
        </div>
        <div className="adm-actions">
          <button type="submit" className="abtn abtn-p" disabled={status === 'busy'}>
            Zapisz
          </button>
          <Link href={editHref} prefetch={false} className="abtn">
            Kadrowanie i zamiana pliku
          </Link>
          <ConfirmDeleteButton
            apiPath={`/media/${item.id}`}
            itemName={item.filename}
            question="Usunąć plik?"
            successMessage="Plik usunięty."
            redirectTo={listHref}
          />
        </div>
        {status === 'saved' ? (
          <p role="status" className={styles.saved}>
            <span className="pill p-ok">Zapisano</span>
          </p>
        ) : null}
      </form>
    </section>
  )
}
