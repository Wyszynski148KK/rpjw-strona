import { ReviewsSettingsForm } from './ReviewsSettingsForm'
import { toFormValues } from './reviewsSettingsValues'

import type { Payload } from 'payload'

export type ReviewsSettingsProps = {
  payload: Payload
}

export async function ReviewsSettings({ payload }: ReviewsSettingsProps) {
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  return <ReviewsSettingsForm initialValues={toFormValues(settings)} />
}
