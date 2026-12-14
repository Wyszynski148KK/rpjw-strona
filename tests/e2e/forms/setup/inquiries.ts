import pg from 'pg'

import { getFormsDatabaseUrl } from './formsDatabase'

export type StoredInquiry = {
  name: string
  email: string
  phone: string | null
  topic: string | null
  source: string
  consent_text: string
  consent_at: Date
}

export async function findInquiry(email: string): Promise<StoredInquiry | null> {
  const client = new pg.Client({ connectionString: getFormsDatabaseUrl() })
  await client.connect()
  try {
    const { rows } = await client.query<StoredInquiry>(
      'SELECT name, email, phone, topic, source, consent_text, consent_at FROM inquiries WHERE email = $1',
      [email],
    )
    return rows[0] ?? null
  } finally {
    await client.end()
  }
}
