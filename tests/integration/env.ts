import 'dotenv/config'

import { getTestDatabaseUrl } from './testDatabase'

process.env.DATABASE_URL = getTestDatabaseUrl()
process.env.NEXT_PUBLIC_SITE_ENV = 'test'
process.env.PAYLOAD_SECRET =
  process.env.PAYLOAD_SECRET || 'sekret-testowy-tylko-do-testow-integracyjnych'
process.env.SEED_ADMIN_EMAIL = 'admin@example.com'
process.env.SEED_ADMIN_PASSWORD = 'Haslo-testowe-12345'
