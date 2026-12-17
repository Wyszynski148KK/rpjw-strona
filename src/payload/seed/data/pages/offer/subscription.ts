import { columns, row } from './flatRates'
import { paragraph, richText } from '../../../lexical'

export const subscriptionSeed = {
  blockType: 'priceTables',
  anchor: 'abonament',
  background: 'dark',
  eyebrow: 'Abonament',
  heading: 'Stała pomoc prawna w miesięcznym pakiecie',
  subtitle:
    'Usługa przeznaczona dla konsumentów i przedsiębiorców. Płacisz stałą kwotę co miesiąc i w ramach pakietu godzin możesz zwracać się do mnie z bieżącymi sprawami.',
  tables: [
    {
      columns: columns(
        'Pakiet',
        'Godziny w miesiącu',
        'Stawka brutto za godzinę',
        'Miesięcznie brutto',
        'Miesięcznie netto',
      ),
      rows: [
        row('Brązowy', '3 h', '270,60 zł', '811,80 zł', '660 zł'),
        row('Srebrny', '8 h', '246 zł', '1 968 zł', '1 600 zł'),
        row('Złoty', '15 h', '221,40 zł', '3 321 zł', '2 700 zł'),
        {
          ...row('Platynowy', 'powyżej 15 h'),
          note: 'W razie większych potrzeb ustalimy pakiet indywidualnie.',
        },
      ],
    },
  ],
  highlights: [
    { label: 'Srebrny:', value: '9,1% taniej' },
    { label: 'Złoty:', value: '18,2% taniej' },
  ],
  infoBox: {
    heading: 'Co, jeśli godziny w pakiecie się skończą?',
    text: 'Zanim przekroczę liczbę godzin w pakiecie, kontaktuję się z Tobą. To Ty decydujesz, co dalej:',
    options: [
      {
        text: 'Kontynuuję pracę w tym miesiącu według standardowej stawki 295,20 zł brutto (240 zł netto) za godzinę.',
      },
      {
        text: 'Wstrzymuję pracę do początku kolejnego miesiąca lub innego okresu rozliczeniowego.',
      },
    ],
    note: 'Jeżeli wstrzymanie działań groziłoby Ci szkodą, a nie będę mógł się z Tobą skontaktować, podejmę niezbędne czynności, żeby tej szkodzie zapobiec.',
    example: richText(
      paragraph(
        { text: 'Przykład:', bold: true },
        ' wypada ostatni dzień na złożenie sprzeciwu od nakazu zapłaty w e-sądzie, a Ty nie odbierasz telefonu ani nie odpowiadasz na moją wiadomość e-mail.',
      ),
    ),
  },
}
