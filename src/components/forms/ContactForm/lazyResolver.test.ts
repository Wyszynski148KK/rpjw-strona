import { lazyResolver } from './lazyResolver'

const options = { fields: {}, shouldUseNativeValidation: false }

describe('lazyResolver', () => {
  it('przekazuje walidację do wczytanego modułu', async () => {
    const resolver = lazyResolver(async () => async () => ({
      values: {},
      errors: { name: { type: 'custom', message: 'Podaj imię i nazwisko.' } },
    }))
    const result = await resolver({ name: '' }, undefined, options)
    expect(result.errors).toMatchObject({ name: { message: 'Podaj imię i nazwisko.' } })
  })

  it('gdy moduł się nie wczyta, zostawia walidację serwerowi', async () => {
    const resolver = lazyResolver(() => Promise.reject(new Error('brak sieci')))
    const values = { name: 'Jan' }
    expect(await resolver(values, undefined, options)).toEqual({ values, errors: {} })
  })
})
