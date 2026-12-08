export type Rgba = { r: number; g: number; b: number; a: number }

export function parseColor(value: string): Rgba {
  const color = value.trim().toLowerCase()
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/)
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join('') : hex[1]
    return {
      r: parseInt(digits.slice(0, 2), 16),
      g: parseInt(digits.slice(2, 4), 16),
      b: parseInt(digits.slice(4, 6), 16),
      a: 1,
    }
  }
  const rgb = color.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[/,]\s*([\d.]+)(%?))?\s*\)$/)
  if (rgb) {
    const alphaRaw = rgb[4] === undefined ? 1 : Number(rgb[4])
    return {
      r: Number(rgb[1]),
      g: Number(rgb[2]),
      b: Number(rgb[3]),
      a: rgb[5] === '%' ? alphaRaw / 100 : alphaRaw,
    }
  }
  throw new Error(`Nieobsługiwany format koloru: ${value}`)
}

export function blend(foreground: Rgba, background: Rgba): Rgba {
  const mix = (top: number, bottom: number) =>
    Math.round(top * foreground.a + bottom * (1 - foreground.a))
  return {
    r: mix(foreground.r, background.r),
    g: mix(foreground.g, background.g),
    b: mix(foreground.b, background.b),
    a: 1,
  }
}

function channelLuminance(channel: number): number {
  const value = channel / 255
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(color: Rgba): number {
  return (
    0.2126 * channelLuminance(color.r) +
    0.7152 * channelLuminance(color.g) +
    0.0722 * channelLuminance(color.b)
  )
}

export function contrastRatio(
  foreground: string,
  background: string,
  backdrop = '#ffffff',
): number {
  const base = blend(parseColor(background), parseColor(backdrop))
  const top = blend(parseColor(foreground), base)
  const [lighter, darker] = [relativeLuminance(top), relativeLuminance(base)].sort((a, b) => b - a)
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100
}
