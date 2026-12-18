import { replaceSettingsTokens } from '@/lib/utils/settingsTokens'

import { blockToMarkdown, richTextToMarkdown } from './blockToMarkdown'
import { bulletList, joinBlocks, joinInline } from './parts'

import type { SettingsTokenValues } from '@/lib/utils/settingsTokens'
import type { Page } from '@/types/payload-types'

export function pageToMarkdown(page: Page, tokens: SettingsTokenValues): string {
  const header = page.pageHeader
  const prices = (header?.priceCard?.rows ?? []).map((row) =>
    joinInline([row.name, row.detail, row.price, row.priceNote]),
  )
  const content = joinBlocks([
    richTextToMarkdown(header?.lead),
    bulletList(prices),
    ...(page.layout ?? []).map(blockToMarkdown),
  ])
  return replaceSettingsTokens(content, tokens)
}
