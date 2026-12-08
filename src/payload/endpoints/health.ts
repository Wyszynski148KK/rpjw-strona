import type { Endpoint } from 'payload'

type HealthStatus = {
  status: 'ok' | 'error'
  database: 'connected' | 'disconnected'
  timestamp: string
}

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export const healthEndpoint: Endpoint = {
  path: '/health',
  method: 'get',
  handler: async (req) => {
    let databaseConnected = false

    try {
      await req.payload.db.pool.query('SELECT 1')
      databaseConnected = true
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Health check: brak połączenia z bazą danych' })
    }

    const body: HealthStatus = {
      status: databaseConnected ? 'ok' : 'error',
      database: databaseConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    }

    return Response.json(body, { status: databaseConnected ? 200 : 503, headers: noStoreHeaders })
  },
}
