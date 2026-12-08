export type PaginationItem = number | 'ellipsis-start' | 'ellipsis-end'

export function getPaginationItems(currentPage: number, totalPages: number, siblings = 1): PaginationItem[] {
  const total = Math.max(1, totalPages)
  const current = Math.min(Math.max(1, currentPage), total)
  const visibleSlots = siblings * 2 + 5

  if (total <= visibleSlots) return Array.from({ length: total }, (_, index) => index + 1)

  const start = Math.max(2, current - siblings)
  const end = Math.min(total - 1, current + siblings)
  const items: PaginationItem[] = [1]

  if (start > 2) items.push('ellipsis-start')
  for (let page = start; page <= end; page += 1) items.push(page)
  if (end < total - 1) items.push('ellipsis-end')
  items.push(total)

  return items
}
