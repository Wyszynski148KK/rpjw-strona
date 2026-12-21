import { Link } from '@payloadcms/ui'

import { AdminIcon } from '@/components/admin/AdminIcon'

import { isCurrentItem } from '../navGroups'

import type { NavGroup } from '../navGroups'

const tabs = [
  { path: '', label: 'Pulpit' },
  { path: '/collections/inquiries', label: 'Zapytania' },
  { path: '/collections/bookings', label: 'Rezerwacje' },
  { path: '/collections/posts', label: 'Blog' },
]

export type NavTabsProps = {
  groups: NavGroup[]
  adminRoute: string
  section: string
  isMenuOpen: boolean
  onMore: () => void
}

export function NavTabs({ groups, adminRoute, section, isMenuOpen, onMore }: NavTabsProps) {
  const items = groups.flatMap((group) => group.items)
  return (
    <nav className="adm-tabs" aria-label="Skróty panelu">
      {tabs.map(({ path, label }) => {
        const item = items.find((candidate) => candidate.path === path)
        if (!item) return null
        return (
          <Link
            key={label}
            href={`${adminRoute}${path}`}
            prefetch={false}
            aria-current={isCurrentItem(item, section) ? 'page' : undefined}
          >
            <span className="adm-tab-i">
              <AdminIcon name={item.icon} />
              {item.badge ? <span className="adm-tab-b">{item.badge}</span> : null}
            </span>
            {label}
          </Link>
        )
      })}
      <button type="button" aria-expanded={isMenuOpen} aria-controls="adm-nav" onClick={onMore}>
        <span className="adm-tab-i">
          <AdminIcon name="more" />
        </span>
        Więcej
      </button>
    </nav>
  )
}
