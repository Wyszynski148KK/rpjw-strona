'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

export type LivePreviewListenerProps = {
  serverURL: string
}

export function LivePreviewListener({ serverURL }: LivePreviewListenerProps) {
  const router = useRouter()
  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />
}
