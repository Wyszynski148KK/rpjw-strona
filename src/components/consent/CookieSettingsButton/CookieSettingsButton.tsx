'use client'

import { useConsent } from '@/components/consent/ConsentProvider'
import { consentTexts } from '@/config/consent'
import { cx } from '@/lib/utils/cx'

import styles from './CookieSettingsButton.module.css'

export type CookieSettingsButtonProps = {
  className?: string
}

export function CookieSettingsButton({ className }: CookieSettingsButtonProps) {
  const { openSettings } = useConsent()
  return (
    <button
      type="button"
      className={cx(styles.button, className)}
      aria-haspopup="dialog"
      onClick={openSettings}
    >
      {consentTexts.settingsLabel}
    </button>
  )
}
