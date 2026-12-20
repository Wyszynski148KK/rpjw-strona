import { getPayload } from 'payload'

import config from '@payload-config'

import { developerUser, lockedUser } from './panelDatabase'
import { bookingClients, inquiryNames } from './panelFixtures'

const hour = 60 * 60 * 1000
const day = 24 * hour

const payload = await getPayload({ config })

await payload.create({
  collection: 'users',
  data: { ...developerUser, name: 'Wsparcie techniczne', role: 'developer' },
})
await payload.create({
  collection: 'users',
  data: { ...lockedUser, name: 'Konto do blokady', role: 'admin' },
})

for (const name of Object.values(inquiryNames)) {
  await payload.create({
    collection: 'inquiries',
    data: {
      name,
      email: 'klient@example.com',
      phone: '600100200',
      topic: 'Spadki',
      message: 'Dzień dobry, proszę o kontakt w sprawie spadku.',
      source: 'contactForm',
      status: 'new',
      consentText: 'Zgoda testowa',
      consentAt: new Date().toISOString(),
    },
  })
}

const bookings = [
  { clientName: bookingClients.online, meetingType: 'online', status: 'confirmed', days: 2 },
  { clientName: bookingClients.pending, meetingType: 'client', status: 'pending', days: 4 },
  { clientName: bookingClients.later, meetingType: 'office', status: 'confirmed', days: 12 },
] as const

for (const { clientName, meetingType, status, days } of bookings) {
  const startAt = new Date(Date.now() + days * day)
  await payload.create({
    collection: 'bookings',
    data: {
      calUid: `panel-e2e-${meetingType}`,
      clientName,
      clientEmail: 'klient@example.com',
      meetingType,
      status,
      paymentStatus: meetingType === 'client' ? 'none' : 'paid',
      location: meetingType === 'online' ? 'https://meet.google.com/abc-defg-hij' : 'Katowice',
      startAt: startAt.toISOString(),
      endAt: new Date(startAt.getTime() + hour).toISOString(),
    },
  })
}

process.exit(0)
