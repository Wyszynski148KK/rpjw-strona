'use client'

import { usePathname } from 'next/navigation'

import { useConsent } from '@/components/consent/ConsentProvider'
import { Button } from '@/components/ui/Button'
import { IconCircle } from '@/components/ui/IconCircle'
import { Modal } from '@/components/ui/Modal'
import { TextLink } from '@/components/ui/TextLink'
import { consentTexts } from '@/config/consent'
import { cookiePolicyPath } from '@/lib/seo/paths'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import styles from './CookieBanner.module.css'
import { cookieBannerId, readableBeforeDecision } from './openingRules'

const keepOpen = () => undefined

export function CookieBanner() {
  const pathname = usePathname()
  const { status, isSettingsOpen, acceptAll, rejectAll, openSettings } = useConsent()
  const { title, text, policyLink, accept, reject, settings } = consentTexts.banner
  const isOpen =
    status === 'undecided' && !isSettingsOpen && !readableBeforeDecision.includes(pathname)

  return (
    <Modal
      open={isOpen}
      onClose={keepOpen}
      title={title}
      icon={<IconCircle name="cookie" />}
      showCloseButton={false}
      closeOnBackdrop={false}
      initialFocus="dialog"
      prerenderedId={cookieBannerId}
    >
      <p className={styles.text}>
        {fixOrphans(text)}{' '}
        <TextLink href={cookiePolicyPath} variant="inline">
          {policyLink}
        </TextLink>
        .
      </p>
      <div className={styles.actions}>
        <Button variant="line" onClick={acceptAll}>
          {accept}
        </Button>
        <Button variant="line" onClick={rejectAll}>
          {reject}
        </Button>
        <Button variant="line" onClick={openSettings}>
          {settings}
        </Button>
      </div>
    </Modal>
  )
}
