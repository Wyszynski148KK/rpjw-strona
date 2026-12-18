import { buildConsentCookie } from '@/lib/consent'
import { getSiteUrl } from '@/lib/seo/paths'
import { consentSchema } from '@/lib/validation/consent'

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export async function POST(request: Request): Promise<Response> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return new Response(null, { status: 415, headers: noStoreHeaders })
  }
  const parsed = consentSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return new Response(null, { status: 400, headers: noStoreHeaders })
  return new Response(null, {
    status: 204,
    headers: {
      ...noStoreHeaders,
      'Set-Cookie': buildConsentCookie(parsed.data, { secure: getSiteUrl().startsWith('https:') }),
    },
  })
}
