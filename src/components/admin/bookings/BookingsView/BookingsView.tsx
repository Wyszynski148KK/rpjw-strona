import { DrawerAwareList, pickDefaultListProps } from '@/components/admin/lists/DrawerAwareList'
import { FilterLinks } from '@/components/admin/lists/FilterLinks'
import { ListPager } from '@/components/admin/lists/ListPager'
import { buildListHref, readOption, readPositiveInteger } from '@/components/admin/lists/listParams'
import { calcomUpcomingBookingsUrl } from '@/config/calcom'

import { BookingsTable } from '../BookingsTable'

import type { AdminListProps } from '@/components/admin/lists/types'

const pageSize = 30

const filterKeys = ['all', 'online', 'office', 'client', 'external'] as const

const filterLabels: Record<(typeof filterKeys)[number], string> = {
  all: 'Wszystkie',
  online: 'Online (Google Meet)',
  office: 'W kancelarii',
  client: 'U klienta',
  external: 'Zewnętrzne',
}

export async function BookingsView(props: AdminListProps) {
  const { payload, searchParams } = props
  const filter = readOption(searchParams, 'rodzaj', filterKeys, 'all')
  const page = readPositiveInteger(searchParams, 'strona') ?? 1
  const path = `${payload.config.routes.admin}/collections/bookings`
  const kind = filter === 'all' ? undefined : filter
  const { docs, totalPages } = await payload.find({
    collection: 'bookings',
    where: kind ? { meetingType: { equals: kind } } : {},
    sort: '-startAt',
    limit: pageSize,
    page,
    depth: 0,
  })

  return (
    <DrawerAwareList defaultList={pickDefaultListProps(props)}>
      <div className="adm-main">
        <div className="adm-head">
          <div>
            <h1>Rezerwacje</h1>
            <p>Podgląd spotkań z Cal.com. Zmiany terminów wprowadzasz w Cal.com.</p>
          </div>
          <a
            className="abtn abtn-p"
            href={calcomUpcomingBookingsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Otwórz Cal.com ↗
          </a>
        </div>
        <FilterLinks
          label="Filtr rodzaju spotkania"
          links={filterKeys.map((key) => ({
            label: filterLabels[key],
            href: buildListHref(path, { rodzaj: key === 'all' ? null : key }),
            isCurrent: key === filter,
          }))}
        />
        <BookingsTable bookings={docs} path={path} />
        <ListPager path={path} page={page} totalPages={totalPages} params={{ rodzaj: kind }} />
      </div>
    </DrawerAwareList>
  )
}
