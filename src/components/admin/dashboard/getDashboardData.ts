import { countPostDrafts } from '@/components/admin/posts/getPosts'
import { isAiEnabled } from '@/lib/ai/settings'
import { homePageSlug } from '@/lib/seo/paths'
import { addDays } from '@/lib/utils/panelDates'

import type { Booking, Inquiry } from '@/types/payload-types'
import type { Payload, Where } from 'payload'

const soonDays = 5
const listSize = 3

export type DashboardData = {
  newInquiries: number
  waitingInquiries: number
  upcomingBookings: number
  publishedPosts: number
  draftPosts: number
  recentInquiries: Inquiry[]
  nextBookings: Booking[]
  homePageId: number | null
  hasAi: boolean
}

const activeBooking: Where = { status: { in: ['confirmed', 'pending', 'rescheduled'] } }

export async function getDashboardData(
  payload: Payload,
  now: Date = new Date(),
): Promise<DashboardData> {
  const count = async (collection: 'inquiries' | 'bookings' | 'posts', where: Where) =>
    (await payload.count({ collection, where })).totalDocs
  const startsAfterNow: Where = { startAt: { greater_than_equal: now.toISOString() } }
  const startsSoon: Where = {
    startAt: { less_than_equal: addDays(now, soonDays).toISOString() },
  }

  const [
    newInquiries,
    waitingInquiries,
    upcomingBookings,
    publishedPosts,
    draftPosts,
    recent,
    next,
    home,
    hasAi,
  ] = await Promise.all([
    count('inquiries', { status: { equals: 'new' } }),
    count('inquiries', { status: { in: ['new', 'read'] } }),
    count('bookings', { and: [activeBooking, startsAfterNow, startsSoon] }),
    count('posts', { _status: { equals: 'published' } }),
    countPostDrafts(payload),
    payload.find({ collection: 'inquiries', sort: '-createdAt', limit: listSize, depth: 0 }),
    payload.find({
      collection: 'bookings',
      where: { and: [activeBooking, startsAfterNow] },
      sort: 'startAt',
      limit: listSize,
      depth: 0,
    }),
    payload.find({
      collection: 'pages',
      where: { slug: { equals: homePageSlug } },
      limit: 1,
      depth: 0,
      select: { slug: true },
    }),
    isAiEnabled(payload),
  ])

  return {
    newInquiries,
    waitingInquiries,
    upcomingBookings,
    publishedPosts,
    draftPosts,
    recentInquiries: recent.docs,
    nextBookings: next.docs,
    homePageId: home.docs[0]?.id ?? null,
    hasAi,
  }
}
