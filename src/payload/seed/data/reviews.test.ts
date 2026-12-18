import { reviewIdentity } from '../reviews'
import { reviewsSeed } from './reviews'

const expected = [
  [
    'Adam P.',
    true,
    'Mecenas Wyszyński pomógł mi rozwiązać z sukcesem kilkanaście spraw. Bardzo dobry kontakt, duża fachowość. Pan Mecenas cechuje się cierpliwością, profesjonalizmem. Polecam usługi Pana mecenasa.',
  ],
  [
    'Wojciech J.',
    true,
    'Pan Jerzy cechuje się dużym profesjonalizmem i zaangażowaniem. Potrafił właściwie przeanalizować i ocenić przekazane materiały. Zlecenie zostało zrealizowane terminowo i profesjonalnie, a efekty współpracy są zaskakująco dobre.',
  ],
  [
    'Danuta P.',
    true,
    'Polecam usługi Pana Mecenasa Wyszyńskiego. Profesjonalna obsługa, zawsze udziela wyczerpująco odpowiedzi na zadane pytania. Zawsze miły dla klienta. POLECAM',
  ],
  [
    'Tomasz K.',
    true,
    'Pełny profesjonalizm, rzetelny, ogromna wiedza i bardzo dobry kontakt, serdecznie polecam Pan Jerzego jako adwokata !',
  ],
  [
    'Przemko',
    false,
    'Zaufałem Panu Jerzemu i warto było, przeprowadził sprawę zadłużenia po moim Tacie, firma która domagała się spłaty zadłużenia (powiększonego o koszta i odsetki 30 krotnie…) Przegrała sprawę. Polecam kancelarię.',
  ],
]

describe('opinie startowe', () => {
  it('to dokładnie 5 opinii z treścią 1:1, w tym 4 widoczne', () => {
    expect(reviewsSeed.map(({ author, visible, text }) => [author, visible, text])).toEqual(
      expected,
    )
    expect(reviewsSeed.filter(({ visible }) => visible)).toHaveLength(4)
    expect(reviewsSeed.every(({ rating }) => rating === 5)).toBe(true)
  })

  it('mają unikalne klucze i tożsamość', () => {
    expect(new Set(reviewsSeed.map(({ seedKey }) => seedKey)).size).toBe(5)
    expect(new Set(reviewsSeed.map(reviewIdentity)).size).toBe(5)
  })
})
