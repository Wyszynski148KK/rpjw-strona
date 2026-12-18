import { connection } from 'next/server'

import { getSiteSettings } from '@/lib/payload/queries'

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export async function GET(): Promise<Response> {
  await connection()
  try {
    const { phone } = await getSiteSettings()
    return Response.json({ phone: phone || null }, { headers: noStoreHeaders })
  } catch {
    return Response.json({ phone: null }, { status: 503, headers: noStoreHeaders })
  }
}
