import { buildLegalServiceJsonLd, buildServiceJsonLd } from './structuredData'
import { blockDataFixture } from '../../../tests/fixtures/blockData'

describe('structuredData', () => {
  it('LegalService z adresem, NIP i współrzędnymi z ustawień', () => {
    expect(buildLegalServiceJsonLd(blockDataFixture.site, 'Opis')).toMatchObject({
      '@type': 'LegalService',
      name: 'Kancelaria Testowa',
      telephone: '+48 500 600 700',
      taxID: '1234567890',
      description: 'Opis',
      address: {
        streetAddress: 'ul. Testowa 1/2',
        postalCode: '40-001',
        addressLocality: 'Katowice',
      },
      geo: { latitude: 50.26, longitude: 19.02 },
    })
  })

  it('Service wskazuje dostawcę i adres usługi', () => {
    expect(
      buildServiceJsonLd({
        name: 'Umowy',
        description: 'Opis',
        path: '/specjalizacje/umowy',
        site: blockDataFixture.site,
      }),
    ).toMatchObject({
      '@type': 'Service',
      name: 'Umowy',
      url: expect.stringMatching(/\/specjalizacje\/umowy$/),
    })
  })
})
