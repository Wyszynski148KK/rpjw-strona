import { defaultTitleTemplate } from '@/lib/seo/titles'

import { getMetaRefresh, legacyMetaTitles } from './seoTitles'

describe('getMetaRefresh', () => {
  it('zamienia tytuły utworzone automatycznie ze starego szablonu', () => {
    for (const title of legacyMetaTitles('Spadki')) {
      expect(getMetaRefresh('Spadki', { title }, defaultTitleTemplate)).toEqual({
        title: 'Spadki | Jerzy Wyszyński – radca prawny',
      })
    }
  })

  it('nie rusza tytułów wpisanych ręcznie', () => {
    expect(
      getMetaRefresh('Spadki', { title: 'Własny', description: 'Opis' }, defaultTitleTemplate),
    ).toEqual({})
    expect(getMetaRefresh('Spadki', undefined, defaultTitleTemplate)).toEqual({})
  })

  it('czyści opis będący tekstem do uzupełnienia', () => {
    expect(
      getMetaRefresh('Windykacja', { description: '[DO UZUPEŁNIENIA]' }, defaultTitleTemplate),
    ).toEqual({ description: null })
  })
})
