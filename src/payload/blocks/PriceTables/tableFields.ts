import type { Field } from 'payload'

const rowLabel = { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' }

export const priceTableFields: Field[] = [
  { name: 'heading', label: 'Nagłówek tabeli (H3, opcjonalnie)', type: 'text' },
  {
    name: 'columns',
    label: 'Kolumny',
    labels: { singular: 'kolumnę', plural: 'kolumny' },
    type: 'array',
    minRows: 2,
    maxRows: 6,
    admin: {
      description: 'Pierwsza kolumna to nazwy wierszy, kolejne to kwoty.',
      components: rowLabel,
    },
    fields: [{ name: 'label', label: 'Nagłówek kolumny', type: 'text', required: true }],
  },
  {
    name: 'rows',
    label: 'Wiersze',
    labels: { singular: 'wiersz', plural: 'wiersze' },
    type: 'array',
    admin: { components: rowLabel },
    fields: [
      { name: 'label', label: 'Nazwa wiersza', type: 'text', required: true },
      {
        name: 'values',
        label: 'Wartości',
        labels: { singular: 'wartość', plural: 'wartości' },
        type: 'array',
        admin: { description: 'Kolejno dla kolumn od drugiej.' },
        fields: [{ name: 'value', label: 'Wartość', type: 'text', required: true }],
      },
      {
        name: 'note',
        label: 'Tekst w pozostałych kolumnach (opcjonalnie)',
        type: 'text',
        admin: { description: 'Zajmie miejsce kolumn, dla których nie wpisano wartości.' },
      },
    ],
  },
  { name: 'footnote', label: 'Przypis pod tabelą', type: 'textarea' },
]

export const priceListFields: Field[] = [
  { name: 'heading', label: 'Nagłówek listy (H3, opcjonalnie)', type: 'text' },
  {
    name: 'items',
    label: 'Pozycje',
    labels: { singular: 'pozycję', plural: 'pozycje' },
    type: 'array',
    admin: { components: rowLabel },
    fields: [
      { name: 'title', label: 'Pogrubiony początek (opcjonalnie)', type: 'text' },
      { name: 'text', label: 'Opis', type: 'textarea', required: true },
      {
        type: 'row',
        fields: [
          { name: 'price', label: 'Cena', type: 'text', required: true, admin: { width: '50%' } },
          { name: 'priceNote', label: 'Pod ceną', type: 'text', admin: { width: '50%' } },
        ],
      },
    ],
  },
  { name: 'footnote', label: 'Tekst pod listą', type: 'textarea' },
]
