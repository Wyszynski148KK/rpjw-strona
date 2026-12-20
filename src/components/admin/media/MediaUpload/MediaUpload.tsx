'use client'

import { useBulkUpload, useModal } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

import { cx } from '@/lib/utils/cx'

import styles from './MediaUpload.module.css'

import type { DragEvent } from 'react'

const acceptedTypes = 'image/jpeg,image/png,image/webp,image/avif'

export function MediaUpload() {
  const { drawerSlug, setCollectionSlug, setInitialFiles, setOnSuccess } = useBulkUpload()
  const { openModal } = useModal()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isOver, setIsOver] = useState(false)

  function upload(files: FileList | null) {
    if (!files || files.length === 0) return
    setCollectionSlug('media')
    setInitialFiles(files)
    setOnSuccess(() => router.refresh())
    openModal(drawerSlug)
  }

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    setIsOver(false)
    upload(event.dataTransfer.files)
  }

  return (
    <div
      className={cx(styles.drop, isOver && styles.over)}
      role="group"
      aria-label="Wgrywanie plików"
      onDragOver={(event) => {
        event.preventDefault()
        setIsOver(true)
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={drop}
    >
      <strong>Przeciągnij i upuść pliki tutaj</strong>
      <span className={styles.formats}>JPG, PNG, WebP lub AVIF</span>
      <p className={styles.info}>
        Zdjęcia są automatycznie zmniejszane i optymalizowane przy wgrywaniu (maks. 2560 px, format
        WebP/AVIF).
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={acceptedTypes}
        multiple
        hidden
        aria-label="Pliki do wgrania"
        onChange={(event) => upload(event.target.files)}
      />
      <button type="button" className="abtn" onClick={() => inputRef.current?.click()}>
        Wybierz pliki
      </button>
    </div>
  )
}
