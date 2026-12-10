import type { RichTextValue } from '@/components/blocks/RichText'

type RichTextNode = RichTextValue['root']['children'][number]

export type PaymentContent = {
  intro: RichTextValue | null
  methods: RichTextNode[][]
  steps: RichTextNode[][]
}

function wrap(root: RichTextValue['root'], children: RichTextNode[]): RichTextValue | null {
  return children.length > 0 ? { root: { ...root, children } } : null
}

function listItems(node: RichTextNode): RichTextNode[][] {
  const items = Array.isArray(node.children) ? (node.children as RichTextNode[]) : []
  return items.map((item) =>
    Array.isArray(item.children) ? (item.children as RichTextNode[]) : [],
  )
}

export function splitPaymentContent(content: RichTextValue | null | undefined): PaymentContent {
  if (!content?.root) return { intro: null, methods: [], steps: [] }
  const intro: RichTextNode[] = []
  const methods: RichTextNode[][] = []
  const steps: RichTextNode[][] = []
  for (const node of content.root.children) {
    if (node.type === 'list' && node.listType === 'bullet') methods.push(...listItems(node))
    else if (node.type === 'list' && node.listType === 'number') steps.push(...listItems(node))
    else intro.push(node)
  }
  return { intro: wrap(content.root, intro), methods, steps }
}

export function inlineDocument(
  root: RichTextValue['root'],
  children: RichTextNode[],
): RichTextValue {
  return { root: { ...root, children: [{ type: 'paragraph', version: 1, children }] } }
}

export function inlineText(children: RichTextNode[]): string {
  return children
    .map((child) =>
      typeof child.text === 'string'
        ? child.text
        : inlineText((child.children as RichTextNode[]) ?? []),
    )
    .join('')
}
