import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { PageView } from '@/components/sections/page/PageView'
import { loadPageView, pageMetadata } from '@/lib/payload/views'

import type { Metadata } from 'next'

const aboutSlug = 'o-mnie'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const view = await loadPageView(aboutSlug)
  if (!view) notFound()
  return pageMetadata(view.page)
}

export default async function AboutPage() {
  await connection()
  const view = await loadPageView(aboutSlug)
  if (!view) notFound()

  return <PageView page={view.page} blockData={view.blockData} reviews={view.reviews} withPhoto />
}
