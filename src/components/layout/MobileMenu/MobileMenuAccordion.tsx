'use client'

import Link from 'next/link'
import { useId, useState } from 'react'

import { Icon } from '@/components/ui/Icon'
import { cx } from '@/lib/utils/cx'

import styles from './MobileMenuAccordion.module.css'
import panelStyles from './MobileMenuPanel.module.css'

import type { LayoutLink, SpecializationLink } from '@/types/layout'

export type MobileMenuAccordionProps = {
  label: string
  specializations: SpecializationLink[]
  allLink: LayoutLink | null
  isCurrent?: boolean
}

export function MobileMenuAccordion({
  label,
  specializations,
  allLink,
  isCurrent = false,
}: MobileMenuAccordionProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const contentId = useId()

  return (
    <>
      <button
        type="button"
        className={cx(panelStyles.link, isCurrent && styles.current)}
        aria-expanded={isExpanded}
        aria-controls={contentId}
        onClick={() => setIsExpanded((value) => !value)}
      >
        {label}
        <Icon name="chevron-down" />
      </button>
      <div
        id={contentId}
        className={cx(styles.sub, isExpanded && styles.expanded)}
        inert={!isExpanded}
      >
        <div className={styles.clip}>
          <ul className={styles.list}>
            {specializations.map((specialization) => (
              <li key={specialization.href}>
                <Link className={styles.link} href={specialization.href}>
                  <Icon name={specialization.icon} size={18} />
                  {specialization.name}
                </Link>
              </li>
            ))}
            {allLink && (
              <li>
                <Link className={cx(styles.link, styles.all)} href={allLink.href}>
                  {allLink.label}
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </>
  )
}
