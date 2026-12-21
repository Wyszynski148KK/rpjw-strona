import { DrawerAwareList, pickDefaultListProps } from '@/components/admin/lists/DrawerAwareList'
import { FilterLinks } from '@/components/admin/lists/FilterLinks'
import { ListPager } from '@/components/admin/lists/ListPager'
import { buildListHref, readOption, readPositiveInteger } from '@/components/admin/lists/listParams'
import { cx } from '@/lib/utils/cx'

import { InquiryDetails } from '../InquiryDetails'
import { getInquiryFilters, getInquiryWhere, inquiryFilterKeys } from '../inquiryFilters'
import { InquiryList } from '../InquiryList'
import styles from './InquiriesView.module.css'

import type { AdminListProps } from '@/components/admin/lists/types'

const pageSize = 30

export async function InquiriesView(props: AdminListProps) {
  const { payload, searchParams } = props
  const filter = readOption(searchParams, 'status', inquiryFilterKeys, 'all')
  const selectedId = readPositiveInteger(searchParams, 'id')
  const page = readPositiveInteger(searchParams, 'strona') ?? 1
  const path = `${payload.config.routes.admin}/collections/inquiries`
  const status = filter === 'all' ? undefined : filter
  const strona = page > 1 ? page : null

  const [filters, result, selected] = await Promise.all([
    getInquiryFilters(payload, filter),
    payload.find({
      collection: 'inquiries',
      where: getInquiryWhere(filter),
      sort: '-createdAt',
      limit: pageSize,
      page,
      depth: 0,
    }),
    selectedId
      ? payload.findByID({
          collection: 'inquiries',
          id: selectedId,
          depth: 0,
          disableErrors: true,
        })
      : null,
  ])

  return (
    <DrawerAwareList defaultList={pickDefaultListProps(props)}>
      <div className="adm-main">
        <div className="adm-head">
          <h1>Zapytania z formularza</h1>
        </div>
        <FilterLinks
          label="Filtr statusu zapytań"
          links={filters.map(({ key, label }) => ({
            label,
            href: buildListHref(path, { status: key === 'all' ? null : key }),
            isCurrent: key === filter,
          }))}
        />
        <div className={cx(styles.columns, selected ? styles.withDetails : styles.withoutDetails)}>
          <div className={styles.list}>
            <InquiryList
              inquiries={result.docs}
              selectedId={selected?.id}
              hrefFor={(id) => buildListHref(path, { status, strona, id })}
            />
            <ListPager path={path} page={page} totalPages={result.totalPages} params={{ status }} />
          </div>
          <div className={styles.details}>
            {selected ? (
              <InquiryDetails
                key={selected.id}
                inquiry={selected}
                closeHref={buildListHref(path, { status, strona })}
                recordHref={`${path}/${selected.id}`}
              />
            ) : (
              <p className="pnl adm-note">Wybierz zapytanie z listy, aby zobaczyć jego treść.</p>
            )}
          </div>
        </div>
      </div>
    </DrawerAwareList>
  )
}
