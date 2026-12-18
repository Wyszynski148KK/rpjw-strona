import {
  applyTitleTemplate,
  defaultTitleTemplate,
  homePageTitle,
  metaTitleLimit,
  titleTemplateVariants,
} from './titles'

describe('titles', () => {
  it('stosuje szablon, a bez %s używa domyślnego', () => {
    expect(applyTitleTemplate('Kontakt', '%s | RPJW')).toBe('Kontakt | RPJW')
    expect(applyTitleTemplate('Kontakt', 'bez znacznika')).toBe(
      'Kontakt | Jerzy Wyszyński – radca prawny',
    )
    expect(applyTitleTemplate('Kontakt', null)).toBe('Kontakt | Jerzy Wyszyński – radca prawny')
  })

  it('skraca końcówkę szablonu, gdy tytuł przekracza limit', () => {
    expect(titleTemplateVariants(defaultTitleTemplate)).toEqual([
      '%s | Jerzy Wyszyński – radca prawny',
      '%s | Jerzy Wyszyński',
      '%s',
    ])
    expect(applyTitleTemplate('Spory z firmami windykacyjnymi', defaultTitleTemplate)).toBe(
      'Spory z firmami windykacyjnymi | Jerzy Wyszyński',
    )
  })

  it('bardzo długi tytuł przycina na granicy słowa', () => {
    const title = applyTitleTemplate('Dostałeś pozew od firmy windykacyjnej? '.repeat(3), null)
    expect(title.length).toBeLessThanOrEqual(metaTitleLimit)
    expect(title).toMatch(/…$/)
  })

  it('nie interpretuje znaków specjalnych w tytule', () => {
    expect(applyTitleTemplate('Koszt $& i %', '%s | RPJW')).toBe('Koszt $& i % | RPJW')
  })

  it('domyślny tytuł strony głównej mieści się w limicie', () => {
    expect(homePageTitle.length).toBeLessThanOrEqual(metaTitleLimit)
  })
})
