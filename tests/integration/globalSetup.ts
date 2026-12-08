import 'dotenv/config'
import pg from 'pg'

import { getTestDatabaseUrl } from './testDatabase'

export default async function setup() {
  const url = new URL(getTestDatabaseUrl())
  const databaseName = url.pathname.replace(/^\//, '')
  if (!/^[a-z0-9_]+_test$/.test(databaseName)) {
    throw new Error(
      `Baza testowa musi mieć nazwę kończącą się na „_test” (podano: ${databaseName})`,
    )
  }
  const adminUrl = new URL(url)
  adminUrl.pathname = '/postgres'
  const client = new pg.Client({ connectionString: adminUrl.toString() })
  await client.connect()
  await client.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`)
  await client.query(`CREATE DATABASE "${databaseName}"`)
  await client.end()
}
