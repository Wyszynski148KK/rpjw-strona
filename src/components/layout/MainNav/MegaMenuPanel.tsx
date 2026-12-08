import Link from 'next/link'

import { IconCircle } from '@/components/ui/IconCircle'

import styles from './MegaMenu.module.css'
import { MegaMenuFooterText } from './MegaMenuFooterText'

import type { MegaMenuFooter, OfficeContact, SpecializationLink } from '@/types/layout'

export type MegaMenuPanelProps = {
  specializations: SpecializationLink[]
  footer: MegaMenuFooter
  contact: OfficeContact
}

export function MegaMenuPanel({ specializations, footer, contact }: MegaMenuPanelProps) {
  return (
    <>
      <ul className={styles.grid}>
        {specializations.map((specialization) => (
          <li key={specialization.href}>
            <Link className={styles.link} href={specialization.href} data-mega-item="">
              <IconCircle name={specialization.icon} size="sm" className={styles.icon} />
              {specialization.name}
            </Link>
          </li>
        ))}
      </ul>
      {(footer.text || footer.link) && (
        <div className={styles.footer}>
          {footer.text ? <MegaMenuFooterText text={footer.text} contact={contact} /> : <span />}
          {footer.link && (
            <Link className={styles.all} href={footer.link.href}>
              {footer.link.label}
            </Link>
          )}
        </div>
      )}
    </>
  )
}
