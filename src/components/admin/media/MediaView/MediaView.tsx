import { DrawerAwareList, pickDefaultListProps } from '@/components/admin/lists/DrawerAwareList'
import { ListPager } from '@/components/admin/lists/ListPager'
import { buildListHref, readParam, readPositiveInteger } from '@/components/admin/lists/listParams'
import { ListSearch } from '@/components/admin/lists/ListSearch'

import { MediaDetails } from '../MediaDetails'
import { MediaGrid } from '../MediaGrid'
import { toMediaItem } from '../mediaItem'
import { MediaUpload } from '../MediaUpload'
import styles from './MediaView.module.css'

import type { AdminListProps } from '@/components/admin/lists/types'

const pageSize = 40

export async function MediaView(props: AdminListProps) {
  const { payload, searchParams } = props
  const query = readParam(searchParams, 'q')
  const page = readPositiveInteger(searchParams, 'strona') ?? 1
  const selectedId = readPositiveInteger(searchParams, 'id')
  const path = `${payload.config.routes.admin}/collections/media`
  const strona = page > 1 ? page : null

  const [{ docs, totalPages }, selected] = await Promise.all([
    payload.find({
      collection: 'media',
      where: query ? { or: [{ filename: { contains: query } }, { alt: { contains: query } }] } : {},
      sort: '-createdAt',
      limit: pageSize,
      page,
      depth: 0,
    }),
    selectedId
      ? payload.findByID({ collection: 'media', id: selectedId, depth: 0, disableErrors: true })
      : null,
  ])

  return (
    <DrawerAwareList defaultList={pickDefaultListProps(props)}>
      <div className="adm-main">
        <div className="adm-head">
          <h1>Media</h1>
        </div>
        <MediaUpload />
        <ListSearch path={path} label="Szukaj pliku" placeholder="Szukaj pliku…" query={query} />
        <div className={styles.columns}>
          <div className={styles.files}>
            {docs.length === 0 ? <p className="pnl tbl-empty">Brak plików.</p> : null}
            <MediaGrid
              items={docs.map(toMediaItem)}
              selectedId={selected?.id}
              hrefFor={(id) => buildListHref(path, { q: query, strona, id })}
            />
            <ListPager path={path} page={page} totalPages={totalPages} params={{ q: query }} />
          </div>
          {selected ? (
            <div className={styles.details}>
              <MediaDetails
                key={selected.id}
                item={toMediaItem(selected)}
                editHref={`${path}/${selected.id}`}
                listHref={buildListHref(path, { q: query, strona })}
              />
            </div>
          ) : null}
        </div>
      </div>
    </DrawerAwareList>
  )
}
