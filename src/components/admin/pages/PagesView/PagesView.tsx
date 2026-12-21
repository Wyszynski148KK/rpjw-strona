import { Link } from '@payloadcms/ui'

import { ContentFlags } from '@/components/admin/ContentFlags'
import { DrawerAwareList, pickDefaultListProps } from '@/components/admin/lists/DrawerAwareList'
import { pageStatuses, StatusPill } from '@/components/admin/StatusPill'
import { getIdsWithUnpublishedChanges } from '@/lib/payload/publicationState'
import { getDocumentPath, homePageSlug } from '@/lib/seo/paths'
import { formatPanelDate } from '@/lib/utils/panelDates'

import type { AdminListProps } from '@/components/admin/lists/types'
import type { Page } from '@/types/payload-types'

const sortPages = (pages: Page[]): Page[] =>
  [...pages].sort((a, b) => Number(b.slug === homePageSlug) - Number(a.slug === homePageSlug))

export async function PagesView(props: AdminListProps) {
  const { payload } = props
  const path = `${payload.config.routes.admin}/collections/pages`
  const { docs } = await payload.find({
    collection: 'pages',
    sort: 'title',
    pagination: false,
    depth: 0,
  })
  const changed = await getIdsWithUnpublishedChanges(
    payload,
    'pages',
    docs.map(({ id }) => id),
  )
  const getStatus = ({ id, _status }: Page) => {
    if (_status !== 'published') return pageStatuses.draft
    return changed.has(id) ? pageStatuses.changed : pageStatuses.published
  }

  return (
    <DrawerAwareList defaultList={pickDefaultListProps(props)}>
      <div className="adm-main">
        <div className="adm-head">
          <h1>Strony</h1>
          <Link href={`${path}/create`} prefetch={false} className="abtn">
            + Nowa strona
          </Link>
        </div>
        <div className="pnl scroll-x">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">Tytuł</th>
                <th scope="col">Adres</th>
                <th scope="col">Status</th>
                <th scope="col">Ostatnia zmiana</th>
                <th scope="col">
                  <span className="adm-sr">Akcje</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortPages(docs).map((page) => (
                <tr key={page.id}>
                  <td data-l="Tytuł">
                    <Link href={`${path}/${page.id}`} prefetch={false}>
                      {page.title}
                    </Link>
                    <ContentFlags {...page} />
                  </td>
                  <td data-l="Adres">{getDocumentPath('pages', page.slug)}</td>
                  <td data-l="Status">
                    <StatusPill status={getStatus(page)} />
                  </td>
                  <td data-l="Ostatnia zmiana">{formatPanelDate(page.updatedAt)}</td>
                  <td className="td-act">
                    <Link
                      href={`${path}/${page.id}`}
                      prefetch={false}
                      className="abtn abtn-s"
                      aria-label={`Edytuj: ${page.title}`}
                    >
                      Edytuj
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DrawerAwareList>
  )
}
