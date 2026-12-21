'use client'

import { Link } from '@payloadcms/ui'
import Image from 'next/image'
import { useEffect, useState } from 'react'

import { AdminIcon } from '@/components/admin/AdminIcon'
import { useAdminSection } from '@/hooks/useAdminSection'
import { cx } from '@/lib/utils/cx'

import { BackButton } from '../BackButton'
import { getSectionLabel } from '../navGroups'
import { NavGroupList } from './NavGroupList'
import { NavTabs } from './NavTabs'

import type { NavGroup } from '../navGroups'

export type AdminNavPanelProps = { groups: NavGroup[] }

export function AdminNavPanel({ groups }: AdminNavPanelProps) {
  const { adminRoute, section } = useAdminSection()
  const [openSection, setOpenSection] = useState<string | null>(null)
  const isOpen = openSection === section
  const isDashboard = section === ''
  const close = () => setOpenSection(null)
  const toggle = () => setOpenSection(isOpen ? null : section)

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenSection(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  return (
    <>
      <aside className="adm-side" aria-label="Nawigacja panelu">
        <div className="adm-bar">
          <BackButton className="adm-bk" />
          <Link
            href={adminRoute}
            prefetch={false}
            className={cx('adm-brand', !isDashboard && 'adm-brand--sub')}
          >
            <Image
              src="/brand/sygnet-kancelaria-radcy-prawnego.png"
              alt="Pulpit:"
              width={40}
              height={34}
              unoptimized
            />
            <span>
              <strong>rpjw.pl</strong> <small>Panel CMS</small>
            </span>
          </Link>
          {isDashboard ? null : (
            <span className="adm-bar-t">{getSectionLabel(groups, section)}</span>
          )}
          <button
            type="button"
            className="adm-mtg"
            aria-expanded={isOpen}
            aria-controls="adm-nav"
            onClick={toggle}
          >
            <AdminIcon name={isOpen ? 'close' : 'menu'} />
            Menu
          </button>
        </div>
        <nav
          id="adm-nav"
          className={cx('adm-nav', isOpen && 'adm-nav--open')}
          aria-label="Sekcje panelu"
        >
          {groups.map((group) => (
            <NavGroupList
              key={group.label ?? 'start'}
              group={group}
              adminRoute={adminRoute}
              section={section}
              onNavigate={close}
            />
          ))}
          <Link href={`${adminRoute}/logout`} prefetch={false} className="adm-a adm-out">
            <AdminIcon name="logout" />
            Wyloguj
          </Link>
        </nav>
      </aside>
      {isOpen ? (
        <button type="button" className="adm-scrim" aria-label="Zamknij menu" onClick={close} />
      ) : null}
      <NavTabs
        groups={groups}
        adminRoute={adminRoute}
        section={section}
        isMenuOpen={isOpen}
        onMore={toggle}
      />
    </>
  )
}
