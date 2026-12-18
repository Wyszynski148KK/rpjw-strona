import { connection } from 'next/server'

import { SiteMapView, siteMapTitle } from '@/components/sections/site-map/SiteMapView'
import { getSiteMapLinks, getSiteSettings } from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { siteMapPath } from '@/lib/seo/paths'

import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const settings = await getSiteSettings()
  return buildMetadata({
    path: siteMapPath,
    fallbackTitle: siteMapTitle,
    settings,
    noindex: true,
  })
}

export default async function SiteMapPage() {
  await connection()
  return <SiteMapView links={await getSiteMapLinks()} />
}
