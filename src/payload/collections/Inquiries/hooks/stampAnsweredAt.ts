import type { CollectionBeforeChangeHook } from 'payload'

type InquiryStatusData = {
  id: number | string
  status?: 'new' | 'read' | 'answered' | null
  answeredAt?: string | null
}

export const stampAnsweredAt: CollectionBeforeChangeHook<InquiryStatusData> = ({
  data,
  originalDoc,
}) => {
  if (data.status === 'answered' && !data.answeredAt && !originalDoc?.answeredAt) {
    return { ...data, answeredAt: new Date().toISOString() }
  }
  if (data.status && data.status !== 'answered') {
    return { ...data, answeredAt: null }
  }
  return data
}
