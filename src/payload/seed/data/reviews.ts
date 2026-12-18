export type ReviewSeed = {
  seedKey: string
  author: string
  rating: number
  text: string
  date: string
  visible: boolean
}

export const reviewsSeed: ReviewSeed[] = [
  {
    seedKey: 'adam-p',
    author: 'Adam P.',
    rating: 5,
    date: '2025-12-15T12:00:00.000Z',
    visible: true,
    text: 'Mecenas Wyszyński pomógł mi rozwiązać z sukcesem kilkanaście spraw. Bardzo dobry kontakt, duża fachowość. Pan Mecenas cechuje się cierpliwością, profesjonalizmem. Polecam usługi Pana mecenasa.',
  },
  {
    seedKey: 'wojciech-j',
    author: 'Wojciech J.',
    rating: 5,
    date: '2023-12-15T12:00:00.000Z',
    visible: true,
    text: 'Pan Jerzy cechuje się dużym profesjonalizmem i zaangażowaniem. Potrafił właściwie przeanalizować i ocenić przekazane materiały. Zlecenie zostało zrealizowane terminowo i profesjonalnie, a efekty współpracy są zaskakująco dobre.',
  },
  {
    seedKey: 'danuta-p',
    author: 'Danuta P.',
    rating: 5,
    date: '2024-12-15T12:00:00.000Z',
    visible: true,
    text: 'Polecam usługi Pana Mecenasa Wyszyńskiego. Profesjonalna obsługa, zawsze udziela wyczerpująco odpowiedzi na zadane pytania. Zawsze miły dla klienta. POLECAM',
  },
  {
    seedKey: 'tomasz-k',
    author: 'Tomasz K.',
    rating: 5,
    date: '2021-12-15T12:00:00.000Z',
    visible: true,
    text: 'Pełny profesjonalizm, rzetelny, ogromna wiedza i bardzo dobry kontakt, serdecznie polecam Pan Jerzego jako adwokata !',
  },
  {
    seedKey: 'przemko',
    author: 'Przemko',
    rating: 5,
    date: '2023-12-15T12:00:00.000Z',
    visible: false,
    text: 'Zaufałem Panu Jerzemu i warto było, przeprowadził sprawę zadłużenia po moim Tacie, firma która domagała się spłaty zadłużenia (powiększonego o koszta i odsetki 30 krotnie…) Przegrała sprawę. Polecam kancelarię.',
  },
]
