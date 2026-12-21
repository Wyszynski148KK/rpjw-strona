import { Link } from '@payloadcms/ui'

import { AdminIcon } from '@/components/admin/AdminIcon'
import { ClearStepNav } from '@/components/admin/navigation/ClearStepNav'
import { formatToday } from '@/lib/utils/panelDates'

import { getDashboardData } from '../getDashboardData'
import { KpiTiles } from '../KpiTiles'
import { QuickActions } from '../QuickActions'
import { RecentInquiries } from '../RecentInquiries'
import { UpcomingBookings } from '../UpcomingBookings'
import styles from './Dashboard.module.css'

import type { Payload } from 'payload'

export type DashboardProps = { payload: Payload }

export async function Dashboard({ payload }: DashboardProps) {
  const data = await getDashboardData(payload)
  const adminRoute = payload.config.routes.admin

  return (
    <div className="adm-main">
      <ClearStepNav />
      <div className="adm-head">
        <div>
          <h1>Dzień dobry, Panie Mecenasie</h1>
          <p>Oto, co dzieje się na stronie.</p>
          <p className={styles.today}>Dziś: {formatToday()}</p>
        </div>
        <Link href="/" target="_blank" prefetch={false} className="abtn">
          <AdminIcon name="external" />
          Zobacz stronę
        </Link>
      </div>
      <KpiTiles data={data} adminRoute={adminRoute} />
      <QuickActions homePageId={data.homePageId} adminRoute={adminRoute} hasAi={data.hasAi} />
      <div className={styles.columns}>
        <RecentInquiries inquiries={data.recentInquiries} adminRoute={adminRoute} />
        <UpcomingBookings bookings={data.nextBookings} adminRoute={adminRoute} />
      </div>
    </div>
  )
}
