import { withSiteMapLink } from './siteMapLink'

describe('withSiteMapLink', () => {
  it('dopisuje link do mapy strony na końcu i nie rusza pozostałych', () => {
    const links = [{ type: 'external' as const, label: 'RODO', url: '/rodo' }]
    expect(withSiteMapLink(links)).toMatchObject([
      { url: '/rodo' },
      { label: 'Mapa strony', url: '/mapa-strony' },
    ])
  })

  it('nic nie zmienia, gdy link już jest', () => {
    expect(
      withSiteMapLink([{ type: 'external', label: 'Mapa serwisu', url: '/mapa-strony' }]),
    ).toBeNull()
  })
})
