import { Link } from '@payloadcms/ui'

import { ContentFlags } from '@/components/admin/ContentFlags'
import { publicationStatuses, StatusPill } from '@/components/admin/StatusPill'
import { formatPanelDate } from '@/lib/utils/panelDates'

import type { PostRow } from '../getPosts'

export type PostsTableProps = { rows: PostRow[]; path: string }

export function PostsTable({ rows, path }: PostsTableProps) {
  if (rows.length === 0) {
    return <p className="pnl tbl-empty">Brak wpisów spełniających kryteria.</p>
  }
  return (
    <div className="pnl scroll-x">
      <table className="tbl">
        <thead>
          <tr>
            <th scope="col">Tytuł</th>
            <th scope="col">Kategoria</th>
            <th scope="col">Status</th>
            <th scope="col">Data</th>
            <th scope="col">
              <span className="adm-sr">Akcje</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ post, category, status, date }) => (
            <tr key={post.id}>
              <td data-l="Tytuł">
                <Link href={`${path}/${post.id}`} prefetch={false}>
                  {post.title || 'Bez tytułu'}
                </Link>
                <ContentFlags {...post} />
              </td>
              <td data-l="Kategoria">{category}</td>
              <td data-l="Status">
                <StatusPill status={publicationStatuses[status]} />
              </td>
              <td data-l="Data">{formatPanelDate(date)}</td>
              <td className="td-act">
                <Link
                  href={`${path}/${post.id}`}
                  prefetch={false}
                  className="abtn abtn-s"
                  aria-label={`Edytuj: ${post.title || 'Bez tytułu'}`}
                >
                  Edytuj
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
