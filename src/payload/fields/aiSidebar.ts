import type { UIField } from 'payload'

export function aiSidebarField(name: string, component: string): UIField {
  return {
    name,
    type: 'ui',
    admin: {
      position: 'sidebar',
      disableListColumn: true,
      components: { Field: `/components/admin/ai/${component}#${component}` },
    },
  }
}
