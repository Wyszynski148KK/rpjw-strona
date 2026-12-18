import { NextResponse } from 'next/server'

import { getIndexNowKey, getIndexNowKeyPath } from '@/lib/seo/indexNow'
import { matchRedirect } from '@/lib/seo/redirects'
import {
  createRedirectMapSource,
  getInternalAppOrigin,
} from '@/lib/seo/redirects/redirectMapSource'

import type { NextRequest } from 'next/server'

const getRedirectMap = createRedirectMapSource({
  url: `${getInternalAppOrigin()}/api/redirects-map`,
})

function absoluteTarget(target: string, request: NextRequest): URL {
  if (/^https?:\/\//i.test(target)) return new URL(target)
  return new URL(target, request.url)
}

export async function proxy(request: NextRequest) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return NextResponse.next()
  const { pathname } = request.nextUrl
  if (pathname === getIndexNowKeyPath()) {
    return new NextResponse(getIndexNowKey(), {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
  const target = matchRedirect(await getRedirectMap(), pathname)
  if (target) return NextResponse.redirect(absoluteTarget(target, request), 301)
  if (pathname.length > 1 && pathname.endsWith('/')) {
    const url = new URL(request.url)
    url.pathname = pathname.replace(/\/+$/, '') || '/'
    return NextResponse.redirect(url, 301)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|admin|_next|next/|brand/|robots\\.txt|sitemap\\.xml|favicon\\.ico).*)'],
}
