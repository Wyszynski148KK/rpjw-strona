import { Dock } from '@/components/layout/Dock'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MobileMenuPanel, MobileMenuProvider } from '@/components/layout/MobileMenu'
import { SkipLink } from '@/components/layout/SkipLink'
import { TopBar } from '@/components/layout/TopBar'
import { jost, manrope } from '@/config/fonts'
import { getLayoutData } from '@/lib/payload/queries'
import { cx } from '@/lib/utils/cx'

import styles from './layout.module.css'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '@/styles/globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'Kancelaria Radcy Prawnego Jerzy Wyszyński',
  description: '[DO UZUPEŁNIENIA]',
}

type RootLayoutProps = {
  children: ReactNode
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const { contact, navItems, cta, megaMenu, specializations, footer } = await getLayoutData()

  return (
    <html
      lang="pl"
      className={cx(jost.variable, manrope.variable)}
      data-scroll-behavior="smooth"
    >
      <body>
        <SkipLink />
        <MobileMenuProvider>
          <TopBar />
          <Header
            contact={contact}
            navItems={navItems}
            cta={cta}
            megaMenu={megaMenu}
            specializations={specializations}
          />
          <MobileMenuPanel
            navItems={navItems}
            specializations={specializations}
            allSpecializationsLink={megaMenu.link}
            cta={cta}
            contact={contact}
          />
        </MobileMenuProvider>
        <main id="tresc" className={styles.main} tabIndex={-1}>
          {children}
        </main>
        <Footer contact={contact} cta={cta} specializations={specializations} footer={footer} />
        <Dock phone={contact.phone} cta={cta} />
      </body>
    </html>
  )
}
