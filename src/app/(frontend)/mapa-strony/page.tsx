import { connection } from 'next/server'

import { SiteMapView, siteMapTitle } from '@/components/sections/site-map/SiteMapView'
import { getSiteMapLinks, getSiteSettings } from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/metadata'
import { siteMapPath } from '@/lib/seo/paths'

import type { Metadata } from 'next'

const description =
  'Wszystkie podstrony kancelarii w jednym miejscu: specjalizacje, oferta, kontakt, wpisy na blogu i dokumenty.'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const settings = await getSiteSettings()
  return buildMetadata({
    path: siteMapPath,
    fallbackTitle: siteMapTitle,
    fallbackDescription: description,
    settings,
  })
}

export default async function SiteMapPage() {
  await connection()
  return <SiteMapView links={await getSiteMapLinks()} />
}
