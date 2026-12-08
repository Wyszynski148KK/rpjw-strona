import { MainNav } from '@/components/layout/MainNav'
import { MobileMenuToggle } from '@/components/layout/MobileMenu'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

import styles from './Header.module.css'
import { HeaderContact } from './HeaderContact'
import { HeaderPin } from './HeaderPin'

import type { LayoutData } from '@/types/layout'

export type HeaderProps = Pick<
  LayoutData,
  'contact' | 'navItems' | 'cta' | 'megaMenu' | 'specializations'
>

export function Header({ contact, navItems, cta, megaMenu, specializations }: HeaderProps) {
  return (
    <HeaderPin className={styles.header} sentinelClassName={styles.sentinel}>
      <Container className={styles.inner}>
        <div className={styles.start}>
          <MobileMenuToggle />
          {cta && (
            <Button href={cta.href} className={styles.book}>
              {cta.label}
            </Button>
          )}
        </div>
        <MainNav
          items={navItems}
          specializations={specializations}
          megaMenu={megaMenu}
          contact={contact}
        />
        <HeaderContact contact={contact} />
      </Container>
    </HeaderPin>
  )
}
