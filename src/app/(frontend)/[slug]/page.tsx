import { notFound, permanentRedirect } from 'next/navigation'

import { PageView } from '@/components/sections/page/PageView'
import { loadPageView, pageMetadata } from '@/lib/payload/views'
import { homePageSlug } from '@/lib/seo/paths'

import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  if (slug === homePageSlug) return {}
  const view = await loadPageView(slug)
  if (!view) notFound()
  return pageMetadata(view.page)
}

export default async function CmsPage({ params }: PageProps) {
  const { slug } = await params
  if (slug === homePageSlug) permanentRedirect('/')
  const view = await loadPageView(slug)
  if (!view) notFound()

  return (
    <PageView page={view.page} blockData={view.blockData} legalDocuments={view.legalDocuments} />
  )
}
