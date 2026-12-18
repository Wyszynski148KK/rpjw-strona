import { categoryDescription, listingDescription, listingTitle } from './listingMetadata'

describe('listingMetadata', () => {
  it('kolejne strony listy mają własny tytuł i opis', () => {
    expect(listingTitle('Blog', 1)).toBe('Blog')
    expect(listingTitle('Blog', 2)).toBe('Blog – strona 2')
    expect(listingDescription('Opis.', 1)).toBe('Opis.')
    expect(listingDescription('Opis.', 3)).toBe('Opis. Strona 3.')
  })

  it('kategoria bez opisu dostaje opis z nazwy', () => {
    expect(categoryDescription({ name: 'Windykacja', description: '[DO UZUPEŁNIENIA]' })).toContain(
      '„Windykacja”',
    )
    expect(categoryDescription({ name: 'Windykacja', description: 'Własny opis.' })).toBe(
      'Własny opis.',
    )
  })
})
