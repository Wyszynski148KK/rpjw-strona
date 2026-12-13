import { getPayload } from 'payload'

import config from '@payload-config'

import { blogRevalidationTargets, loadOldPosts, seedOldPosts } from './oldBlog/seedOldPosts'
import { requestAppRevalidation } from './requestAppRevalidation'

const payload = await getPayload({ config })

try {
  await seedOldPosts(payload)
  payload.logger.info('Seed starych wpisów zakończony')
  await requestAppRevalidation(payload.logger, blogRevalidationTargets(loadOldPosts()))
  process.exit(0)
} catch (error) {
  payload.logger.error({ err: error, msg: 'Seed starych wpisów zakończony błędem' })
  process.exit(1)
}
