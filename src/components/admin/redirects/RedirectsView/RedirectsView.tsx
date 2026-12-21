import { ConfirmDeleteButton } from '@/components/admin/ConfirmDeleteButton'
import { DrawerAwareList, pickDefaultListProps } from '@/components/admin/lists/DrawerAwareList'
import { ListPager } from '@/components/admin/lists/ListPager'
import { readParam, readPositiveInteger } from '@/components/admin/lists/listParams'
import { ListSearch } from '@/components/admin/lists/ListSearch'

import { RedirectForm } from '../RedirectForm'
import { getRedirectTarget } from './getRedirectTarget'

import type { AdminListProps } from '@/components/admin/lists/types'

const pageSize = 50

export async function RedirectsView(props: AdminListProps) {
  const { payload, searchParams } = props
  const query = readParam(searchParams, 'q')
  const page = readPositiveInteger(searchParams, 'strona') ?? 1
  const path = `${payload.config.routes.admin}/collections/redirects`
  const { docs, totalPages } = await payload.find({
    collection: 'redirects',
    where: query ? { from: { contains: query } } : {},
    sort: '-createdAt',
    limit: pageSize,
    page,
    depth: 1,
  })

  return (
    <DrawerAwareList defaultList={pickDefaultListProps(props)}>
      <div className="adm-main">
        <div className="adm-head">
          <h1>Przekierowania 301</h1>
        </div>
        <RedirectForm />
        <ListSearch
          path={path}
          label="Szukaj starego adresu"
          placeholder="Szukaj starego adresu…"
          query={query}
        />
        {docs.length === 0 ? (
          <p className="pnl tbl-empty">Brak przekierowań.</p>
        ) : (
          <div className="pnl scroll-x">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Stary adres</th>
                  <th scope="col">→ Nowy adres</th>
                  <th scope="col">Typ</th>
                  <th scope="col">
                    <span className="adm-sr">Akcje</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {docs.map((redirect) => (
                  <tr key={redirect.id}>
                    <td data-l="Stary adres">
                      <code className="adm-code">{redirect.from}</code>
                    </td>
                    <td data-l="→ Nowy adres">
                      <code className="adm-code">{getRedirectTarget(redirect)}</code>
                    </td>
                    <td data-l="Typ">
                      <span className="pill p-off">301</span>
                    </td>
                    <td className="td-act">
                      <ConfirmDeleteButton
                        apiPath={`/redirects/${redirect.id}`}
                        itemName={redirect.from}
                        question="Usunąć przekierowanie?"
                        successMessage="Przekierowanie usunięte."
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <ListPager path={path} page={page} totalPages={totalPages} params={{ q: query }} />
      </div>
    </DrawerAwareList>
  )
}
