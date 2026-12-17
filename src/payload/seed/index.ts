import { getPayload } from 'payload'

import config from '@payload-config'

import { requestAppRevalidation } from './requestAppRevalidation'
import { resolveSeedTarget, seedTargets } from './targets'

const target = resolveSeedTarget(process.env.SEED_TARGET ?? process.argv[2])

if (!target) {
  console.error(`Nieznany zakres seeda. Dozwolone: ${Object.keys(seedTargets).join(', ')}`)
  process.exit(1)
}

const payload = await getPayload({ config })

try {
  await seedTargets[target](payload)
  payload.logger.info(`Seed zakończony (zakres: ${target})`)
  await requestAppRevalidation(payload.logger)
  process.exit(0)
} catch (error) {
  payload.logger.error({ err: error, msg: 'Seed zakończony błędem' })
  process.exit(1)
}
