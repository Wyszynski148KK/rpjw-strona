import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { PageView } from '@/components/sections/page/PageView'
import { JsonLd } from '@/components/seo/JsonLd'
import { loadPageView, pageMetadata } from '@/lib/payload/views'
import { homePageSlug } from '@/lib/seo/paths'
import { buildLegalServiceJsonLd } from '@/lib/seo/structuredData'

import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const view = await loadPageView(homePageSlug)
  if (!view) notFound()
  return pageMetadata(view.page)
}

export default async function HomePage() {
  await connection()
  const view = await loadPageView(homePageSlug)
  if (!view) notFound()

  return (
    <>
      <PageView page={view.page} blockData={view.blockData} reviews={view.reviews} />
      <JsonLd data={buildLegalServiceJsonLd(view.blockData.site, view.page.meta?.description)} />
    </>
  )
}
