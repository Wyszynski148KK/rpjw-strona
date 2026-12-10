import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { isSafePreviewPath } from '@/lib/security/previewPath'

import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest): Promise<Response> {
  const path = request.nextUrl.searchParams.get('path')
  if (!isSafePreviewPath(path)) {
    return new Response('Nieprawidłowy adres podglądu.', { status: 400 })
  }

  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) {
    return new Response('Podgląd szkicu jest dostępny tylko po zalogowaniu do panelu.', {
      status: 401,
    })
  }

  const draft = await draftMode()
  draft.enable()
  redirect(path)
}
