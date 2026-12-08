import { formatPhone, toTelHref } from '@/lib/utils/contact'
import { replaceSettingsTokens } from '@/lib/utils/settingsTokens'

import styles from './MegaMenu.module.css'

import type { OfficeContact } from '@/types/layout'

export type MegaMenuFooterTextProps = {
  text: string
  contact: OfficeContact
}

const phoneToken = '{telefon}'

export function MegaMenuFooterText({ text, contact }: MegaMenuFooterTextProps) {
  const tokens = {
    email: contact.email,
    ulica: contact.street,
    adres: `${contact.street}, ${contact.postalCode} ${contact.city}`,
  }
  const [before, ...rest] = text.split(phoneToken)
  const hasPhone = rest.length > 0 && Boolean(contact.phone)

  return (
    <span className={styles.note}>
      {replaceSettingsTokens(before, tokens)}
      {hasPhone && (
        <>
          <a className={styles.phone} href={toTelHref(contact.phone)}>
            {formatPhone(contact.phone)}
          </a>
          {replaceSettingsTokens(rest.join(phoneToken), tokens)}
        </>
      )}
    </span>
  )
}
