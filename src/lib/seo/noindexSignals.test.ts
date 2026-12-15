import { findNoindexSignals, hasNoindexDirective } from './noindexSignals'

describe('hasNoindexDirective', () => {
  it.each([
    ['noindex', true],
    ['noindex, nofollow', true],
    ['NoIndex', true],
    ['none', true],
    ['googlebot: noindex', true],
    ['index, follow', false],
    ['nofollow', false],
    ['max-image-preview:large', false],
    ['', false],
  ])('%s → %s', (value, expected) => {
    expect(hasNoindexDirective(value)).toBe(expected)
  })
})

describe('findNoindexSignals', () => {
  it('zgłasza nagłówek X-Robots-Tag i meta robots z noindex', () => {
    expect(
      findNoindexSignals({ xRobotsTag: ['noindex'], metaRobots: ['noindex, follow'] }),
    ).toEqual([
      { source: 'X-Robots-Tag', value: 'noindex' },
      { source: 'meta robots', value: 'noindex, follow' },
    ])
  })

  it('nie zgłasza niczego dla strony indeksowanej', () => {
    expect(findNoindexSignals({ xRobotsTag: [], metaRobots: ['index, follow'] })).toEqual([])
  })
})
