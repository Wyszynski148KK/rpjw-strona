import { connection } from 'next/server'

import { ThankYouView, thankYouTitle } from '@/components/sections/system/ThankYouView'
import { getSiteSettings } from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { thankYouPath } from '@/lib/seo/paths'

import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const settings = await getSiteSettings()
  return buildMetadata({
    path: thankYouPath,
    fallbackTitle: thankYouTitle,
    settings,
    noindex: true,
  })
}

export default async function ThankYouPage() {
  await connection()
  const settings = await getSiteSettings()
  return <ThankYouView phone={settings.phone} />
}
