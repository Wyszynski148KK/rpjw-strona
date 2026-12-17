import { formatPhone } from '@/lib/utils/contact'

import { toOfficeContact } from './toOfficeContact'

import type { SiteSetting } from '@/types/payload-types'
import type { SiteContext } from '@/types/site'

function toMapLocation(settings: SiteSetting): SiteContext['map'] {
  const latitude = settings.mapCoordinates?.latitude
  const longitude = settings.mapCoordinates?.longitude
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return null
  return { latitude, longitude }
}

export function toSiteContext(settings: SiteSetting): SiteContext {
  const contact = toOfficeContact(settings)
  const address = `${contact.street}, ${contact.postalCode} ${contact.city}`
  const administrator = [
    contact.officeName,
    address,
    contact.nip && `NIP ${contact.nip}`,
    contact.email && `e-mail: ${contact.email}`,
    contact.phone && `tel. ${formatPhone(contact.phone, { withCountryCode: true })}`,
  ]
    .filter(Boolean)
    .join(', ')

  return {
    contact,
    map: toMapLocation(settings),
    mapEmbedUrl: settings.mapEmbedUrl || null,
    googleProfileUrl: settings.googleProfileUrl || null,
    tokens: {
      telefon: contact.phone ? formatPhone(contact.phone) : null,
      email: contact.email,
      adres: address,
      ulica: contact.street,
      administrator,
      'cena-brutto': settings.consultationPriceGross ?? null,
      'cena-netto': settings.consultationPriceNet ?? null,
      nazwa: contact.officeName,
      nip: contact.nip,
      'nr-wpisu': contact.registryNumber,
    },
  }
}
