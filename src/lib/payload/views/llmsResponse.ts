import { connection } from 'next/server'

import { isStagingSite } from '@/config/siteEnv'
import { getLlmsContent, getSiteContext, getSiteSettings } from '@/lib/payload/queries'

import type { LlmsInput } from '@/lib/seo/llms'

const textHeaders = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'public, max-age=0, must-revalidate',
}

const notFoundResponse = () => new Response(null, { status: 404 })

export async function llmsResponse(build: (input: LlmsInput) => string): Promise<Response> {
  if (isStagingSite()) return notFoundResponse()
  await connection()
  const settings = await getSiteSettings()
  if (settings.aiVisibility?.llmsTxtEnabled === false) return notFoundResponse()
  const [content, site] = await Promise.all([getLlmsContent(), getSiteContext()])
  const body = build({ ...content, site, siteDescription: settings.defaultSeo?.description })
  return new Response(body, { headers: textHeaders })
}
