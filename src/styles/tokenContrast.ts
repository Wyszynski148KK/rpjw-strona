import { contrastRatio } from '@/lib/utils/contrast'

export type ContrastPair = {
  label: string
  foreground: string
  background: string
  backdrop?: string
  minimum: 3 | 4.5
}

export function readTokens(css: string): Map<string, string> {
  const rootBlock = css.match(/:root\s*{([^}]*)}/)?.[1] ?? ''
  const raw = new Map<string, string>()
  for (const match of rootBlock.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) raw.set(match[1], match[2].trim())

  const resolve = (value: string, depth = 0): string => {
    const reference = value.match(/^var\((--[\w-]+)\)$/)
    if (!reference || depth > 10) return value
    return resolve(raw.get(reference[1]) ?? value, depth + 1)
  }

  return new Map([...raw].map(([name, value]) => [name, resolve(value)]))
}

export function measurePair(tokens: Map<string, string>, pair: ContrastPair): number {
  const value = (name: string) => (name.startsWith('--') ? (tokens.get(name) ?? name) : name)
  return contrastRatio(value(pair.foreground), value(pair.background), pair.backdrop ? value(pair.backdrop) : undefined)
}

export const contrastPairs: ContrastPair[] = [
  { label: 'tekst ink na białym', foreground: '--color-ink', background: '--color-white', minimum: 4.5 },
  { label: 'tekst ink na paper', foreground: '--color-ink', background: '--color-paper', minimum: 4.5 },
  { label: 'tekst ink na hover', foreground: '--color-ink', background: '--color-hover', minimum: 4.5 },
  { label: 'muted na białym', foreground: '--color-muted', background: '--color-white', minimum: 4.5 },
  { label: 'muted na paper', foreground: '--color-muted', background: '--color-paper', minimum: 4.5 },
  { label: 'body-soft na białym', foreground: '--color-body-soft', background: '--color-white', minimum: 4.5 },
  { label: 'gold-dark na białym', foreground: '--color-gold-dark', background: '--color-white', minimum: 4.5 },
  { label: 'gold-dark na paper (tag, eyebrow)', foreground: '--color-gold-dark', background: '--color-paper', minimum: 4.5 },
  { label: 'gold-dark na hover (strzałka karty)', foreground: '--color-gold-dark', background: '--color-hover', minimum: 4.5 },
  { label: 'biały na ink', foreground: '--color-white', background: '--color-ink', minimum: 4.5 },
  { label: 'biały na navy', foreground: '--color-white', background: '--color-navy', minimum: 4.5 },
  { label: 'biały na stopce', foreground: '--color-white', background: '--color-footer', minimum: 4.5 },
  { label: 'on-dark na ink', foreground: '--color-on-dark', background: '--color-ink', minimum: 4.5 },
  { label: 'on-dark na navy', foreground: '--color-on-dark', background: '--color-navy', minimum: 4.5 },
  { label: 'on-dark-soft na navy', foreground: '--color-on-dark-soft', background: '--color-navy', minimum: 4.5 },
  { label: 'gold na ink', foreground: '--color-gold', background: '--color-ink', minimum: 4.5 },
  { label: 'gold na navy', foreground: '--color-gold', background: '--color-navy', minimum: 4.5 },
  { label: 'gold na stopce', foreground: '--color-gold', background: '--color-footer', minimum: 4.5 },
  { label: 'ink na gold (przycisk gold, początek gradientu)', foreground: '--color-ink', background: '--color-gold', minimum: 4.5 },
  { label: 'ink na gold-2 (przycisk gold, koniec gradientu)', foreground: '--color-ink', background: '--color-gold-2', minimum: 4.5 },
  { label: 'biały na ink (przycisk line hover)', foreground: '--color-white', background: '--color-ink', minimum: 4.5 },
  { label: 'błąd na białym', foreground: '--color-error', background: '--color-white', minimum: 4.5 },
  { label: 'błąd na tle błędu', foreground: '--color-error', background: '--color-error-bg', minimum: 4.5 },
  { label: 'sukces na tle sukcesu', foreground: '--color-success', background: '--color-success-bg', minimum: 4.5 },
  { label: 'danger na tle danger', foreground: '--color-danger', background: '--color-danger-bg', minimum: 4.5 },
  { label: 'tag gold na złotym tle (ciemna sekcja)', foreground: '--color-gold', background: '--color-gold-tint', backdrop: '--color-ink', minimum: 4.5 },
  { label: 'placeholder dark (55%) na ink', foreground: '--color-on-dark-faint', background: '--color-ink', minimum: 4.5 },
  { label: 'focus gold-dark na białym (UI)', foreground: '--color-gold-dark', background: '--color-white', minimum: 3 },
  { label: 'focus gold na ink (UI)', foreground: '--color-gold', background: '--color-ink', minimum: 3 },
  { label: 'obwódka ibox gold na ink (UI)', foreground: '--color-gold', background: '--color-ink', minimum: 3 },
  { label: 'toggle wyłączony na białym (UI)', foreground: '--color-toggle-off', background: '--color-white', minimum: 3 },
  { label: 'toggle wyłączony na ink (UI)', foreground: '--color-toggle-off', background: '--color-ink', minimum: 3 },
]

export const decorativePairs: ContrastPair[] = [
  { label: 'gold na białym (tylko dekoracja: ramki, kreski)', foreground: '--color-gold', background: '--color-white', minimum: 3 },
  { label: 'obramowanie pola #CFCAC0 na białym', foreground: '--color-line-input', background: '--color-white', minimum: 3 },
  { label: 'linia na białym', foreground: '--color-line', background: '--color-white', minimum: 3 },
  { label: 'disabled na białym', foreground: '--color-disabled', background: '--color-white', minimum: 4.5 },
  { label: 'gwiazdki na białym', foreground: '--color-stars', background: '--color-white', minimum: 3 },
]
