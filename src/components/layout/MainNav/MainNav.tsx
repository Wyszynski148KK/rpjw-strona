import styles from './MainNav.module.css'
import { MegaMenu } from './MegaMenu'
import { MegaMenuPanel } from './MegaMenuPanel'
import { NavLink } from './NavLink'

import type { MegaMenuFooter, NavItem, OfficeContact, SpecializationLink } from '@/types/layout'

export type MainNavProps = {
  items: NavItem[]
  specializations: SpecializationLink[]
  megaMenu: MegaMenuFooter
  contact: OfficeContact
}

export function MainNav({ items, specializations, megaMenu, contact }: MainNavProps) {
  return (
    <nav aria-label="Główna nawigacja">
      <ul className={styles.nav}>
        {items.map((item) =>
          item.hasMegaMenu && specializations.length > 0 ? (
            <MegaMenu key={item.href} link={item}>
              <MegaMenuPanel
                specializations={specializations}
                footer={megaMenu}
                contact={contact}
              />
            </MegaMenu>
          ) : (
            <li key={item.href}>
              <NavLink link={item} />
            </li>
          ),
        )}
      </ul>
    </nav>
  )
}
