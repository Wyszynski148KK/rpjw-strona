import { ContactForm } from '@/components/forms/ContactForm'
import { MapFacade } from '@/components/sections/contact/MapFacade'
import { Section } from '@/components/ui/Section'

import { ContactCards } from './ContactCards'
import styles from './ContactPageSection.module.css'

import type { SiteContext } from '@/types/site'

export type ContactPageSectionProps = {
  site: SiteContext
  topics: string[]
  turnstileSiteKey: string | null
}

export function ContactPageSection({ site, topics, turnstileSiteKey }: ContactPageSectionProps) {
  const { contact, map, mapEmbedUrl } = site
  const address = `${contact.street}, ${contact.postalCode} ${contact.city}`

  return (
    <Section aria-label="Dane kontaktowe i formularz">
      <div className={styles.grid}>
        <div className={styles.details}>
          <ContactCards contact={contact} />
          <address className={styles.address}>
            <strong className={styles.officeName}>{contact.officeName}</strong>
            <span>
              {contact.street}
              <br />
              {contact.postalCode} {contact.city}
            </span>
            {contact.secretariatHours && <span>{contact.secretariatHours}</span>}
            {contact.meetingHours && <span>{contact.meetingHours}</span>}
          </address>
          <MapFacade embedUrl={mapEmbedUrl} location={map} address={address} tone="light" />
        </div>
        <div className={styles.formCard}>
          <ContactForm variant="full" topics={topics} turnstileSiteKey={turnstileSiteKey} />
        </div>
      </div>
    </Section>
  )
}
