import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { ContactPageSection } from '@/components/sections/contact/ContactPageSection'
import { PageView } from '@/components/sections/page/PageView'
import { getContactTopics } from '@/lib/payload/queries'
import { loadPageView, pageMetadata } from '@/lib/payload/views'
import { getTurnstileSiteKey } from '@/lib/security/turnstile'
import { contactPath } from '@/lib/seo/paths'

import type { Metadata } from 'next'

const contactSlug = contactPath.slice(1)

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const view = await loadPageView(contactSlug)
  if (!view) notFound()
  return pageMetadata(view.page)
}

export default async function ContactPage() {
  await connection()
  const view = await loadPageView(contactSlug)
  if (!view) notFound()
  const topics = await getContactTopics()

  return (
    <PageView
      page={view.page}
      blockData={view.blockData}
      reviews={view.reviews}
      contactSection={
        <ContactPageSection
          site={view.blockData.site}
          topics={topics}
          turnstileSiteKey={getTurnstileSiteKey()}
        />
      }
    />
  )
}
