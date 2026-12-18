import { Container } from '@/components/ui/Container'
import { IconCircle } from '@/components/ui/IconCircle'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { formatPhone, toTelHref } from '@/lib/utils/contact'

import styles from './SystemPage.module.css'

import type { IconCircleProps } from '@/components/ui/IconCircle'
import type { ReactNode } from 'react'

export type SystemPageProps = {
  code?: string
  icon?: Pick<IconCircleProps, 'name' | 'status'>
  title: string
  lead: string
  actions: ReactNode
  search?: ReactNode
  phone?: string | null
}

export function SystemPage({ code, icon, title, lead, actions, search, phone }: SystemPageProps) {
  return (
    <>
      <header className={styles.header} data-tone="dark">
        <Container className={styles.inner}>
          {code && (
            <span className={styles.code} aria-hidden="true">
              {code}
            </span>
          )}
          {icon && <IconCircle name={icon.name} status={icon.status} size="xl" />}
          <h1 className="h1">{fixOrphans(title)}</h1>
          <p className={`lead ${styles.lead}`}>{fixOrphans(lead)}</p>
        </Container>
      </header>
      <section className={styles.links} aria-label="Przydatne strony">
        <Container className={styles.inner}>
          {search && <div className={styles.search}>{search}</div>}
          <div className={styles.actions}>{actions}</div>
          {phone && (
            <p className={styles.phone}>
              Potrzebujesz pomocy od razu? Zadzwoń:{' '}
              <a className={styles.phoneLink} href={toTelHref(phone)}>
                {formatPhone(phone, { withCountryCode: true })}
              </a>
            </p>
          )}
        </Container>
      </section>
    </>
  )
}
