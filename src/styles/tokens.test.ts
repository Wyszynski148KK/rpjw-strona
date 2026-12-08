import { readFileSync } from 'node:fs'
import path from 'node:path'

import { contrastPairs, decorativePairs, measurePair, readTokens } from './tokenContrast'

const tokens = readTokens(readFileSync(path.resolve(__dirname, 'tokens.css'), 'utf8'))

describe('tokeny', () => {
  it('zawiera kolory z prototypu', () => {
    expect(tokens.get('--color-ink')).toBe('#131313')
    expect(tokens.get('--color-navy')).toBe('#1e2c46')
    expect(tokens.get('--color-gold')).toBe('#cba36d')
    expect(tokens.get('--color-gold-2')).toBe('#e2ac6b')
    expect(tokens.get('--color-gold-dark')).toBe('#7b5a26')
    expect(tokens.get('--color-paper')).toBe('#f5f3ee')
    expect(tokens.get('--color-muted')).toBe('#5b5f68')
    expect(tokens.get('--color-line')).toBe('#e3dfd6')
    expect(tokens.get('--color-hover')).toBe('#f6ecc9')
    expect(tokens.get('--color-hover-line')).toBe('#c9a227')
    expect(tokens.get('--color-footer')).toBe('#0c0c0c')
    expect(tokens.get('--color-error')).toBe('#b3261e')
    expect(tokens.get('--gradient-gold')).toBe('linear-gradient(135deg, #cba36d, #e2ac6b)')
  })

  it.each(contrastPairs)('kontrast spełnia WCAG AA: $label', (pair) => {
    expect(measurePair(tokens, pair)).toBeGreaterThanOrEqual(pair.minimum)
  })

  it.each(decorativePairs)('para dekoracyjna jest mierzalna: $label', (pair) => {
    expect(measurePair(tokens, pair)).toBeGreaterThan(1)
  })
})
