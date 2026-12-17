import { anchorLink, bookOnlineLink } from './links'
import { paragraph, richText } from '../../../lexical'

export const offerPageHeaderSeed = {
  heading: 'Zasady rozliczeń i przykładowe ceny',
  eyebrow: 'Oferta i ceny',
  lead: richText(
    paragraph(
      'Koszt poznasz, zanim zacznę pracę. Na tej stronie znajdziesz ceny porady prawnej, formy wynagrodzenia, przykładowe stawki i to, jak krok po kroku wygląda współpraca ze mną. Bez ukrytych kosztów.',
    ),
  ),
  buttons: [bookOnlineLink, anchorLink('Jak wygląda współpraca', 'wspolpraca')],
  priceCard: {
    label: 'Pierwsza konsultacja',
    rows: [
      {
        name: 'Porada prawna',
        detail: 'do 1 godziny',
        price: '355 zł brutto',
        priceNote: '288,62 zł netto',
      },
      {
        name: 'Porada prawna premium',
        detail:
          'do 3 godzin, z analizą dokumentów przed spotkaniem; wliczona w wynagrodzenie za prowadzenie sprawy',
        price: '615 zł brutto',
        priceNote: '500 zł netto',
      },
    ],
    points: [
      { text: 'Online, w kancelarii lub w dogodnym dla Ciebie miejscu, pon.–sob., 15:30–21:30.' },
      {
        text: 'Płatność przy rezerwacji: karta, Apple Pay, Google Pay, BLIK, Przelewy24 lub przelew.',
      },
    ],
    link: anchorLink('Porównaj oba warianty →', 'porada'),
  },
}
