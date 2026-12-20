'use client'

import { createClientFeature } from '@payloadcms/richtext-lexical/client'

import { AiTextActionsPlugin } from './AiTextActionsPlugin'
import { AiToolbarButton } from './AiToolbarButton'

import type { ToolbarGroup } from '@payloadcms/richtext-lexical'

const aiToolbarGroup: ToolbarGroup = {
  type: 'buttons',
  key: 'ai',
  order: 90,
  items: [
    {
      key: 'aiTextActions',
      label: 'Asystent AI',
      Component: AiToolbarButton,
      order: 1,
    },
  ],
}

export const AiTextActionsFeatureClient = createClientFeature({
  plugins: [{ Component: AiTextActionsPlugin, position: 'normal' }],
  toolbarFixed: { groups: [aiToolbarGroup] },
  toolbarInline: { groups: [aiToolbarGroup] },
})
