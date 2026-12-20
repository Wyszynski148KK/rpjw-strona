import { defaultTitleTemplate } from '@/lib/seo/titles'
import { anyone, isAdmin } from '@/payload/access'
import { validateContainerId, validateMeasurementId } from '@/payload/fields/analyticsIds'
import { mapEmbedUrlField } from '@/payload/fields/mapEmbedUrl'
import { revalidateGlobal } from '@/payload/hooks/revalidatePage'

import { aiVisibilityTab } from './aiVisibilityTab'
import { reviewsTab } from './reviewsTab'

import type { GlobalConfig } from 'payload'

const optionalUrl = (value: unknown) =>
  !value || (typeof value === 'string' && /^https:\/\/\S+$/.test(value))
    ? true
    : 'Wklej pełny adres zaczynający się od https://'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Ustawienia globalne',
  admin: {
    group: 'System',
    description:
      'Dane kancelarii widoczne w wielu miejscach strony (nagłówek, stopka, kontakt, przyciski). Zmiana tutaj aktualizuje całą stronę.',
  },
  access: {
    read: anyone,
    update: isAdmin,
  },
  hooks: {
    afterChange: [revalidateGlobal('site-settings')],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Dane kancelarii',
          fields: [
            { name: 'officeName', label: 'Nazwa kancelarii', type: 'text', required: true },
            {
              name: 'address',
              label: 'Adres',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'street',
                      label: 'Ulica i numer',
                      type: 'text',
                      required: true,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'postalCode',
                      label: 'Kod pocztowy',
                      type: 'text',
                      required: true,
                      admin: { width: '20%' },
                    },
                    {
                      name: 'city',
                      label: 'Miasto',
                      type: 'text',
                      required: true,
                      admin: { width: '30%' },
                    },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'phone',
                  label: 'Telefon',
                  type: 'text',
                  required: true,
                  admin: {
                    width: '50%',
                    description: 'Z numerem kierunkowym, np. +48 531 455 995.',
                  },
                },
                {
                  name: 'email',
                  label: 'E-mail',
                  type: 'email',
                  required: true,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'secretariatHours',
              label: 'Godziny sekretariatu',
              type: 'text',
              admin: { description: 'Pełne zdanie, np. „Sekretariat czynny w godz. 9:00–13:30”.' },
            },
            {
              name: 'meetingHours',
              label: 'Godziny spotkań',
              type: 'text',
              admin: {
                description:
                  'Pełne zdanie, np. „Spotkania (online i stacjonarne): pon.–sob., godz. 15:30–21:30”.',
              },
            },
            {
              name: 'replyTime',
              label: 'Czas odpowiedzi na wiadomości',
              type: 'text',
              admin: {
                description:
                  'Pełne zdanie wysyłane w potwierdzeniu do osoby, która napisała przez formularz, np. „Odpowiem w ciągu jednego dnia roboczego na adres e-mail podany w formularzu.”.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'consultationPriceGross',
                  label: 'Cena konsultacji brutto',
                  type: 'text',
                  admin: { width: '50%', description: 'Tekst, np. „369 – 615 zł brutto”.' },
                },
                {
                  name: 'consultationPriceNet',
                  label: 'Cena konsultacji netto',
                  type: 'text',
                  admin: { width: '50%', description: 'Tekst, np. „300–500 zł netto”.' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'nip', label: 'NIP', type: 'text', admin: { width: '50%' } },
                {
                  name: 'registryNumber',
                  label: 'Nr wpisu na listę radców prawnych',
                  type: 'text',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'mapCoordinates',
              label: 'Współrzędne na mapie',
              type: 'group',
              admin: {
                description:
                  'Do mapy na stronie Kontakt i danych dla Google. Odczytasz je z Map Google (prawy przycisk na pinezce).',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'latitude',
                      label: 'Szerokość geograficzna',
                      type: 'number',
                      admin: { width: '50%', step: 0.000001 },
                    },
                    {
                      name: 'longitude',
                      label: 'Długość geograficzna',
                      type: 'number',
                      admin: { width: '50%', step: 0.000001 },
                    },
                  ],
                },
              ],
            },
            mapEmbedUrlField,
          ],
        },
        {
          label: 'Logo i media społecznościowe',
          fields: [
            { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
            { name: 'facebookUrl', label: 'Facebook', type: 'text', validate: optionalUrl },
            { name: 'linkedinUrl', label: 'LinkedIn', type: 'text', validate: optionalUrl },
            {
              type: 'row',
              fields: [
                {
                  name: 'showKirpLogo',
                  label: 'Pokaż logo KIRP w stopce',
                  type: 'checkbox',
                  defaultValue: true,
                  admin: {
                    width: '50%',
                    description: 'Logo Krajowej Izby Radców Prawnych przy danych kancelarii.',
                  },
                },
                {
                  name: 'kirpUrl',
                  label: 'Link logo KIRP',
                  type: 'text',
                  defaultValue: 'https://kirp.pl',
                  validate: optionalUrl,
                  admin: {
                    width: '50%',
                    description:
                      'Otwiera się w nowej karcie. Zostaw puste, aby logo nie było linkiem.',
                    condition: (data) => data?.showKirpLogo !== false,
                  },
                },
              ],
            },
          ],
        },
        reviewsTab,
        {
          label: 'Domyślne SEO',
          fields: [
            {
              name: 'defaultSeo',
              label: 'Domyślne SEO',
              type: 'group',
              fields: [
                {
                  name: 'titleTemplate',
                  label: 'Szablon tytułu',
                  type: 'text',
                  defaultValue: defaultTitleTemplate,
                  admin: {
                    description:
                      'W miejsce %s wstawi się tytuł strony. Gdy całość przekracza 60 znaków, końcówka skraca się sama.',
                  },
                },
                {
                  name: 'description',
                  label: 'Domyślny opis',
                  type: 'textarea',
                  admin: {
                    description: 'Używany, gdy strona nie ma własnego opisu. Do 155 znaków.',
                  },
                },
                {
                  name: 'ogImage',
                  label: 'Domyślny obrazek OG',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description:
                      'Obrazek 1200 × 630 px pokazywany przy udostępnianiu strony. Puste = grafika z tytułem strony tworzona automatycznie.',
                  },
                },
              ],
            },
          ],
        },
        aiVisibilityTab,
        {
          label: 'Analityka i AI',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'ga4Id',
                  label: 'Identyfikator GA4',
                  type: 'text',
                  validate: validateMeasurementId,
                  admin: {
                    width: '50%',
                    placeholder: 'G-XXXXXXXXXX',
                    description:
                      'Zostaw puste, gdy używasz GTM. Działa tylko bez GTM, po zgodzie na cookies.',
                  },
                },
                {
                  name: 'gtmId',
                  label: 'Identyfikator GTM',
                  type: 'text',
                  validate: validateContainerId,
                  admin: {
                    width: '50%',
                    placeholder: 'GTM-XXXXXXX',
                    description:
                      'Uruchamiany tylko na stronie produkcyjnej, dopiero po zgodzie na cookies.',
                  },
                },
              ],
            },
            {
              name: 'aiEnabled',
              label: 'Asystent AI włączony',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description:
                  'Wyłączenie ukrywa przyciski asystenta AI w całym panelu. Po zapisaniu odśwież stronę panelu (F5).',
              },
            },
          ],
        },
      ],
    },
  ],
}
