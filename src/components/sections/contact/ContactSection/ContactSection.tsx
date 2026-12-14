import { ContactForm } from '@/components/forms/ContactForm'
import { MapFacade } from '@/components/sections/contact/MapFacade'
import { Icon } from '@/components/ui/Icon'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { getTurnstileSiteKey } from '@/lib/security/turnstile'
import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'

import styles from './ContactSection.module.css'

import type { SiteContext } from '@/types/site'

export type ContactSectionProps = {
  site: SiteContext
}

export function ContactSection({ site }: ContactSectionProps) {
  const { contact, map, mapEmbedUrl } = site
  const address = `${contact.street}, ${contact.postalCode} ${contact.city}`

  return (
    <Section tone="ink" id="kontakt" aria-labelledby="kontakt-naglowek">
      <div className={styles.grid}>
        <Reveal>
          <span className="eyebrow">Kontakt</span>
          <h2 className={`h2 ${styles.title}`} id="kontakt-naglowek">
            Porozmawiajmy o Twojej sprawie
          </h2>
          <address className={styles.details}>
            <p className={styles.row}>
              <Icon name="map-pin" className={styles.icon} />
              <span>
                {contact.officeName}
                <br />
                {address}
              </span>
            </p>
            {contact.phone && (
              <p className={styles.row}>
                <Icon name="phone" className={styles.icon} />
                <span>
                  <a className={styles.link} href={toTelHref(contact.phone)}>
                    {formatPhone(contact.phone, { withCountryCode: true })}
                  </a>
                  {contact.secretariatHours && (
                    <>
                      <br />
                      {contact.secretariatHours}
                    </>
                  )}
                </span>
              </p>
            )}
            {contact.email && (
              <p className={styles.row}>
                <Icon name="mail" className={styles.icon} />
                <a className={styles.link} href={toMailtoHref(contact.email)}>
                  {contact.email}
                </a>
              </p>
            )}
            {contact.meetingHours && (
              <p className={styles.row}>
                <Icon name="clock" className={styles.icon} />
                <span>{contact.meetingHours}</span>
              </p>
            )}
          </address>
          <MapFacade embedUrl={mapEmbedUrl} location={map} address={address} />
        </Reveal>
        <div className={styles.card} data-tone="light">
          <ContactForm variant="short" turnstileSiteKey={getTurnstileSiteKey()} />
        </div>
      </div>
    </Section>
  )
}
