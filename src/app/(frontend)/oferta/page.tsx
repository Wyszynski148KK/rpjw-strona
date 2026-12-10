import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { OfferCta } from '@/components/sections/offer/OfferCta'
import { PaymentInfo } from '@/components/sections/offer/PaymentInfo'
import { PageView } from '@/components/sections/page/PageView'
import { loadPageView, pageMetadata } from '@/lib/payload/views'

import type { BlockOverrides } from '@/components/blocks/RenderBlocks'
import type { Metadata } from 'next'

const offerSlug = 'oferta'

const offerOverrides: BlockOverrides = { text: PaymentInfo, cta: OfferCta }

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

  return <PageView page={view.page} blockData={view.blockData} overrides={offerOverrides} />
}
