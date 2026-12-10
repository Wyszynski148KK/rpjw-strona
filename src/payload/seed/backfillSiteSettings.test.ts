import { getSiteSettingsBackfill } from './backfillSiteSettings'
import { mapEmbedUrlSeed } from './data/siteSettings'
import { validateMapEmbedUrl } from '../fields/mapEmbedUrl'

import type { SiteSetting } from '@/types/payload-types'

const settings = (mapEmbedUrl: string | null | undefined): SiteSetting =>
  ({ id: 1, officeName: 'Kancelaria', mapEmbedUrl }) as SiteSetting

describe('getSiteSettingsBackfill', () => {
  it.each([null, undefined, '', '   '])('uzupełnia pusty link do mapy (%s)', (value) => {
    expect(getSiteSettingsBackfill(settings(value))).toEqual({ mapEmbedUrl: mapEmbedUrlSeed })
  })

  it('nie nadpisuje linku ustawionego w panelu', () => {
    expect(
      getSiteSettingsBackfill(settings('https://www.google.com/maps/embed?pb=z-panelu')),
    ).toEqual({})
  })

  it('domyślny link przechodzi walidację pola', () => {
    expect(validateMapEmbedUrl(mapEmbedUrlSeed)).toBe(true)
  })
})
