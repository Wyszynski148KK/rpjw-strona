'use client'

import { Link, toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { startTransition, useOptimistic, useState } from 'react'

import { AdminIcon } from '@/components/admin/AdminIcon'
import { ContentFlags } from '@/components/admin/ContentFlags'
import { useAdminApi } from '@/hooks/useAdminApi'
import { getErrorMessage, requestAdminApi } from '@/lib/payload/adminApi'
import { cx } from '@/lib/utils/cx'

import { buildReorderRequest, moveItem } from './reorder'
import styles from './SpecializationsOrder.module.css'

import type { Orderable } from './reorder'
import type { ContentFlagsProps } from '@/components/admin/ContentFlags'
import type { DragEvent } from 'react'

export type OrderedItem = Orderable & ContentFlagsProps & { name: string; isDraft: boolean }

export type SpecializationsOrderProps = { items: OrderedItem[]; path: string }

const failureMessage = 'Nie udało się zapisać kolejności. Odśwież stronę i spróbuj ponownie.'

export function SpecializationsOrder({ items, path }: SpecializationsOrderProps) {
  const apiUrl = useAdminApi()
  const router = useRouter()
  const [ordered, setOrdered] = useOptimistic(items)
  const [dragged, setDragged] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  function move(from: number, to: number) {
    const body = buildReorderRequest('specializations', ordered, from, to)
    if (!body || isSaving) return
    const { name } = ordered[from]
    setIsSaving(true)
    startTransition(async () => {
      setOrdered(moveItem(ordered, from, to))
      try {
        await requestAdminApi(`${apiUrl}/reorder`, {
          method: 'POST',
          body,
          fallbackMessage: failureMessage,
        })
        setAnnouncement(`${name}: pozycja ${to + 1} z ${ordered.length}`)
      } catch (failure) {
        toast.error(getErrorMessage(failure, failureMessage))
      }
      setIsSaving(false)
      router.refresh()
    })
  }

  function drop(event: DragEvent<HTMLLIElement>, to: number) {
    event.preventDefault()
    if (dragged !== null) move(dragged, to)
    setDragged(null)
  }

  return (
    <>
      <p className="adm-sr" role="status">
        {announcement}
      </p>
      <ol className={styles.list} aria-label="Kolejność specjalizacji">
        {ordered.map((item, index) => (
          <li
            key={item.id}
            className={cx(styles.item, dragged === index && styles.dragged)}
            draggable={!isSaving}
            onDragStart={(event) => {
              event.dataTransfer.setData('text/plain', item.name)
              event.dataTransfer.effectAllowed = 'move'
              setDragged(index)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => drop(event, index)}
            onDragEnd={() => setDragged(null)}
          >
            <span className={styles.grip}>
              <AdminIcon name="grip" />
            </span>
            <span className={styles.number}>{index + 1}</span>
            <span className={styles.name}>
              <Link href={`${path}/${item.id}`} prefetch={false} draggable={false}>
                {item.name}
              </Link>
              {item.isDraft ? <span className="pill p-wait">Szkic</span> : null}
              <ContentFlags {...item} />
            </span>
            <button
              type="button"
              className="abtn abtn-s"
              aria-label={`Przesuń w górę: ${item.name}`}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
            >
              ↑
            </button>
            <button
              type="button"
              className="abtn abtn-s"
              aria-label={`Przesuń w dół: ${item.name}`}
              disabled={index === ordered.length - 1}
              onClick={() => move(index, index + 1)}
            >
              ↓
            </button>
            <Link
              href={`${path}/${item.id}`}
              prefetch={false}
              draggable={false}
              className={`abtn abtn-s ${styles.edit}`}
              aria-label={`Edytuj: ${item.name}`}
            >
              Edytuj
            </Link>
          </li>
        ))}
      </ol>
    </>
  )
}
