import { priceListFields, priceTableFields } from './tableFields'
import { anchorField } from '../shared/anchorField'
import { eyebrowField } from '../shared/eyebrowField'
import { simpleRichTextEditor } from '../shared/richTextEditor'

import type { Block } from 'payload'

const rowLabel = { RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls' }

export const PriceTablesBlock: Block = {
  slug: 'priceTables',
  interfaceName: 'PriceTablesBlock',
  labels: { singular: 'Cennik', plural: 'Cenniki' },
  imageAltText: 'Tabela stawek, lista przykładowych cen i ramka z wyjaśnieniem',
  fields: [
    {
      name: 'background',
      label: 'Tło',
      type: 'select',
      required: true,
      defaultValue: 'white',
      options: [
        { label: 'Białe', value: 'white' },
        { label: 'Ciemne', value: 'dark' },
      ],
    },
    eyebrowField(),
    { name: 'heading', label: 'Nagłówek (H2)', type: 'text' },
    { name: 'subtitle', label: 'Podtytuł', type: 'textarea' },
    {
      name: 'tables',
      label: 'Tabele',
      labels: { singular: 'tabelę', plural: 'tabele' },
      type: 'array',
      maxRows: 2,
      admin: { components: rowLabel },
      fields: priceTableFields,
    },
    {
      name: 'priceList',
      label: 'Lista stawek (obok tabeli)',
      type: 'group',
      fields: priceListFields,
    },
    {
      name: 'highlights',
      label: 'Wyróżnione informacje pod tabelą',
      labels: { singular: 'informację', plural: 'informacje' },
      type: 'array',
      admin: { description: 'Np. „Srebrny:” i „9,1% taniej”.', components: rowLabel },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              label: 'Etykieta',
              type: 'text',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'value',
              label: 'Wartość (pogrubiona)',
              type: 'text',
              required: true,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'infoBox',
      label: 'Ramka z wyjaśnieniem (opcjonalnie)',
      type: 'group',
      fields: [
        { name: 'heading', label: 'Nagłówek (H3)', type: 'text' },
        { name: 'text', label: 'Tekst wprowadzający', type: 'textarea' },
        {
          name: 'options',
          label: 'Opcje do wyboru',
          labels: { singular: 'opcję', plural: 'opcje' },
          type: 'array',
          admin: { description: 'Oznaczane kolejno literami a, b, c.', components: rowLabel },
          fields: [{ name: 'text', label: 'Treść opcji', type: 'textarea', required: true }],
        },
        { name: 'note', label: 'Uwaga pod opcjami', type: 'textarea' },
        { name: 'example', label: 'Przykład', type: 'richText', editor: simpleRichTextEditor },
      ],
    },
    anchorField(),
  ],
}
