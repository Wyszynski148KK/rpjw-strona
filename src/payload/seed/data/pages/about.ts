import { paragraph, richText } from '../../lexical'
import { internalLink, pathLink } from '../links'

export const aboutPageSeed = {
  title: 'O mnie',
  slug: 'o-mnie',
  meta: { title: 'O mnie – radca prawny Jerzy Wyszyński, Katowice' },
  type: 'standard',
  needsReview: true,
  pageHeader: {
    heading: 'Radca prawny Jerzy Wyszyński',
    eyebrow: 'O mnie',
    lead: richText(
      paragraph(
        'Nazywam się Jerzy Wyszyński i jestem radcą prawnym, prowadzę kancelarię w centrum Katowic. Aplikację radcowską ukończyłem w 2018 r., a egzamin zawodowy zdałem z wynikiem bardzo dobrym. Od tego czasu pomagam konsumentom i przedsiębiorcom w sporach z bankami, firmami windykacyjnymi i pożyczkowymi oraz biurami informacji gospodarczej (m.in. KRD i BIG InfoMonitor). Reprezentuję klientów także w sprawach egzekucyjnych, zarówno komorniczych, jak i administracyjnych. Prowadzę też sprawy rodzinne, spadkowe, gospodarcze i karne.',
      ),
      paragraph(
        'Od pierwszej rozmowy mówię wprost, jak oceniam sytuację i jakie są możliwe kroki, a zasady współpracy i wynagrodzenia ustalamy z góry. Wyjaśniam prawo zrozumiałym językiem, bez prawniczego żargonu.',
      ),
    ),
  },
  layout: [
    {
      blockType: 'cards',
      source: 'custom',
      eyebrow: 'Wartości',
      heading: 'Jak pracuję',
      items: [
        {
          icon: 'check',
          title: 'Konkret',
          text: 'Mówię, jak oceniam sprawę, jakie są możliwe kroki i ile to może kosztować – bez owijania w bawełnę.',
        },
        {
          icon: 'message',
          title: 'Zrozumiały język',
          text: 'Tłumaczę przepisy i pisma z sądu tak, żebyś wiedział, co się dzieje i dlaczego.',
        },
        {
          icon: 'time',
          title: 'Dostępność',
          text: 'Odbieram telefony w godzinach pracy, odpowiadam na maile i informuję o każdym ważnym etapie.',
        },
        {
          icon: 'lock',
          title: 'Poufność',
          text: 'Wszystko, co mi powiesz, objęte jest tajemnicą zawodową radcy prawnego.',
        },
      ],
    },
    {
      blockType: 'cta',
      variant: 'dark',
      heading: 'Porozmawiajmy o Twojej sprawie',
      text: 'Konsultacja online lub w kancelarii – termin wybierasz samodzielnie.',
      buttons: [
        internalLink('Umów spotkanie', 'pages', 'umow-spotkanie'),
        pathLink('Zobacz specjalizacje', '/specjalizacje'),
      ],
    },
  ],
}
