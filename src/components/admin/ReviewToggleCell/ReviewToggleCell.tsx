'use client'

import { toast, useConfig } from '@payloadcms/ui'
import { useState } from 'react'

import { AdminSwitch } from '@/components/admin/AdminSwitch'

import { updateReviewFlag } from './updateReviewFlag'

import type { ReviewFlag } from './updateReviewFlag'
import type { DefaultCellComponentProps } from 'payload'

export type ReviewToggleCellProps = Pick<DefaultCellComponentProps, 'cellData' | 'rowData'> & {
  field: { name?: string }
}

const flagLabels: Record<ReviewFlag, string> = {
  visible: 'Widoczna na stronie',
  featured: 'Wyróżniona',
}

export function ReviewToggleCell({ cellData, rowData, field }: ReviewToggleCellProps) {
  const { config } = useConfig()
  const [change, setChange] = useState<{ id: unknown; value: boolean } | null>(null)
  const [saving, setSaving] = useState(false)
  const checked = change && change.id === rowData.id ? change.value : Boolean(cellData)
  const flag: ReviewFlag = field.name === 'featured' ? 'featured' : 'visible'

  const toggle = async () => {
    const next = !checked
    setChange({ id: rowData.id, value: next })
    setSaving(true)
    try {
      await updateReviewFlag(
        `${config.serverURL}${config.routes.api}`,
        rowData.id as number,
        flag,
        next,
      )
      toast.success('Zapisano.')
    } catch {
      setChange(null)
      toast.error('Nie udało się zapisać zmiany. Odśwież stronę i spróbuj ponownie.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminSwitch
      checked={checked}
      disabled={saving}
      aria-label={`${flagLabels[flag]}: ${String(rowData.author ?? '')}`}
      onClick={() => void toggle()}
    />
  )
}
