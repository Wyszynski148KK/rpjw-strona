import { siteMapPath } from '@/lib/seo/paths'

import { internalLink, pathLink } from './links'

export const siteMapLinkSeed = pathLink('Mapa strony', siteMapPath)

export const navigationSeed = {
  menuItems: [
    { ...internalLink('Strona główna', 'pages', 'strona-glowna'), showSpecializations: false },
    { ...pathLink('Specjalizacje', '/specjalizacje'), showSpecializations: true },
    { ...internalLink('Oferta', 'pages', 'oferta'), showSpecializations: false },
    { ...internalLink('O mnie', 'pages', 'o-mnie'), showSpecializations: false },
    { ...pathLink('Blog', '/blog'), showSpecializations: false },
    { ...internalLink('Kontakt', 'pages', 'kontakt'), showSpecializations: false },
  ],
  cta: internalLink('Umów spotkanie', 'pages', 'umow-spotkanie'),
  megaMenuFooterText: 'Nie wiesz, która kategoria pasuje? Zadzwoń: {telefon}',
  megaMenuLink: pathLink('Wszystkie specjalizacje →', '/specjalizacje'),
}

export const footerSeed = {
  description:
    'Kancelaria radcy prawnego w Katowicach. Pomoc w sporach z bankami i windykatorami, sprawach rodzinnych, spadkowych i firmowych – w kancelarii i online.',
  columns: [
    {
      heading: 'Kancelaria',
      links: [
        internalLink('Oferta', 'pages', 'oferta'),
        internalLink('O mnie', 'pages', 'o-mnie'),
        pathLink('Blog', '/blog'),
        internalLink('Kontakt', 'pages', 'kontakt'),
        internalLink('Umów spotkanie', 'pages', 'umow-spotkanie'),
        pathLink('Szukaj na stronie', '/szukaj'),
      ],
    },
  ],
  legalLinks: [
    internalLink('Regulamin', 'pages', 'regulamin'),
    internalLink('Polityka prywatności', 'pages', 'polityka-prywatnosci'),
    internalLink('Polityka cookies', 'pages', 'polityka-cookies'),
    internalLink('RODO', 'pages', 'rodo'),
    siteMapLinkSeed,
  ],
}
