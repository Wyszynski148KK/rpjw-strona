const columns = (...labels: string[]) => labels.map((label) => ({ label }))
const row = (label: string, ...values: string[]) => ({
  label,
  values: values.map((value) => ({ value })),
})

export const flatRatesSeed = {
  blockType: 'priceTables',
  anchor: 'ryczalt',
  background: 'white',
  eyebrow: 'Ryczałt',
  heading: 'Przykładowe stawki ryczałtowe',
  tables: [
    {
      heading: 'Prowadzenie sprawy w jednej instancji',
      columns: columns('Wartość przedmiotu sprawy', 'Brutto, od', 'Netto, od'),
      rows: [
        row('do 500 zł', '110,70 zł', '90 zł'),
        row('500–1 500 zł', '332,10 zł', '270 zł'),
        row('1 500–5 000 zł', '1 107 zł', '900 zł'),
        row('5 000–10 000 zł', '2 214 zł', '1 800 zł'),
        row('10 000–50 000 zł', '4 428 zł', '3 600 zł'),
        row('50 000–200 000 zł', '6 642 zł', '5 400 zł'),
        row('200 000–2 000 000 zł', '13 284 zł', '10 800 zł'),
        row('2 000 000–5 000 000 zł', '18 450 zł', '15 000 zł'),
        row('powyżej 5 000 000 zł', '30 750 zł', '25 000 zł'),
      ],
      footnote:
        'Kwoty minimalne według rozporządzenia Ministra Sprawiedliwości z dnia 22 października 2015 r. w sprawie opłat za czynności radców prawnych. Przedziały obejmują górną granicę, np. „500–1 500 zł” oznacza kwotę powyżej 500 zł do 1 500 zł włącznie.',
    },
  ],
  priceList: {
    heading: 'Inne przykładowe stawki',
    items: [
      {
        text: 'Odpowiedź na wezwanie do zapłaty',
        price: '369 zł brutto',
        priceNote: '300 zł netto',
      },
      {
        title: 'Rozliczenie z bankiem i wykreślenie hipoteki, w ramach jednej usługi.',
        text: 'Rozliczenie stron po prawomocnym wyroku w sprawie frankowej lub negocjacje z bankiem po wyroku I instancji oraz wykreślenie hipoteki banku z księgi wieczystej.',
        price: '1 845 zł brutto',
        priceNote: '1 500 zł netto',
      },
      {
        text: 'Udział w rozprawie lub w czynnościach przed organami postępowania przygotowawczego, stacjonarnie (w budynku sądu lub organu) na terenie aglomeracji śląskiej, niezależnie od czasu trwania',
        price: '615 zł brutto',
        priceNote: '500 zł netto',
      },
      {
        text: 'Udział w rozprawie stacjonarnej poza aglomeracją śląską. Kwota zależy od miejsca i terminu rozprawy, złożoności sporu oraz od tego, czy zastępstwo może przejąć jeden ze stale współpracujących ze mną radców prawnych lub adwokatów.',
        price: 'wycena indywidualna',
      },
      {
        text: 'Udział w rozprawie online, niezależnie od czasu trwania',
        price: '492 zł brutto',
        priceNote: '400 zł netto',
      },
      {
        text: 'Wykonanie skanów akt w sądzie, prokuraturze, u komornika lub na Policji',
        price: '430,50 zł brutto',
        priceNote: '350 zł netto',
      },
      {
        text: 'Wniesienie apelacji i prowadzenie sprawy w II instancji',
        price: 'jak w I instancji',
      },
    ],
    footnote:
      'Wycenę każdej czynności dostaniesz przed jej podjęciem. Przy płatności nic Cię nie zaskoczy, bo nie ma ukrytych kosztów.',
  },
}

export { columns, row }
