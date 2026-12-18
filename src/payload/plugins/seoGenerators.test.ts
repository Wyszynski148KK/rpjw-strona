import { buildMetaDescription, buildMetaTitle, metaDescriptionLimit } from './seoGenerators'

import type { PayloadRequest } from 'payload'

describe('seoGenerators', () => {
  const req = {
    payload: { findGlobal: async () => ({ defaultSeo: { titleTemplate: '%s | Kancelaria' } }) },
  } as unknown as PayloadRequest

  it('tytuł powstaje z szablonu, a strona główna ma własny', async () => {
    expect(await buildMetaTitle('specializations', { name: 'Spadki' }, req)).toBe(
      'Spadki | Kancelaria',
    )
    expect(
      await buildMetaTitle('pages', { title: 'Strona główna', slug: 'strona-glowna' }, req),
    ).toBe('Jerzy Wyszyński Radca Prawny Kancelaria Radcy Prawnego')
  })

  it('nie tworzy opisu z tekstu do uzupełnienia', () => {
    expect(buildMetaDescription('categories', { description: '[DO UZUPEŁNIENIA]' })).toBe('')
  })

  it('opis bierze z właściwego pola i skraca do limitu', () => {
    const long = 'słowo '.repeat(60)
    const description = buildMetaDescription('specializations', { lead: long })
    expect(description.length).toBeLessThanOrEqual(metaDescriptionLimit)
    expect(buildMetaDescription('posts', { excerpt: 'Zajawka' })).toBe('Zajawka')
    expect(buildMetaDescription('categories', { description: 'Opis kategorii' })).toBe(
      'Opis kategorii',
    )
    expect(buildMetaDescription('pages', {})).toBe('')
  })

  it('opis strony bez wstępu bierze tekst z bloku Hero', () => {
    expect(
      buildMetaDescription('pages', {
        layout: [
          { blockType: 'cards' },
          { blockType: 'hero', lead: 'Pomagam w sprawach cywilnych.' },
        ],
      }),
    ).toBe('Pomagam w sprawach cywilnych.')
  })
})
