import { lexicalToMarkdown } from './lexicalToMarkdown'
import { bulletList, joinBlocks, joinInline, section } from './parts'

import type { RichTextValue } from '@/lib/utils/readingStats'
import type { BlockOf, PageBlock } from '@/types/blocks'

const nestedHeadingShift = 2

type TextItem = { text: string }

type TitledItem = { title?: string | null; text?: string | null }

export function richTextToMarkdown(value: unknown): string {
  return lexicalToMarkdown(value as RichTextValue | null, { headingShift: nestedHeadingShift })
}

function texts(items: TextItem[] | null | undefined): string[] {
  return (items ?? []).map(({ text }) => text)
}

function titledList(items: TitledItem[] | null | undefined): string | null {
  return bulletList((items ?? []).map(({ title, text }) => joinInline([title, text])))
}

function cardsToMarkdown(block: BlockOf<'cards'>): string | null {
  if (!block.items?.length) return null
  return section(block.heading, 4, [
    block.subtitle,
    bulletList(
      block.items.map((item) =>
        joinInline([`**${item.title}**`, item.text, ...texts(item.points), item.note]),
      ),
    ),
    joinInline([block.urgentHighlight, block.urgentText], ' '),
    block.lettersNote,
  ])
}

function faqToMarkdown(block: BlockOf<'faq'>): string | null {
  const groups = (block.groups ?? []).map((group) =>
    section(
      group.name,
      5,
      (group.questions ?? []).map(({ question, answer }) =>
        joinBlocks([`**${question}**`, richTextToMarkdown(answer)]),
      ),
    ),
  )
  return section(block.heading, 4, groups)
}

function plansToMarkdown(block: BlockOf<'consultationPlans'>): string | null {
  const plans = (block.plans ?? []).map((plan) =>
    section(plan.name, 5, [
      joinInline([plan.price, plan.priceNote]),
      bulletList(texts(plan.includes)),
      section('Kiedy wybrać', 6, [bulletList(texts(plan.whenToChoose))]),
      ...(plan.notes ?? []).map(({ text }) => richTextToMarkdown(text)),
    ]),
  )
  return section(block.heading, 4, [...plans, block.commonNote])
}

function feeFormsToMarkdown(block: BlockOf<'feeForms'>): string | null {
  const items = (block.items ?? []).map((item) =>
    section(item.title, 5, [item.text, item.audience, joinInline([item.price, item.priceNote])]),
  )
  return section(block.heading, 4, [block.subtitle, ...items])
}

type PriceTable = NonNullable<BlockOf<'priceTables'>['tables']>[number]

function priceTableToMarkdown(table: PriceTable): string | null {
  const rows = (table.rows ?? []).map((row) => {
    const values = (row.values ?? []).map(({ value }, index) =>
      joinInline([table.columns?.[index + 1]?.label, value], ': '),
    )
    return joinInline([row.label, values.join('; '), row.note])
  })
  return section(table.heading, 5, [bulletList(rows), table.footnote])
}

function priceTablesToMarkdown(block: BlockOf<'priceTables'>): string | null {
  const { priceList, infoBox } = block
  const prices = (priceList?.items ?? []).map((item) =>
    joinInline([item.title, item.text, item.price, item.priceNote]),
  )
  const highlights = (block.highlights ?? []).map(({ label, value }) =>
    joinInline([label, value], ': '),
  )
  return section(block.heading, 4, [
    block.subtitle,
    ...(block.tables ?? []).map(priceTableToMarkdown),
    section(priceList?.heading, 5, [bulletList(prices), priceList?.footnote]),
    bulletList(highlights),
    section(infoBox?.heading, 5, [
      infoBox?.text,
      bulletList(texts(infoBox?.options)),
      infoBox?.note,
      richTextToMarkdown(infoBox?.example),
    ]),
  ])
}

export function blockToMarkdown(block: PageBlock): string | null {
  switch (block.blockType) {
    case 'hero':
      return section(joinInline([block.heading, block.headingHighlight], ' '), 4, [block.lead])
    case 'text':
      return section(block.heading, 4, [richTextToMarkdown(block.content)])
    case 'cards':
      return cardsToMarkdown(block)
    case 'faq':
      return faqToMarkdown(block)
    case 'cta':
      return section(block.heading, 4, [
        block.text,
        titledList(block.steps),
        titledList(block.tiles),
      ])
    case 'consultationPlans':
      return plansToMarkdown(block)
    case 'feeForms':
      return feeFormsToMarkdown(block)
    case 'priceTables':
      return priceTablesToMarkdown(block)
    case 'officeDetails':
      return block.text
    default:
      return null
  }
}
