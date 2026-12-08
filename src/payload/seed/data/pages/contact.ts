import { paragraph, richText } from '../../lexical'

export const contactPageSeed = {
  title: 'Kontakt',
  slug: 'kontakt',
  meta: { title: 'Kontakt – Kancelaria Radcy Prawnego, Katowice' },
  type: 'standard',
  showContactSection: true,
  pageHeader: {
    lead: richText(
      paragraph(
        'Zadzwoń, napisz albo od razu ',
        { text: 'zarezerwuj termin konsultacji', href: '/umow-spotkanie' },
        '. Odpowiadam w dni robocze.',
      ),
    ),
  },
  layout: [],
}
