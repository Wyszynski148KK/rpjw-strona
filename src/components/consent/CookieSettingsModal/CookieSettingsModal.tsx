'use client'

import { useState } from 'react'

import { useConsent } from '@/components/consent/ConsentProvider'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Toggle } from '@/components/ui/Toggle'
import { consentTexts } from '@/config/consent'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { optionalConsentCategories } from '@/types/consent'

import styles from './CookieSettingsModal.module.css'

const texts = consentTexts.settings

const keepChecked = () => undefined

function CookieSettingsDialog() {
  const { consent, closeSettings, acceptAll, rejectAll, save } = useConsent()
  const [draft, setDraft] = useState(consent)

  return (
    <Modal
      open
      onClose={closeSettings}
      title={consentTexts.settingsLabel}
      footer={
        <>
          <Button size="sm" variant="line" onClick={rejectAll}>
            {texts.rejectAll}
          </Button>
          <Button size="sm" variant="line" onClick={() => save(draft)}>
            {texts.save}
          </Button>
          <Button size="sm" variant="line" onClick={acceptAll}>
            {texts.acceptAll}
          </Button>
        </>
      }
    >
      <p className={styles.lead}>{fixOrphans(texts.lead)}</p>
      <Toggle
        checked
        disabled
        showLabel
        className={styles.row}
        label={texts.necessary.label}
        description={fixOrphans(texts.necessary.description)}
        onChange={keepChecked}
      />
      {optionalConsentCategories.map((category) => (
        <Toggle
          key={category}
          showLabel
          className={styles.row}
          checked={draft[category]}
          label={texts[category].label}
          description={fixOrphans(texts[category].description)}
          onChange={(checked) => setDraft((current) => ({ ...current, [category]: checked }))}
        />
      ))}
      <p className={styles.note}>{fixOrphans(texts.note)}</p>
    </Modal>
  )
}

export function CookieSettingsModal() {
  const { isSettingsOpen } = useConsent()
  return isSettingsOpen ? <CookieSettingsDialog /> : null
}
