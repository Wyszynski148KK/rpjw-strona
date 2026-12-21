export type Orderable = { id: number; orderKey: string }

export type ReorderRequest = {
  collectionSlug: string
  docsToMove: number[]
  newKeyWillBe: 'greater' | 'less'
  orderableFieldName: '_order'
  target: { id: number; key: string }
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items]
  const [moved] = next.splice(from, 1)
  if (moved !== undefined) next.splice(to, 0, moved)
  return next
}

export function buildReorderRequest(
  collectionSlug: string,
  items: Orderable[],
  from: number,
  to: number,
): ReorderRequest | null {
  const moved = items[from]
  const target = items[to]
  if (!moved || !target || from === to) return null
  return {
    collectionSlug,
    docsToMove: [moved.id],
    newKeyWillBe: to > from ? 'greater' : 'less',
    orderableFieldName: '_order',
    target: { id: target.id, key: target.orderKey },
  }
}
