import { calcomApiUrl, calcomApiVersion } from '@/config/calcom'

export type ConfirmBookingResult = { ok: true } | { ok: false; status: number | null }

type ConfirmBookingOptions = {
  apiKey?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

export async function confirmCalcomBooking(
  uid: string,
  {
    apiKey = process.env.CALCOM_API_KEY,
    fetchImpl = fetch,
    timeoutMs = 10_000,
  }: ConfirmBookingOptions = {},
): Promise<ConfirmBookingResult> {
  if (!apiKey) return { ok: false, status: null }
  try {
    const response = await fetchImpl(
      `${calcomApiUrl}/bookings/${encodeURIComponent(uid)}/confirm`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'cal-api-version': calcomApiVersion,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(timeoutMs),
        cache: 'no-store',
      },
    )
    return response.ok ? { ok: true } : { ok: false, status: response.status }
  } catch {
    return { ok: false, status: null }
  }
}
