import { buildListHref, readOption, readParam, readPositiveInteger } from './listParams'

describe('parametry list', () => {
  it('czyta pierwszą wartość i pomija puste', () => {
    expect(readParam({ q: ['umowa', 'x'] }, 'q')).toBe('umowa')
    expect(readParam({ q: '  ' }, 'q')).toBeUndefined()
    expect(readParam(undefined, 'q')).toBeUndefined()
  })

  it('nieznana opcja daje wartość domyślną', () => {
    expect(readOption({ status: 'new' }, 'status', ['all', 'new'], 'all')).toBe('new')
    expect(readOption({ status: 'zly' }, 'status', ['all', 'new'], 'all')).toBe('all')
  })

  it('numery tylko dodatnie całkowite', () => {
    expect(readPositiveInteger({ id: '12' }, 'id')).toBe(12)
    expect(readPositiveInteger({ id: '-1' }, 'id')).toBeUndefined()
    expect(readPositiveInteger({ id: 'abc' }, 'id')).toBeUndefined()
  })

  it('buduje adres bez pustych parametrów', () => {
    expect(buildListHref('/admin/x', { status: 'new', q: '', id: 5 })).toBe(
      '/admin/x?status=new&id=5',
    )
    expect(buildListHref('/admin/x', { status: null })).toBe('/admin/x')
  })
})
