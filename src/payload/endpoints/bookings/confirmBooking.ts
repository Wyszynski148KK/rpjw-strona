import { calcomUnconfirmedBookingsUrl } from '@/config/calcom'
import { confirmCalcomBooking } from '@/lib/calcom/confirmBooking'
import { hasFullAccess } from '@/payload/access'

import type { User } from '@/types/payload-types'
import type { Endpoint, PayloadRequest } from 'payload'

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export const confirmFailedMessage =
  'Nie udało się zatwierdzić rezerwacji przez Cal.com. Zatwierdź ją bezpośrednio w Cal.com – status w panelu zmieni się automatycznie.'

function reply(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: noStoreHeaders })
}

function readBookingId(req: PayloadRequest): number | null {
  const id = Number(req.routeParams?.id)
  return Number.isInteger(id) && id > 0 ? id : null
}

export async function handleConfirmBooking(req: PayloadRequest): Promise<Response> {
  if (!req.user) return reply({ error: 'Zaloguj się do panelu, aby zatwierdzić rezerwację.' }, 401)
  if (req.user.collection !== 'users' || !hasFullAccess(req.user as User)) {
    return reply({ error: 'Brak uprawnień do zatwierdzania rezerwacji.' }, 403)
  }

  const id = readBookingId(req)
  const booking = id
    ? await req.payload
        .findByID({ collection: 'bookings', id, depth: 0, disableErrors: true })
        .catch(() => null)
    : null
  if (!booking) return reply({ error: 'Nie znaleziono rezerwacji.' }, 404)
  if (booking.status !== 'pending') {
    return reply({ error: 'Ta rezerwacja nie czeka na zatwierdzenie.', doc: booking }, 409)
  }

  const result = await confirmCalcomBooking(booking.calUid)
  if (!result.ok) {
    req.payload.logger.warn(
      { uid: booking.calUid, status: result.status },
      'Cal.com odrzucił zatwierdzenie rezerwacji',
    )
    return reply({ error: confirmFailedMessage, calcomUrl: calcomUnconfirmedBookingsUrl }, 502)
  }

  const doc = await req.payload.update({
    collection: 'bookings',
    id: booking.id,
    data: { status: 'confirmed' },
    depth: 0,
  })
  return reply({ status: 'confirmed', doc })
}

export const confirmBookingEndpoint: Endpoint = {
  path: '/:id/confirm',
  method: 'post',
  handler: handleConfirmBooking,
}
