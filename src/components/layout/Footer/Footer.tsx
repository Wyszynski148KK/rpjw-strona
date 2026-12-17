import Link from 'next/link'

import { SiteLogo } from '@/components/layout/SiteLogo'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './Footer.module.css'
import { FooterBottom } from './FooterBottom'
import { FooterContactColumn } from './FooterContactColumn'
import { FooterLinksColumn } from './FooterLinksColumn'

import type { LayoutData } from '@/types/layout'

export type FooterProps = Pick<LayoutData, 'contact' | 'cta' | 'specializations' | 'footer'> & {
  year?: number
}

export function Footer({ contact, cta, specializations, footer, year }: FooterProps) {
  return (
    <footer className={styles.footer} data-tone="dark">
      <Container>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link className={styles.logoLink} href="/" aria-label="Strona główna">
              <SiteLogo width={241} height={40} sizes="241px" className={styles.logo} />
            </Link>
            {footer.description && (
              <p className={styles.description}>{fixOrphans(footer.description)}</p>
            )}
            {cta && (
              <Button href={cta.href} size="sm" className={styles.cta}>
                {cta.label}
              </Button>
            )}
          </div>
          {specializations.length > 0 && (
            <FooterLinksColumn
              heading="Specjalizacje"
              links={specializations.map(({ name, href }) => ({
                label: name,
                href,
                newTab: false,
              }))}
            />
          )}
          {footer.columns.map((column) => (
            <FooterLinksColumn key={column.heading} heading={column.heading} links={column.links} />
          ))}
          <FooterContactColumn contact={contact} />
        </div>
        <FooterBottom
          contact={contact}
          legalLinks={footer.legalLinks}
          kirpBadge={footer.kirpBadge}
          year={year ?? new Date().getFullYear()}
        />
      </Container>
    </footer>
  )
}
