import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { isSafePreviewPath } from '@/lib/security/previewPath'

import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest): Promise<Response> {
  const path = request.nextUrl.searchParams.get('path')
  const draft = await draftMode()
  draft.disable()
  redirect(isSafePreviewPath(path) ? path : '/')
}
