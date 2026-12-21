import { Link } from '@payloadcms/ui'

import styles from './KpiTiles.module.css'

import type { DashboardData } from '../getDashboardData'
import type { PillTone } from '@/components/admin/StatusPill'

export type KpiTilesProps = { data: DashboardData; adminRoute: string }

type Tile = { label: string; value: number; pill: string; tone: PillTone; path: string }

function getTiles(data: DashboardData): Tile[] {
  return [
    {
      label: 'Nowe zapytania',
      value: data.newInquiries,
      pill: 'z formularza',
      tone: 'new',
      path: '/collections/inquiries?status=new',
    },
    {
      label: 'Zapytania oczekujące na odpowiedź',
      value: data.waitingInquiries,
      pill: 'bez odpowiedzi',
      tone: 'wait',
      path: '/collections/inquiries?status=waiting',
    },
    {
      label: 'Nadchodzące spotkania',
      value: data.upcomingBookings,
      pill: 'w ciągu 5 dni',
      tone: 'ok',
      path: '/collections/bookings',
    },
    {
      label: 'Opublikowane wpisy',
      value: data.publishedPosts,
      pill: 'blog',
      tone: 'off',
      path: '/collections/posts?status=published',
    },
    {
      label: 'Szkice',
      value: data.draftPosts,
      pill: 'do dokończenia',
      tone: 'wait',
      path: '/collections/posts?status=draft',
    },
  ]
}

export function KpiTiles({ data, adminRoute }: KpiTilesProps) {
  return (
    <ul className={styles.tiles} aria-label="Podsumowanie">
      {getTiles(data).map(({ label, value, pill, tone, path }) => (
        <li key={label}>
          <Link href={`${adminRoute}${path}`} prefetch={false} className={`pnl ${styles.tile}`}>
            <span className={styles.label}>{label}</span>
            <strong className={styles.value}>{value}</strong>
            <span className={`pill p-${tone}`}>{pill}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
