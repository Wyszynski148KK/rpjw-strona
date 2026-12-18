import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { PageView } from '@/components/sections/page/PageView'
import { JsonLd } from '@/components/seo/JsonLd'
import { loadPageView, pageMetadata } from '@/lib/payload/views'
import { getDocumentPath } from '@/lib/seo/paths'
import { buildOfferJsonLd } from '@/lib/seo/schema/offer'

import type { Metadata } from 'next'

const offerSlug = 'oferta'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const view = await loadPageView(offerSlug)
  if (!view) notFound()
  return pageMetadata(view.page)
}

export default async function OfferPage() {
  await connection()
  const view = await loadPageView(offerSlug)
  if (!view) notFound()
  const offerJsonLd = buildOfferJsonLd({
    page: view.page,
    path: getDocumentPath('pages', view.page.slug),
    description: view.page.meta?.description,
    site: view.blockData.site,
  })

  return (
    <>
      {offerJsonLd && <JsonLd data={offerJsonLd} />}
      <PageView page={view.page} blockData={view.blockData} />
    </>
  )
}
