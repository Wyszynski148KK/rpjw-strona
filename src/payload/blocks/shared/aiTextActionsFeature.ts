import { createServerFeature } from '@payloadcms/richtext-lexical'

export const AiTextActionsFeature = createServerFeature({
  key: 'aiTextActions',
  feature: {
    ClientFeature: '/components/admin/ai/AiTextActions#AiTextActionsFeatureClient',
  },
})
