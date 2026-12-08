import { paragraph, richText } from '../../lexical'
import { pathLink } from '../links'
import { bookingCta } from './bookingSection'

export const bookingPageSeed = {
  title: 'Umów spotkanie',
  slug: 'umow-spotkanie',
  meta: { title: 'Umów konsultację online lub w kancelarii | radca prawny Katowice' },
  type: 'standard',
  pageHeader: {
    lead: richText(
      paragraph('Wybierz rodzaj konsultacji i dogodny termin. Całość zajmie ok. 3 minuty.'),
    ),
  },
  layout: [bookingCta(pathLink('Wybierz termin', '#kalendarz'))],
}
