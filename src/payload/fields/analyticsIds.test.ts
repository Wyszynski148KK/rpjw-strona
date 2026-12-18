import { validateContainerId, validateMeasurementId } from './analyticsIds'

describe('identyfikatory analityki', () => {
  it.each([null, undefined, ''])('puste pole jest dozwolone (%s)', (value) => {
    expect(validateMeasurementId(value)).toBe(true)
    expect(validateContainerId(value)).toBe(true)
  })

  it('rozróżnia identyfikatory GA4 i GTM', () => {
    expect(validateMeasurementId(' g-abc123def4 ')).toBe(true)
    expect(validateMeasurementId('GTM-58D8X5HW')).toContain('G-XXXXXXXXXX')
    expect(validateContainerId('GTM-58D8X5HW')).toBe(true)
    expect(validateContainerId('G-ABC123DEF4')).toContain('GTM-XXXXXXX')
    expect(validateContainerId("GTM-1');alert(1)//")).toContain('GTM-XXXXXXX')
  })
})
