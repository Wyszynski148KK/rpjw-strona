import pg from 'pg'

const url = new URL(process.env.DATABASE_URL ?? '')
const databaseName = url.pathname.replace(/^\//, '')
if (!/_e2e_journeys$/.test(databaseName)) {
  throw new Error(`Odmowa czyszczenia bazy „${databaseName}” – dozwolone tylko bazy *_e2e_journeys`)
}
const adminUrl = new URL(url)
adminUrl.pathname = '/postgres'

const client = new pg.Client({ connectionString: adminUrl.toString() })
await client.connect()
await client.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`)
await client.query(`CREATE DATABASE "${databaseName}"`)
await client.end()
