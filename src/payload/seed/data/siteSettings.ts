import { defaultTitleTemplate } from '@/lib/seo/titles'

export const mapEmbedUrlSeed =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2551.0514492932653!2d19.01101661326051!3d50.25362337143646!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4716cfd63dd76121%3A0x5acb1b38196b97b2!2sRadca%20Prawny%20Jerzy%20Wyszy%C5%84ski%20Kancelaria%20Radcy%20Prawnego!5e0!3m2!1spl!2spl!4v1796911370838!5m2!1spl!2spl'

export const gtmIdSeed = 'GTM-58D8X5HW'

export const replyTimeSeed =
  'Odpowiem w ciągu jednego dnia roboczego na adres e-mail podany w formularzu.'

export const legacyTitleTemplate = '%s | Radca prawny Katowice – Jerzy Wyszyński'

export const siteSettingsSeed = {
  officeName: 'Kancelaria Radcy Prawnego Jerzy Wyszyński',
  address: {
    street: 'ul. Marii Skłodowskiej-Curie 25/4',
    postalCode: '40-058',
    city: 'Katowice',
  },
  phone: '+48 531 455 995',
  email: 'j.wyszynski@rpjw.pl',
  secretariatHours: 'Sekretariat czynny w godz. 9:00–13:30',
  meetingHours: 'Spotkania (online i stacjonarne): pon.–sob., godz. 15:30–21:30',
  replyTime: replyTimeSeed,
  consultationPriceGross: '369 – 615 zł brutto',
  consultationPriceNet: '300–500 zł netto',
  nip: '6342645105',
  registryNumber: 'KT 4100',
  mapEmbedUrl: mapEmbedUrlSeed,
  gtmId: gtmIdSeed,
  defaultSeo: {
    titleTemplate: defaultTitleTemplate,
    description:
      'Kancelaria radcy prawnego w Katowicach. Sprawy frankowe, windykacja, rozwody, spadki, spółki i umowy.',
  },
  aiEnabled: false,
}
