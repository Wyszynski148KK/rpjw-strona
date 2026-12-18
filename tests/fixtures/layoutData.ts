import type { LayoutData } from '@/types/layout'

export const layoutDataFixture: LayoutData = {
  contact: {
    officeName: 'Kancelaria Testowa',
    phone: '+48 500 600 700',
    email: 'biuro@example.pl',
    street: 'ul. Testowa 1/2',
    postalCode: '40-001',
    city: 'Katowice',
    secretariatHours: 'Sekretariat czynny w godz. 9:00–13:00',
    meetingHours: 'Spotkania: pon.–pt.',
    replyTime: 'Odpowiem w ciągu jednego dnia roboczego na adres e-mail podany w formularzu.',
    nip: '1234567890',
    registryNumber: 'KT 1',
  },
  navItems: [
    { href: '/', label: 'Strona główna', newTab: false, hasMegaMenu: false },
    { href: '/specjalizacje', label: 'Specjalizacje', newTab: false, hasMegaMenu: true },
    { href: '/oferta', label: 'Oferta', newTab: false, hasMegaMenu: false },
    { href: '/kontakt', label: 'Kontakt', newTab: false, hasMegaMenu: false },
  ],
  cta: { href: '/umow-spotkanie', label: 'Umów spotkanie', newTab: false },
  megaMenu: {
    text: 'Nie wiesz, która kategoria pasuje? Zadzwoń: {telefon}',
    link: { href: '/specjalizacje', label: 'Wszystkie specjalizacje →', newTab: false },
  },
  specializations: [
    { name: 'Spory z bankami', href: '/specjalizacje/spory-z-bankami', icon: 'spory-z-bankami' },
    { name: 'Umowy', href: '/specjalizacje/umowy', icon: 'umowy' },
    { name: 'Rozwody', href: '/specjalizacje/rozwody', icon: 'rozwody' },
    { name: 'Spadki', href: '/specjalizacje/spadki', icon: 'spadki' },
    { name: 'Prawo karne', href: '/specjalizacje/prawo-karne', icon: 'prawo-karne' },
  ],
  footer: {
    description: 'Opis kancelarii.',
    columns: [
      {
        heading: 'Kancelaria',
        links: [{ href: '/oferta', label: 'Oferta', newTab: false }],
      },
    ],
    legalLinks: [
      { href: '/regulamin', label: 'Regulamin', newTab: false },
      { href: '/rodo', label: 'RODO', newTab: false },
    ],
    kirpBadge: { href: 'https://kirp.pl' },
  },
  analytics: null,
}
