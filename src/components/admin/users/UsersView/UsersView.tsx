import { Link } from '@payloadcms/ui'

import { DrawerAwareList, pickDefaultListProps } from '@/components/admin/lists/DrawerAwareList'
import { userRoleStatuses, StatusPill } from '@/components/admin/StatusPill'
import { formatPanelDate } from '@/lib/utils/panelDates'

import { InviteUserForm } from '../InviteUserForm'

import type { AdminListProps } from '@/components/admin/lists/types'

export async function UsersView(props: AdminListProps) {
  const { payload } = props
  const path = `${payload.config.routes.admin}/collections/users`
  const { docs } = await payload.find({
    collection: 'users',
    sort: 'createdAt',
    pagination: false,
    depth: 0,
  })

  return (
    <DrawerAwareList defaultList={pickDefaultListProps(props)}>
      <div className="adm-main">
        <div className="adm-head">
          <h1>Użytkownicy</h1>
          <InviteUserForm />
        </div>
        <div className="pnl scroll-x">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">Imię i nazwisko</th>
                <th scope="col">E-mail</th>
                <th scope="col">Rola</th>
                <th scope="col">Ostatnie logowanie</th>
              </tr>
            </thead>
            <tbody>
              {docs.map(({ id, name, email, role, lastLoginAt }) => (
                <tr key={id}>
                  <td data-l="Imię i nazwisko">
                    <Link href={`${path}/${id}`} prefetch={false}>
                      {name}
                    </Link>
                  </td>
                  <td data-l="E-mail">{email}</td>
                  <td data-l="Rola">
                    <StatusPill status={userRoleStatuses[role]} />
                  </td>
                  <td data-l="Ostatnie logowanie">{formatPanelDate(lastLoginAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DrawerAwareList>
  )
}
