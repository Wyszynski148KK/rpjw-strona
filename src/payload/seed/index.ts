import { getPayload } from 'payload'

import config from '@payload-config'

import { requestAppRevalidation } from './requestAppRevalidation'
import { seed } from './seed'

const payload = await getPayload({ config })

try {
  await seed(payload)
  payload.logger.info('Seed zakończony')
  await requestAppRevalidation(payload.logger)
  process.exit(0)
} catch (error) {
  payload.logger.error({ err: error, msg: 'Seed zakończony błędem' })
  process.exit(1)
}
