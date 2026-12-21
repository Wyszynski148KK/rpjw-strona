import { getNavGroups, getSectionLabel, isCurrentItem } from './navGroups'

const labelsFor = (role: 'admin' | 'developer') =>
  getNavGroups(role, 2).map(({ label, items }) => [label, items.map((item) => item.label)])

describe('getNavGroups', () => {
  it('administrator widzi trzy grupy z instrukcji', () => {
    expect(labelsFor('admin')).toEqual([
      [null, ['Pulpit']],
      ['Treści', ['Strony', 'Specjalizacje', 'Blog – wpisy', 'Opinie Google', 'Media']],
      ['Klienci', ['Zapytania', 'Rezerwacje']],
      [
        'System',
        ['Przekierowania 301', 'Ustawienia globalne', 'Styl autora', 'Użytkownicy', 'Moje konto'],
      ],
    ])
  })

  it('deweloper widzi dodatkowo kategorie bloga i zużycie AI', () => {
    const last = labelsFor('developer').at(-1)
    expect(last?.[0]).toBe('Deweloper')
    expect(last?.[1]).toEqual(expect.arrayContaining(['Kategorie bloga', 'Zużycie AI']))
  })

  it('licznik nowych zapytań trafia do pozycji Zapytania', () => {
    const items = getNavGroups('admin', 3).flatMap((group) => group.items)
    expect(items.find(({ label }) => label === 'Zapytania')?.badge).toBe(3)
  })
})

describe('bieżąca sekcja', () => {
  it('podstrona edycji należy do swojej sekcji', () => {
    const groups = getNavGroups('admin', 0)
    expect(getSectionLabel(groups, '/collections/posts/12')).toBe('Blog – wpisy')
    expect(getSectionLabel(groups, '')).toBe('Pulpit')
    expect(getSectionLabel(groups, '/collections/nieznane')).toBe('Panel')
  })

  it('nie myli podobnych adresów', () => {
    const item = { label: 'Strony', path: '/collections/pages', icon: 'pages' } as const
    expect(isCurrentItem(item, '/collections/pages-archive')).toBe(false)
  })
})
