import type { BookingStore } from './applyWebhook'
import type { Payload } from 'payload'

export function createPayloadBookingStore(payload: Payload): BookingStore {
  return {
    async findByUid(uid) {
      const { docs } = await payload.find({
        collection: 'bookings',
        where: { calUid: { equals: uid } },
        limit: 1,
        depth: 0,
        pagination: false,
      })
      return docs[0] ?? null
    },
    create: (data) => payload.create({ collection: 'bookings', data, depth: 0 }),
    update: (id, data) => payload.update({ collection: 'bookings', id, data, depth: 0 }),
  }
}
