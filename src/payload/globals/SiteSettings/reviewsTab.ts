import {
  defaultReviewLimit,
  defaultReviewsEyebrow,
  defaultReviewsHeading,
  maxReviewLimit,
  minReviewLimit,
} from '@/config/reviews'
import { validateOptionalUrl } from '@/payload/collections/Reviews/validators'

import type { Tab } from 'payload'

export const reviewsTab: Tab = {
  label: 'Opinie Google',
  description:
    'Te same ustawienia znajdziesz nad listą opinii: Treści → Opinie Google. Opinie dodajesz tam ręcznie.',
  fields: [
    {
      name: 'googleProfileUrl',
      label: 'Link do wizytówki (Zobacz wszystkie opinie)',
      type: 'text',
      validate: validateOptionalUrl,
      admin: {
        placeholder: 'https://g.page/…',
        description:
          'Link do wizytówki kancelarii w Mapach Google. Używany przy opiniach i w danych dla Google.',
      },
    },
    {
      name: 'reviews',
      label: 'Sekcja opinii',
      type: 'group',
      fields: [
        {
          name: 'writeReviewUrl',
          label: 'Link „Wystaw opinię”',
          type: 'text',
          validate: validateOptionalUrl,
          admin: {
            placeholder: 'https://g.page/r/…/review',
            description: 'Skopiuj z Profilu Firmy w Google: Poproś o opinie.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'showOnHome',
              label: 'Pokazuj na stronie głównej',
              type: 'checkbox',
              defaultValue: true,
              admin: { width: '33%' },
            },
            {
              name: 'showOnAbout',
              label: 'Pokazuj na stronie „O mnie”',
              type: 'checkbox',
              defaultValue: false,
              admin: { width: '33%' },
            },
            {
              name: 'showOnContact',
              label: 'Pokazuj na stronie „Kontakt”',
              type: 'checkbox',
              defaultValue: false,
              admin: { width: '33%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'limit',
              label: 'Liczba opinii na stronie',
              type: 'number',
              min: minReviewLimit,
              max: maxReviewLimit,
              defaultValue: defaultReviewLimit,
              admin: { width: '33%', step: 1, description: 'Od 3 do 6.' },
            },
            {
              name: 'averageRating',
              label: 'Średnia ocena w Google',
              type: 'number',
              min: 1,
              max: 5,
              admin: { width: '33%', step: 0.1, description: 'Puste = nie jest pokazywana.' },
            },
            {
              name: 'reviewCount',
              label: 'Liczba opinii w Google',
              type: 'number',
              min: 1,
              admin: { width: '33%', step: 1, description: 'Puste = nie jest pokazywana.' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'eyebrow',
              label: 'Nadtytuł sekcji',
              type: 'text',
              defaultValue: defaultReviewsEyebrow,
              admin: { width: '50%' },
            },
            {
              name: 'heading',
              label: 'Nagłówek sekcji',
              type: 'text',
              defaultValue: defaultReviewsHeading,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
  ],
}
