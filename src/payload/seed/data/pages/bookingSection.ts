import { emailLink, phoneLink } from '../links'

import type { LinkSeed } from '../links'

export function bookingCta(firstButton: LinkSeed) {
  return {
    blockType: 'cta',
    variant: 'booking',
    eyebrow: 'Rezerwacja online',
    heading: 'Umów konsultację w dogodnym terminie',
    text: 'Wybierz wolny termin w kalendarzu, opisz krótko sprawę i opłać konsultację przy rezerwacji. Potwierdzenie otrzymasz e-mailem.',
    steps: [
      {
        title: 'Rezerwacja terminu',
        text: 'Wybierz dogodny dla siebie termin i formę spotkania: online, w kancelarii albo we wskazanym przez Ciebie miejscu.',
      },
      {
        title: 'Analizuję Twoją sytuację',
        text: 'Przed spotkaniem zapoznaję się z przedstawionym przez Ciebie opisem sprawy i przesłanymi dokumentami. Na spotkaniu mogę Cię dopytać o istotne kwestie.',
      },
      {
        title: 'Plan działania i warunki współpracy',
        text: 'Na umówionym spotkaniu przedstawiam Ci możliwe rozwiązania Twojego problemu i razem ustalamy plan działania.',
      },
      {
        title: 'Prowadzę Twoją sprawę',
        text: 'Sporządzam i wnoszę pisma procesowe, reprezentuję Cię na rozprawach, informując Cię na bieżąco o nowych okolicznościach.',
      },
    ],
    tiles: [
      {
        icon: 'video',
        title: 'Online przez Google Meet',
        text: 'Z dowolnego miejsca w Polsce i za granicą.',
      },
      { icon: 'map-pin', title: 'W kancelarii w Katowicach', text: '{ulica}' },
      { icon: 'card', title: 'Płatność przy rezerwacji', text: 'BLIK, Przelewy24 lub karta.' },
      {
        icon: 'office',
        title: 'W miejscu, które wskażesz',
        text: 'Np. w siedzibie Twojej firmy lub w miejscu zgromadzenia wspólników. Indywidualna wycena.',
      },
    ],
    buttons: [firstButton, emailLink('Napisz e-mail'), phoneLink('Wolę zadzwonić')],
  }
}
