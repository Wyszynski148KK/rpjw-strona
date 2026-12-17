import { render, screen, within } from '@testing-library/react'

import { PriceTablesBlock } from './PriceTablesBlock'
import { blockDataFixture } from '../../../../tests/fixtures/blockData'

import type { BlockOf } from '@/types/blocks'

function renderBlock(block: BlockOf<'priceTables'>) {
  return render(
    <PriceTablesBlock block={block} data={blockDataFixture} isFirst={false} headingId="blok-4" />,
  )
}

describe('PriceTablesBlock', () => {
  it('tabela z nagłówkami kolumn i wierszy oraz lista stawek', () => {
    renderBlock({
      blockType: 'priceTables',
      background: 'white',
      heading: 'Przykładowe stawki ryczałtowe',
      tables: [
        {
          heading: 'Prowadzenie sprawy w jednej instancji',
          columns: [{ label: 'Wartość przedmiotu sprawy' }, { label: 'Brutto, od' }],
          rows: [{ label: 'do 500 zł', values: [{ value: '110,70 zł' }] }],
          footnote: 'Kwoty minimalne.',
        },
      ],
      priceList: {
        heading: 'Inne przykładowe stawki',
        items: [
          { title: 'Rozliczenie z bankiem.', text: 'Opis usługi.', price: '1 845 zł brutto' },
        ],
        footnote: 'Wycenę dostaniesz przed podjęciem czynności.',
      },
      infoBox: {},
    })
    const region = screen.getByRole('region', { name: /Prowadzenie sprawy/ })
    expect(region).toHaveAttribute('tabindex', '0')
    const table = within(region).getByRole('table')
    expect(within(table).getAllByRole('columnheader')).toHaveLength(2)
    expect(within(table).getByRole('rowheader')).toHaveTextContent('do 500 zł')
    expect(within(table).getByRole('cell')).toHaveTextContent('110,70 zł')
    expect(screen.getByText('Kwoty minimalne.')).toBeInTheDocument()
    expect(screen.getByText('Rozliczenie z bankiem.').tagName).toBe('STRONG')
    expect(screen.getByText('1 845 zł brutto')).toBeInTheDocument()
  })

  it('wiersz z opisem zajmuje brakujące kolumny, a ramka ma opcje a i b', () => {
    renderBlock({
      blockType: 'priceTables',
      background: 'dark',
      heading: 'Abonament',
      tables: [
        {
          columns: [{ label: 'Pakiet' }, { label: 'Godziny' }, { label: 'Brutto' }],
          rows: [
            { label: 'Platynowy', values: [{ value: 'powyżej 15 h' }], note: 'Indywidualnie.' },
          ],
        },
      ],
      priceList: {},
      highlights: [{ label: 'Srebrny:', value: '9,1% taniej' }],
      infoBox: {
        heading: 'Co, jeśli godziny się skończą?',
        options: [{ text: 'Kontynuuję pracę.' }, { text: 'Wstrzymuję pracę.' }],
      },
    })
    expect(screen.getByText('Indywidualnie.')).toHaveAttribute('colspan', '1')
    expect(screen.getByText('9,1% taniej').tagName).toBe('STRONG')
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Co, jeśli godziny')
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toContain(
      'aKontynuuję pracę.',
    )
  })
})
