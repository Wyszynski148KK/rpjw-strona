'use client'

import { Link, useConfig, useDocumentInfo, useFormModified } from '@payloadcms/ui'
import { useState } from 'react'

import { StatusPill } from '@/components/admin/StatusPill'

import { getEditorStatus } from './editorStatus'

const asString = (value: unknown) => (typeof value === 'string' ? value : undefined)

export function EditorControls() {
  const { collectionSlug, savedDocumentData } = useDocumentInfo()
  const { config } = useConfig()
  const isModified = useFormModified()
  const currentUpdatedAt = asString(savedDocumentData?.updatedAt)
  const [initialUpdatedAt] = useState(currentUpdatedAt)

  return (
    <>
      <span role="status">
        <StatusPill
          status={getEditorStatus({
            isModified,
            initialUpdatedAt,
            currentUpdatedAt,
            currentStatus: savedDocumentData?._status,
          })}
        />
      </span>
      <Link
        className="abtn abtn-s"
        href={`${config.routes.admin}/collections/${collectionSlug}`}
        prefetch={false}
      >
        Zamknij
      </Link>
    </>
  )
}
