import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { BookingSection } from '@/components/booking/BookingSection'
import { PageView } from '@/components/sections/page/PageView'
import { getCalcomProfileUrl, getCalcomUsername } from '@/config/calcom'
import { bookingTopicParam, buildBookingNotes, parseBookingTopic } from '@/lib/calcom/bookingLink'
import { loadPageView, pageMetadata } from '@/lib/payload/views'
import { bookingPageSlug } from '@/lib/seo/paths'

import type { Metadata } from 'next'

type BookingPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const view = await loadPageView(bookingPageSlug)
  if (!view) notFound()
  return pageMetadata(view.page)
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  await connection()
  const view = await loadPageView(bookingPageSlug)
  if (!view) notFound()
  const topic = parseBookingTopic((await searchParams)[bookingTopicParam])

  return (
    <PageView
      page={view.page}
      blockData={view.blockData}
      afterBlocks={
        <BookingSection
          calLink={getCalcomUsername()}
          bookingUrl={getCalcomProfileUrl()}
          phone={view.blockData.site.contact.phone}
          notes={buildBookingNotes(topic)}
        />
      }
    />
  )
}
