import { getPayload } from 'payload'

import config from '@payload-config'

import { seedContext } from '@/payload/seed/shared'

import { containerId, directMeasurementId } from './consentDatabase'

const payload = await getPayload({ config })

try {
  await payload.updateGlobal({
    slug: 'site-settings',
    data: { gtmId: containerId, ga4Id: directMeasurementId },
    overrideAccess: true,
    context: seedContext,
  })
  process.exit(0)
} catch (error) {
  payload.logger.error({ err: error, msg: 'Dane testowe zgód – błąd' })
  process.exit(1)
}
