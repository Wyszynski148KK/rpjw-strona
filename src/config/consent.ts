export const consentCookieName = 'rpjw-consent'

export const consentVersion = 1

export const consentMaxAgeSeconds = 365 * 24 * 60 * 60

export const consentUpdateEvent = 'consent_update'

export const consentEndpoint = '/next/consent'

export const consentTexts = {
  settingsLabel: 'Ustawienia cookies',
  banner: {
    title: 'Szanuję Twoją prywatność',
    text: 'Strona używa niezbędnych plików cookies, aby działała poprawnie. Za Twoją zgodą użyję też cookies analitycznych i marketingowych – pomagają mi ulepszać stronę. Zgodę możesz w każdej chwili zmienić w stopce. Szczegóły w',
    policyLink: 'polityce cookies',
    accept: 'Akceptuję',
    reject: 'Odrzucam',
    settings: 'Ustawienia',
  },
  settings: {
    lead: 'Wybierz, na które kategorie się zgadzasz. Zgodę możesz zmienić w każdej chwili w stopce strony.',
    necessary: {
      label: 'Niezbędne',
      description: 'Zapewniają działanie strony, formularzy i rezerwacji. Zawsze aktywne.',
    },
    analytics: {
      label: 'Analityczne',
      description:
        'Pomagają zrozumieć, jak korzystasz ze strony (Google Analytics, analytics_storage).',
    },
    marketing: {
      label: 'Marketingowe',
      description:
        'Pozwalają mierzyć skuteczność reklam (ad_storage, ad_user_data, ad_personalization).',
    },
    rejectAll: 'Odrzuć wszystkie',
    save: 'Zapisz wybór',
    acceptAll: 'Akceptuj wszystkie',
    note: 'Zgodne z Google Consent Mode v2 – domyślnie wszystkie zgody poza niezbędnymi są odrzucone.',
  },
} as const
