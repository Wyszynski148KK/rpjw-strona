import type { AccountAccessData } from './accountAccess'
import type { InquiryAutoReplyData } from './inquiryAutoReply'
import type { InquiryNotificationData } from './inquiryNotification'
import type { OfficeContact } from '@/types/layout'

export const officeContactSample: OfficeContact = {
  officeName: 'Kancelaria Radcy Prawnego Jerzy Wyszyński',
  phone: '+48 531 455 995',
  email: 'j.wyszynski@rpjw.pl',
  street: 'ul. Marii Skłodowskiej-Curie 25/4',
  postalCode: '40-058',
  city: 'Katowice',
  secretariatHours: 'Sekretariat czynny w godz. 9:00–13:30',
  meetingHours: 'Spotkania (online i stacjonarne): pon.–sob., godz. 15:30–21:30',
  replyTime: 'Odpowiem w ciągu jednego dnia roboczego na adres e-mail podany w formularzu.',
  nip: null,
  registryNumber: null,
}

export const longMessageSample = [
  'Dzień dobry,',
  '',
  'w marcu otrzymałem nakaz zapłaty z sądu elektronicznego w Lublinie dotyczący pożyczki sprzed sześciu lat. Nie pamiętam tej umowy, a firma windykacyjna dzwoni do mnie kilka razy w tygodniu.',
  '',
  'Pytania:',
  '1. Czy roszczenie jest przedawnione?',
  '2. Ile mam czasu na sprzeciw?',
  '',
  'Link do pisma: https://www.przyklad-firmy-windykacyjnej.pl/sprawy/2026/03/bardzo-dlugi-adres-ktory-nie-ma-spacji-i-musi-sie-zawinac-na-telefonie',
  '',
  'Pozdrawiam',
].join('\n')

export const notificationSample: InquiryNotificationData = {
  name: 'Jan Kowalski',
  email: 'jan.kowalski@przyklad.pl',
  phone: '600 100 200',
  topic: 'Spory z firmami windykacyjnymi',
  message: 'Otrzymałem nakaz zapłaty.\nCzy mogę się odwołać?',
  sourceLabel: 'Formularz kontaktowy',
  consentText:
    'Wyrażam zgodę na przetwarzanie moich danych osobowych w celu udzielenia odpowiedzi na wiadomość, zgodnie z polityką prywatności.',
  consentAt: '2026-12-14T10:15:30.000Z',
  adminUrl: 'https://rpjw.pl/admin/collections/inquiries/42',
}

export const accountAccessSample: AccountAccessData = {
  name: 'Anna Nowak',
  resetUrl: 'https://rpjw.pl/admin/reset/przykladowy-token',
  siteHost: 'rpjw.pl',
  validHours: 1,
}

export const autoReplySample: InquiryAutoReplyData = {
  contact: officeContactSample,
  siteUrl: 'https://rpjw.pl',
  topic: 'Spory z firmami windykacyjnymi',
  message: 'Otrzymałem nakaz zapłaty.\nCzy mogę się odwołać?',
}
