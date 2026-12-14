import { getSiteSettingsBackfill } from './backfillSiteSettings'
import { mapEmbedUrlSeed, replyTimeSeed } from './data/siteSettings'
import { validateMapEmbedUrl } from '../fields/mapEmbedUrl'

import type { SiteSetting } from '@/types/payload-types'

const filledReplyTime = 'Odpowiem w ciągu dwóch dni roboczych.'

const settings = (
  mapEmbedUrl: string | null | undefined,
  replyTime: string | null | undefined = filledReplyTime,
): SiteSetting => ({ id: 1, officeName: 'Kancelaria', mapEmbedUrl, replyTime }) as SiteSetting

describe('getSiteSettingsBackfill', () => {
  it.each([null, undefined, '', '   '])('uzupełnia pusty link do mapy (%s)', (value) => {
    expect(getSiteSettingsBackfill(settings(value))).toEqual({ mapEmbedUrl: mapEmbedUrlSeed })
  })

  it.each([null, ''])('uzupełnia pusty czas odpowiedzi (%s)', (value) => {
    expect(
      getSiteSettingsBackfill(settings('https://www.google.com/maps/embed?pb=x', value)),
    ).toEqual({ replyTime: replyTimeSeed })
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
