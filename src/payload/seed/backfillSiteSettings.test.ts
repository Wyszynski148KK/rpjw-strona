import { defaultTitleTemplate } from '@/lib/seo/titles'

import { getSiteSettingsBackfill } from './backfillSiteSettings'
import { gtmIdSeed, legacyTitleTemplate, mapEmbedUrlSeed, replyTimeSeed } from './data/siteSettings'
import { validateMapEmbedUrl } from '../fields/mapEmbedUrl'

import type { SiteSetting } from '@/types/payload-types'

const filledReplyTime = 'Odpowiem w ciągu dwóch dni roboczych.'

const settings = (
  mapEmbedUrl: string | null | undefined,
  replyTime: string | null | undefined = filledReplyTime,
  gtmId: string | null = 'GTM-Z0PANELU',
): SiteSetting =>
  ({ id: 1, officeName: 'Kancelaria', mapEmbedUrl, replyTime, gtmId }) as SiteSetting

describe('getSiteSettingsBackfill', () => {
  it.each([null, undefined, '', '   '])('uzupełnia pusty link do mapy (%s)', (value) => {
    expect(getSiteSettingsBackfill(settings(value))).toEqual({ mapEmbedUrl: mapEmbedUrlSeed })
  })

  it.each([null, ''])('uzupełnia pusty czas odpowiedzi (%s)', (value) => {
    expect(
      getSiteSettingsBackfill(settings('https://www.google.com/maps/embed?pb=x', value)),
    ).toEqual({ replyTime: replyTimeSeed })
  })

  it.each([null, ''])('uzupełnia pusty identyfikator GTM (%s)', (value) => {
    expect(
      getSiteSettingsBackfill(
        settings('https://www.google.com/maps/embed?pb=x', filledReplyTime, value),
      ),
    ).toEqual({ gtmId: gtmIdSeed })
  })

  it('nie włącza GTM, gdy w panelu wybrano bezpośrednie GA4', () => {
    const current = settings('https://www.google.com/maps/embed?pb=x', filledReplyTime, '')
    expect(getSiteSettingsBackfill({ ...current, ga4Id: 'G-ABC123DEF4' })).toEqual({})
  })

  it('zamienia tylko stary domyślny szablon tytułu', () => {
    const current = settings('https://www.google.com/maps/embed?pb=x')
    const withTemplate = (titleTemplate: string) =>
      getSiteSettingsBackfill({ ...current, defaultSeo: { titleTemplate, description: 'Opis' } })
    expect(withTemplate(legacyTitleTemplate)).toEqual({
      defaultSeo: { titleTemplate: defaultTitleTemplate, description: 'Opis' },
    })
    expect(withTemplate('%s | Własny')).toEqual({})
  })

  it('nie nadpisuje wartości ustawionych w panelu', () => {
    expect(
      getSiteSettingsBackfill(settings('https://www.google.com/maps/embed?pb=z-panelu')),
    ).toEqual({})
  })

  it('domyślny link przechodzi walidację pola', () => {
    expect(validateMapEmbedUrl(mapEmbedUrlSeed)).toBe(true)
  })
})
