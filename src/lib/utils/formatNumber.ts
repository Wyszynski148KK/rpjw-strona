const formatter = new Intl.NumberFormat('pl-PL', { useGrouping: true })

export function formatNumber(value: number): string {
  return formatter.format(value)
}
