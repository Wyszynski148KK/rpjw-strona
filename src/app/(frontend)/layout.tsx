import { connection } from 'next/server'

import {
  AnalyticsNoscript,
  AnalyticsScripts,
  ConsentModeDefaults,
} from '@/components/consent/AnalyticsScripts'
import { ConsentProvider } from '@/components/consent/ConsentProvider'
import { CookieBanner, CookieBannerOpener } from '@/components/consent/CookieBanner'
import { CookieSettingsModal } from '@/components/consent/CookieSettingsModal'
import { Dock } from '@/components/layout/Dock'
import { DraftBanner } from '@/components/layout/DraftBanner'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { LivePreviewListener } from '@/components/layout/LivePreviewListener'
import { MobileMenuPanel, MobileMenuProvider } from '@/components/layout/MobileMenu'
import { SkipLink } from '@/components/layout/SkipLink'
import { StagingRibbon } from '@/components/layout/StagingRibbon'
import { TopBar } from '@/components/layout/TopBar'
import { SiteJsonLd } from '@/components/seo/SiteJsonLd'
import { jost, manrope } from '@/config/fonts'
import { isStagingSite } from '@/config/siteEnv'
import { isDraftRequest } from '@/lib/payload/isDraftRequest'
import { getLayoutData, getSiteSettings } from '@/lib/payload/queries'
import { getSiteUrl } from '@/lib/seo/paths'
import { resolveRobotsMeta } from '@/lib/seo/robots'
import { homePageTitle } from '@/lib/seo/titles'
import { cx } from '@/lib/utils/cx'

import styles from './layout.module.css'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '@/styles/globals.css'

export async function generateMetadata(): Promise<Metadata> {
  await connection()
  const settings = await getSiteSettings()
  return {
    metadataBase: new URL(getSiteUrl()),
    title: homePageTitle,
    description: settings.defaultSeo?.description || undefined,
    robots: resolveRobotsMeta(false),
  }
}

type RootLayoutProps = {
  children: ReactNode
}

export default async function RootLayout({ children }: RootLayoutProps) {
  await connection()
  const [layout, settings, isDraft] = await Promise.all([
    getLayoutData(),
    getSiteSettings(),
    isDraftRequest(),
  ])
  const { contact, navItems, cta, megaMenu, specializations, footer, analytics } = layout

  return (
    <html lang="pl" className={cx(jost.variable, manrope.variable)} data-scroll-behavior="smooth">
      <head>
        <CookieBannerOpener />
      </head>
      <body>
        {analytics && <AnalyticsNoscript source={analytics} />}
        <ConsentProvider>
          <SkipLink />
          <CookieBanner />
          {isDraft && <DraftBanner />}
          {isDraft && <LivePreviewListener serverURL={getSiteUrl()} />}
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
          {analytics && <ConsentModeDefaults />}
          <Footer contact={contact} cta={cta} specializations={specializations} footer={footer} />
          <CookieSettingsModal />
          {analytics && <AnalyticsScripts source={analytics} />}
        </ConsentProvider>
        <Dock phone={contact.phone} cta={cta} />
        {isStagingSite() && <StagingRibbon />}
        <SiteJsonLd
          settings={settings}
          specializationNames={specializations.map(({ name }) => name)}
        />
      </body>
    </html>
  )
}
