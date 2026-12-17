export type ConfirmationResult =
  { ok: true; status: string } | { ok: false; message: string; calcomUrl: string | null }

const fallbackMessage =
  'Nie udało się zatwierdzić rezerwacji. Zatwierdź ją bezpośrednio w Cal.com – status w panelu zmieni się automatycznie.'

type ConfirmResponse = {
  error?: string
  calcomUrl?: string
  doc?: { status?: string }
}

export async function requestBookingConfirmation(
  apiUrl: string,
  id: number | string,
): Promise<ConfirmationResult> {
  try {
    const response = await fetch(`${apiUrl}/bookings/${id}/confirm`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
    const body = (await response.json().catch(() => ({}))) as ConfirmResponse
    if (response.ok) return { ok: true, status: body.doc?.status ?? 'confirmed' }
    return { ok: false, message: body.error ?? fallbackMessage, calcomUrl: body.calcomUrl ?? null }
  } catch {
    return { ok: false, message: fallbackMessage, calcomUrl: null }
  }
}
