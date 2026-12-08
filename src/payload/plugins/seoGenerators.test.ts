import {
  applyTitleTemplate,
  buildMetaDescription,
  defaultTitleTemplate,
  metaDescriptionLimit,
  specializationMetaTitle,
} from './seoGenerators'

describe('seoGenerators', () => {
  it('tytuł specjalizacji ma stałą końcówkę', () => {
    expect(specializationMetaTitle('Spadki')).toBe('Spadki – radca prawny Jerzy Wyszyński')
  })

  it('stosuje szablon tytułu, a bez %s używa domyślnego', () => {
    expect(applyTitleTemplate('Kontakt', '%s | RPJW')).toBe('Kontakt | RPJW')
    expect(applyTitleTemplate('Kontakt', 'bez znacznika')).toBe(
      defaultTitleTemplate.replace('%s', 'Kontakt'),
    )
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
