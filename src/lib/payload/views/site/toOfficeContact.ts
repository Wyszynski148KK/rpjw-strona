import type { OfficeContact } from '@/types/layout'
import type { SiteSetting } from '@/types/payload-types'

export function toOfficeContact(settings: SiteSetting): OfficeContact {
  return {
    officeName: settings.officeName ?? '',
    phone: settings.phone ?? '',
    email: settings.email ?? '',
    street: settings.address?.street ?? '',
    postalCode: settings.address?.postalCode ?? '',
    city: settings.address?.city ?? '',
    secretariatHours: settings.secretariatHours || null,
    meetingHours: settings.meetingHours || null,
    replyTime: settings.replyTime || null,
    nip: settings.nip || null,
    registryNumber: settings.registryNumber || null,
  }
}
