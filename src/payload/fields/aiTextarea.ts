import type { TextareaField } from 'payload'

const aiTextareaActions = '/components/admin/ai/AiTextareaActions#AiTextareaActions'

export function aiTextarea(field: TextareaField): TextareaField {
  return {
    ...field,
    admin: {
      ...field.admin,
      components: { ...field.admin?.components, afterInput: [aiTextareaActions] },
    },
  }
}
