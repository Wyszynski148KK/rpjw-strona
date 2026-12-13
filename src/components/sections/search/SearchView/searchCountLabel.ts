import { formatCount } from '@/lib/utils/plural'

export function searchCountLabel(query: string, count: number): string {
  if (!query) return 'Wpisz frazę, aby wyszukać.'
  if (count === 0) return `Brak wyników dla „${query}”`
  return `Znaleziono ${formatCount(count, ['wynik', 'wyniki', 'wyników'])} dla „${query}”`
}
