import { blend, contrastRatio, parseColor } from './contrast'

describe('contrast', () => {
  it('parsuje hex i rgb z kanałem alfa', () => {
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 })
    expect(parseColor('rgb(255 255 255 / 80%)')).toEqual({ r: 255, g: 255, b: 255, a: 0.8 })
    expect(parseColor('rgba(0,0,0,.5)')).toEqual({ r: 0, g: 0, b: 0, a: 0.5 })
  })

  it('odrzuca nieznany format', () => {
    expect(() => parseColor('gold')).toThrow()
  })

  it('miesza kolor półprzezroczysty z tłem', () => {
    expect(blend(parseColor('rgb(0 0 0 / 50%)'), parseColor('#ffffff'))).toEqual({
      r: 128,
      g: 128,
      b: 128,
      a: 1,
    })
  })

  it('liczy kontrast zgodnie z WCAG', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBe(21)
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1)
    expect(contrastRatio('#7b5a26', '#ffffff')).toBeCloseTo(6.3, 1)
  })
})
