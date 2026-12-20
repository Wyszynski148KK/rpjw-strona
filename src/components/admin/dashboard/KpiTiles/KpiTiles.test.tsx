import { render, screen } from '@testing-library/react'

import { KpiTiles } from './KpiTiles'

import type { ReactNode } from 'react'

vi.mock('@payloadcms/ui', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

it('kafelki pokazują liczby i prowadzą do przefiltrowanych list', () => {
  render(
    <KpiTiles
      adminRoute="/admin"
      data={{
        newInquiries: 3,
        waitingInquiries: 5,
        upcomingBookings: 2,
        publishedPosts: 8,
        draftPosts: 1,
        recentInquiries: [],
        nextBookings: [],
        homePageId: null,
        hasAi: false,
      }}
    />,
  )
  expect(screen.getByRole('link', { name: /Nowe zapytania.*3/ })).toHaveAttribute(
    'href',
    '/admin/collections/inquiries?status=new',
  )
  expect(screen.getByRole('link', { name: /oczekujące na odpowiedź.*5/ })).toHaveAttribute(
    'href',
    '/admin/collections/inquiries?status=waiting',
  )
  expect(screen.getByRole('link', { name: /Szkice.*1/ })).toHaveAttribute(
    'href',
    '/admin/collections/posts?status=draft',
  )
})
