import { otherTopic } from '@/lib/validation/contact'

import { getMenuSpecializations } from './getMenuSpecializations'

export function toContactTopics(specializationNames: string[]): string[] {
  const topics = specializationNames.filter((name) => name && name !== otherTopic)
  return [...new Set(topics), otherTopic]
}

export async function getContactTopics(): Promise<string[]> {
  const specializations = await getMenuSpecializations()
  return toContactTopics(specializations.map((specialization) => specialization.name))
}
