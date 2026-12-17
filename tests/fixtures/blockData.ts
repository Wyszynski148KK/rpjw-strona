import { layoutDataFixture } from './layoutData'

import type { BlockData, PageBlock } from '@/types/blocks'

export const blockDataFixture: BlockData = {
  site: {
    contact: layoutDataFixture.contact,
    map: { latitude: 50.26, longitude: 19.02 },
    mapEmbedUrl: 'https://www.google.com/maps/embed?pb=test',
    googleProfileUrl: null,
    tokens: {
      telefon: '500 600 700',
      email: 'biuro@example.pl',
      adres: 'ul. Testowa 1/2, 40-001 Katowice',
      ulica: 'ul. Testowa 1/2',
      administrator: 'Kancelaria Testowa',
      'cena-brutto': '369 zł brutto',
      'cena-netto': '300 zł netto',
      nazwa: 'Kancelaria Testowa',
      nip: '1234567890',
      'nr-wpisu': 'KT 1',
    },
  },
  specializations: [
    {
      id: 1,
      name: 'Spory z bankami',
      href: '/specjalizacje/spory-z-bankami',
      icon: 'spory-z-bankami',
      shortDescription: 'Kredyty i banki.',
    },
    {
      id: 2,
      name: 'Umowy',
      href: '/specjalizacje/umowy',
      icon: 'umowy',
      shortDescription: 'Umowy.',
    },
  ],
  latestPosts: [
    {
      id: 7,
      title: 'Sankcja kredytu darmowego',
      href: '/blog/sankcja-kredytu-darmowego',
      excerpt: 'Na czym polega sankcja.',
      category: 'Kredyty i banki',
      image: null,
    },
  ],
}

const pageRef = (slug: string) => ({
  relationTo: 'pages' as const,
  value: {
    id: 1,
    slug,
    title: slug,
    type: 'standard' as const,
    updatedAt: '',
    createdAt: '',
  },
})

export const internalLink = (label: string, slug: string) => ({
  type: 'internal' as const,
  label,
  reference: pageRef(slug),
})

export const heroBlockFixture: PageBlock = {
  blockType: 'hero',
  id: 'hero-1',
  eyebrow: 'Radca prawny',
  heading: 'Pomogę Ci w sprawach,',
  headingHighlight: 'zadbam o interesy',
  lead: 'Opis kancelarii.',
  primaryButton: internalLink('Umów spotkanie online', 'umow-spotkanie'),
  showPhone: true,
  showEmail: true,
  showCopyEmail: true,
}

export const faqBlockFixture: PageBlock = {
  blockType: 'faq',
  id: 'faq-1',
  eyebrow: 'FAQ',
  heading: 'Najczęstsze pytania',
  helperText: 'Zadzwoń pod {telefon} albo napisz na {email}.',
  groups: [
    {
      name: 'Koszty',
      questions: [
        {
          question: 'Ile kosztuje konsultacja?',
          answer: {
            root: {
              type: 'root',
              direction: 'ltr',
              format: '',
              indent: 0,
              version: 1,
              children: [
                {
                  type: 'paragraph',
                  version: 1,
                  children: [{ type: 'text', text: 'Cena jest znana z góry.', version: 1 }],
                },
              ],
            },
          },
        },
      ],
    },
  ],
}
