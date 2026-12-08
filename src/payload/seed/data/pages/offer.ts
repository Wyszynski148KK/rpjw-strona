import { list, paragraph, richText } from '../../lexical'
import { internalLink } from '../links'

const bookLink = internalLink('Umów spotkanie', 'pages', 'umow-spotkanie')
const quoteLink = internalLink('Zapytaj o wycenę', 'pages', 'kontakt')

export const offerPageSeed = {
  title: 'Oferta',
  slug: 'oferta',
  meta: { title: 'Oferta i formy współpracy – Kancelaria Jerzy Wyszyński' },
  type: 'standard',
  pageHeader: {
    eyebrow: 'Formy współpracy',
    lead: richText(
      paragraph(
        'Możesz zacząć od jednorazowej konsultacji, zlecić analizę dokumentów albo powierzyć mi prowadzenie całej sprawy. Zasady współpracy ustalamy jasno, zanim zaczniemy.',
      ),
    ),
  },
  layout: [
    {
      blockType: 'cards',
      source: 'custom',
      items: [
        {
          icon: 'map-pin',
          title: 'Konsultacja w kancelarii',
          text: 'osoby, które wolą porozmawiać osobiście i przynieść dokumenty.',
          points: [
            { text: 'Spotkanie w Katowicach, {ulica}' },
            { text: 'Wstępna ocena sprawy i dokumentów' },
            { text: 'Omówienie możliwych kroków i kosztów' },
          ],
          note: '{cena-brutto} ({cena-netto}) / 60 min',
          link: bookLink,
        },
        {
          icon: 'video',
          title: 'Konsultacja online (Google Meet)',
          text: 'osoby spoza Katowic lub ceniące wygodę rozmowy z domu.',
          points: [
            { text: 'Rozmowa wideo przez Google Meet' },
            { text: 'Możliwość przesłania dokumentów przed spotkaniem' },
            { text: 'Omówienie możliwych kroków i kosztów' },
          ],
          note: '{cena-brutto} ({cena-netto}) / 60 min',
          link: bookLink,
        },
        {
          icon: 'umowy',
          title: 'Analiza dokumentów i opinia prawna',
          text: 'osoby i firmy, które potrzebują pisemnej oceny umowy lub sytuacji.',
          points: [
            { text: 'Dokładna analiza przesłanych dokumentów' },
            { text: 'Pisemna opinia z oceną ryzyk' },
            { text: 'Rekomendacje dalszego działania' },
          ],
          note: 'ustalane po zapoznaniu się z zakresem',
          link: quoteLink,
        },
        {
          icon: 'pen',
          title: 'Prowadzenie sprawy sądowej',
          text: 'osoby, które potrzebują pełnomocnika w postępowaniu sądowym lub egzekucyjnym.',
          points: [
            { text: 'Przygotowanie pism procesowych' },
            { text: 'Reprezentacja na rozprawach' },
            { text: 'Bieżące informowanie o etapach sprawy' },
          ],
          note: 'ustalane indywidualnie po analizie sprawy',
          link: quoteLink,
        },
        {
          icon: 'zakladanie-i-obsluga-spolek',
          title: 'Stała obsługa prawna firm',
          text: 'małe firmy i spółki, które chcą mieć prawnika „pod ręką”.',
          points: [
            { text: 'Bieżące konsultacje i opiniowanie umów' },
            { text: 'Sprawy korporacyjne i zmiany w KRS' },
            { text: 'Stały kontakt mailowy i telefoniczny' },
          ],
          note: 'abonament ustalany indywidualnie',
          link: quoteLink,
        },
      ],
    },
    {
      blockType: 'text',
      variant: 'plain',
      background: 'dark',
      eyebrow: 'Płatności',
      heading: 'Jak wygląda płatność',
      content: richText(
        paragraph(
          'Za konsultację płacisz przy rezerwacji terminu, bezpiecznie przez operatora płatności Stripe. Potwierdzenie dostajesz od razu na e-mail.',
        ),
        list('bullet', [['BLIK'], ['Przelewy24'], ['Karta płatnicza']]),
        list('number', [
          [
            { text: 'Wybierasz termin i rodzaj konsultacji', bold: true },
            'linebreak',
            'Online przez Google Meet lub w kancelarii.',
          ],
          [
            { text: 'Płacisz BLIK-iem, Przelewy24 lub kartą', bold: true },
            'linebreak',
            'Termin jest zarezerwowany po zaksięgowaniu płatności.',
          ],
          [
            { text: 'Dostajesz potwierdzenie i fakturę', bold: true },
            'linebreak',
            'Zmiana terminu i zwroty – zgodnie z ',
            { text: 'regulaminem', href: '/regulamin' },
            '.',
          ],
        ]),
      ),
    },
    {
      blockType: 'cta',
      variant: 'dark',
      heading: 'Porozmawiajmy o Twojej sprawie',
      text: 'Nie wiesz, którą formę wybrać? Zacznij od konsultacji – po niej zaproponuję dalsze kroki.',
      buttons: [bookLink, quoteLink],
    },
  ],
}
