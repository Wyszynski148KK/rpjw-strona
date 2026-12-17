import { internalLink, pathLink } from '../../links'

export const bookOnlineLink = internalLink('Umów spotkanie online', 'pages', 'umow-spotkanie')
export const contactLink = internalLink('Inne formy kontaktu', 'pages', 'kontakt')
export const anchorLink = (label: string, anchor: string) => pathLink(label, `/oferta#${anchor}`)
