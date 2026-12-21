import { Link } from '@payloadcms/ui'
import { useId } from 'react'

import { AdminIcon } from '@/components/admin/AdminIcon'
import { formatCount } from '@/lib/utils/plural'

import { isCurrentItem } from '../navGroups'

import type { NavGroup, NavItem } from '../navGroups'

export type NavGroupListProps = {
  group: NavGroup
  adminRoute: string
  section: string
  onNavigate: () => void
}

function NavBadge({ count }: { count: number }) {
  return (
    <span className="pill p-new">
      <span aria-hidden="true">{count}</span>
      <span className="adm-sr">{formatCount(count, ['nowe', 'nowe', 'nowych'])}</span>
    </span>
  )
}

export function NavGroupList({ group, adminRoute, section, onNavigate }: NavGroupListProps) {
  const headingId = useId()
  const renderItem = (item: NavItem) => (
    <li key={item.label}>
      <Link
        href={`${adminRoute}${item.path}`}
        prefetch={false}
        className="adm-a"
        aria-current={isCurrentItem(item, section) ? 'page' : undefined}
        onClick={onNavigate}
      >
        <AdminIcon name={item.icon} />
        {item.label}
        {item.badge ? <NavBadge count={item.badge} /> : null}
      </Link>
    </li>
  )

  return (
    <>
      {group.label ? (
        <span id={headingId} className="adm-sec">
          {group.label}
        </span>
      ) : null}
      <ul aria-labelledby={group.label ? headingId : undefined}>{group.items.map(renderItem)}</ul>
    </>
  )
}
