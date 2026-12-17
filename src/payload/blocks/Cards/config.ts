import { settingsTokensHelp } from '@/lib/utils/settingsTokens'
import { linkField } from '@/payload/fields/link'

import { anchorField } from '../shared/anchorField'
import { eyebrowField } from '../shared/eyebrowField'
import { iconField } from '../shared/iconField'

import type { Block } from 'payload'

const isLetters = (_: unknown, siblingData: { source?: string }) =>
  siblingData?.source === 'letters'
const hasOwnItems = (_: unknown, siblingData: { source?: string }) =>
  ['letters', 'principles', 'steps', 'custom'].includes(siblingData?.source ?? '')
const isAutomatic = (_: unknown, siblingData: { source?: string }) =>
  ['specializations', 'latestPosts'].includes(siblingData?.source ?? '')

export const CardsBlock: Block = {
  slug: 'cards',
  interfaceName: 'CardsBlock',
  labels: { singular: 'Karty', plural: 'Karty' },
  imageAltText: 'Siatka kart: pisma, zasady, specjalizacje, kroki, wpisy lub własne karty',
  fields: [
    {
      name: 'source',
      label: 'Źródło kart',
      type: 'select',
      required: true,
      defaultValue: 'custom',
      options: [
        { label: 'Pisma („Otrzymałeś jedno z tych pism?”)', value: 'letters' },
        { label: 'Zasady współpracy', value: 'principles' },
        { label: 'Specjalizacje (automatycznie)', value: 'specializations' },
        { label: 'Kroki', value: 'steps' },
        { label: 'Najnowsze wpisy (automatycznie)', value: 'latestPosts' },
        { label: 'Własne karty', value: 'custom' },
      ],
      admin: {
        description:
          'Specjalizacje i najnowsze wpisy pobierają się same z panelu. W pozostałych wariantach karty wpisujesz poniżej.',
      },
    },
    eyebrowField(),
    {
      name: 'heading',
      label: 'Nagłówek (H2)',
      type: 'text',
    },
    {
      name: 'subtitle',
      label: 'Podtytuł',
      type: 'textarea',
    },
    {
      name: 'items',
      label: 'Karty',
      labels: { singular: 'kartę', plural: 'karty' },
      type: 'array',
      admin: {
        condition: hasOwnItems,
        description: settingsTokensHelp,
        components: {
          RowLabel: '/components/admin/ArrayRowControls#ArrayRowControls',
        },
      },
      fields: [
        iconField(),
        {
          name: 'title',
          label: 'Tytuł',
          type: 'text',
          required: true,
        },
        {
          name: 'text',
          label: 'Tekst',
          type: 'textarea',
        },
        {
          name: 'points',
          label: 'Lista punktów (opcjonalnie)',
          labels: { singular: 'punkt', plural: 'punkty' },
          type: 'array',
          fields: [{ name: 'text', label: 'Punkt', type: 'text', required: true }],
        },
        {
          name: 'note',
          label: 'Dopisek',
          type: 'text',
          admin: { description: 'Mały tekst pod kartą, np. cena netto lub wynagrodzenie.' },
        },
        linkField({ name: 'link', label: 'Link karty (opcjonalnie)' }),
      ],
    },
    {
      type: 'collapsible',
      label: 'Pilna sprawa (tylko dla „Pisma”)',
      admin: { condition: isLetters },
      fields: [
        {
          name: 'urgentHighlight',
          label: 'Wyróżniony początek',
          type: 'text',
          admin: { description: 'Np. „Nie czekaj.”' },
        },
        {
          name: 'urgentText',
          label: 'Tekst pilny',
          type: 'text',
        },
        linkField({
          name: 'urgentButton',
          label: 'Przycisk',
          defaultLabel: 'Umów spotkanie online',
        }),
        {
          name: 'lettersNote',
          label: 'Nota pod kartą',
          type: 'textarea',
        },
      ],
    },
    {
      name: 'limit',
      label: 'Liczba elementów',
      type: 'number',
      min: 1,
      max: 24,
      admin: {
        condition: isAutomatic,
        description: 'Ile kart pokazać. Puste = wszystkie specjalizacje albo 3 najnowsze wpisy.',
      },
    },
    linkField({ name: 'showAllButton', label: 'Przycisk „Zobacz wszystkie” (opcjonalnie)' }),
    anchorField(),
  ],
}
