import { buildOfferJsonLd, parsePlnPrice } from './offerJsonLd'
import { blockDataFixture } from '../../../tests/fixtures/blockData'

import type { Page } from '@/types/payload-types'

describe('offerJsonLd', () => {
  it('odczytuje kwotę w złotych z tekstu ceny', () => {
    expect(parsePlnPrice('355 zł brutto')).toBe('355.00')
    expect(parsePlnPrice('od 811,80 zł brutto miesięcznie')).toBe('811.80')
    expect(parsePlnPrice('1 845 zł brutto')).toBe('1845.00')
    expect(parsePlnPrice('wycena indywidualna')).toBeNull()
  })

  it('buduje Service z ofertami z bloków wariantów porady', () => {
    const page = {
      title: 'Oferta',
      meta: { title: 'Oferta i ceny' },
      layout: [
        {
          blockType: 'consultationPlans',
          plans: [
            { name: 'Porada prawna', price: '355 zł brutto', priceNote: 'spotkanie do 1 godziny' },
            { name: 'Wycena', price: 'indywidualnie' },
          ],
        },
      ],
    } as unknown as Page
    const data = buildOfferJsonLd({
      page,
      path: '/oferta',
      description: 'Opis',
      site: blockDataFixture.site,
    })
    expect(data).toMatchObject({
      '@type': 'Service',
      name: 'Oferta i ceny',
      description: 'Opis',
      offers: [
        {
          '@type': 'Offer',
          name: 'Porada prawna',
          price: '355.00',
          priceCurrency: 'PLN',
          description: 'spotkanie do 1 godziny',
        },
      ],
    })
  })

  it('bez cen nie zwraca danych', () => {
    const page = { title: 'Oferta', layout: [] } as unknown as Page
    expect(buildOfferJsonLd({ page, path: '/oferta', site: blockDataFixture.site })).toBeNull()
  })
})
