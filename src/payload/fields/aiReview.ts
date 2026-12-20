import { aiSidebarField } from './aiSidebar'

import type { Field } from 'payload'

export function aiReviewFields(): Field[] {
  return [
    {
      name: 'aiGenerated',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
    aiSidebarField('aiStatus', 'AiVerifiedBadge'),
    {
      name: 'aiVerified',
      label: 'Treść sprawdzona',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Zaznacz po przeczytaniu tekstu przygotowanego z pomocą asystenta AI. Bez tego zaznaczenia tekstu z AI nie da się opublikować.',
        components: { Cell: '/components/admin/ai/AiVerifiedBadge#AiVerifiedCell' },
      },
    },
  ]
}
