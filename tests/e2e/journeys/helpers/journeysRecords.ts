import pg from 'pg'

import { getJourneysDatabaseUrl } from '../setup/journeysDatabase'

async function findOne<Row extends pg.QueryResultRow>(sql: string, value: string) {
  const client = new pg.Client({ connectionString: getJourneysDatabaseUrl() })
  await client.connect()
  try {
    const { rows } = await client.query<Row>(sql, [value])
    return rows[0] ?? null
  } finally {
    await client.end()
  }
}

export function findBooking(calUid: string) {
  return findOne<{ client_name: string; description: string; status: string }>(
    'SELECT client_name, description, status FROM bookings WHERE cal_uid = $1',
    calUid,
  )
}

export function findInquiry(email: string) {
  return findOne<{ name: string; topic: string; source: string }>(
    'SELECT name, topic, source FROM inquiries WHERE email = $1',
    email,
  )
}
