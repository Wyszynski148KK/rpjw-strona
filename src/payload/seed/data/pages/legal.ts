import { paragraph, richText } from '../../lexical'

type LegalSection = [heading: string, points: string[]]

const lastUpdated = '2026-12-01T12:00:00.000Z'

function legalPage(title: string, slug: string, lead: string, sections: LegalSection[]) {
  return {
    title,
    slug,
    type: 'legal',
    needsReview: true,
    pageHeader: { lead: richText(paragraph(lead)) },
    legal: {
      lastUpdated,
      sections: sections.map(([heading, points]) => ({
        heading,
        points: points.map((text) => ({ text })),
      })),
    },
  }
}

export const legalPagesSeed = [
  legalPage(
    'Regulamin',
    'regulamin',
    'Zasady rezerwacji i płatności za konsultacje prawne umawiane przez stronę rpjw.pl.',
    [
      [
        'Postanowienia ogólne',
        [
          'Regulamin określa zasady umawiania i opłacania konsultacji prawnych za pośrednictwem strony rpjw.pl.',
          'Usługodawcą jest {administrator}.',
          'Rezerwacja terminu oznacza akceptację regulaminu.',
        ],
      ],
      [
        'Rodzaje konsultacji',
        [
          'Konsultacja odbywa się w kancelarii albo online przez Google Meet.',
          'Czas trwania i cena konsultacji są widoczne przy wyborze terminu: {cena-brutto} ({cena-netto}).',
          'Konsultacja nie obejmuje sporządzania pism ani prowadzenia sprawy – te usługi wymagają odrębnych ustaleń.',
        ],
      ],
      [
        'Rezerwacja terminu',
        [
          'Rezerwacji dokonuje się w kalendarzu na stronie, podając imię i nazwisko, e-mail, telefon i krótki opis sprawy.',
          'Termin jest zarezerwowany po zaksięgowaniu płatności.',
          'Potwierdzenie rezerwacji, a przy konsultacji online także link do spotkania, wysyłane jest na podany e-mail.',
        ],
      ],
      [
        'Płatności',
        [
          'Płatność za konsultację następuje przy rezerwacji, za pośrednictwem operatora Stripe.',
          'Dostępne metody: BLIK, Przelewy24 oraz karta płatnicza.',
          'Po opłaceniu konsultacji wystawiany jest rachunek lub faktura.',
        ],
      ],
      [
        'Zmiana i odwołanie terminu',
        [
          'Termin można zmienić lub odwołać z linku w mailu z potwierdzeniem najpóźniej [24] godziny przed spotkaniem.',
          'Kancelaria może odwołać termin z ważnych przyczyn, proponując nowy termin lub zwrot płatności.',
        ],
      ],
      [
        'Zwroty',
        [
          'Przy odwołaniu w terminie wskazanym w § 5 opłata zostaje zwrócona w całości tą samą metodą płatności.',
          'Zwrot następuje w ciągu [14] dni.',
          'Prawo odstąpienia od umowy przez konsumenta regulują przepisy ustawy o prawach konsumenta.',
        ],
      ],
      [
        'Reklamacje i postanowienia końcowe',
        [
          'Reklamacje można składać na adres e-mail kancelarii; odpowiedź zostanie udzielona w ciągu 14 dni.',
          'W sprawach nieuregulowanych stosuje się przepisy prawa polskiego.',
        ],
      ],
    ],
  ),
  legalPage(
    'Polityka prywatności',
    'polityka-prywatnosci',
    'Jak przetwarzam Twoje dane osobowe, gdy korzystasz ze strony, formularza kontaktowego i rezerwacji online.',
    [
      [
        'Administrator danych',
        [
          'Administratorem danych jest {administrator}.',
          'W sprawach danych osobowych możesz pisać na {email}.',
        ],
      ],
      [
        'Cele przetwarzania',
        [
          'Odpowiedź na wiadomość wysłaną przez formularz kontaktowy.',
          'Rezerwacja i przeprowadzenie konsultacji oraz rozliczenie płatności.',
          'Prowadzenie analityki strony – tylko za Twoją zgodą.',
          'Ustalenie, dochodzenie lub obrona roszczeń.',
        ],
      ],
      [
        'Podstawy prawne',
        [
          'Art. 6 ust. 1 lit. a RODO – zgoda (formularz, cookies analityczne i marketingowe).',
          'Art. 6 ust. 1 lit. b RODO – wykonanie umowy (konsultacja).',
          'Art. 6 ust. 1 lit. c RODO – obowiązki prawne, np. podatkowe.',
          'Art. 6 ust. 1 lit. f RODO – prawnie uzasadniony interes administratora.',
        ],
      ],
      [
        'Odbiorcy danych',
        [
          'Cal.com – system rezerwacji terminów.',
          'Stripe – obsługa płatności.',
          'Google – kalendarz, Google Meet, analityka (za zgodą).',
          'Dostawca hostingu, poczty e-mail oraz biuro rachunkowe.',
        ],
      ],
      [
        'Przekazywanie poza EOG',
        [
          'Część dostawców może przetwarzać dane poza Europejskim Obszarem Gospodarczym na podstawie standardowych klauzul umownych lub decyzji Komisji Europejskiej.',
        ],
      ],
      [
        'Okres przechowywania',
        [
          'Dane z formularza – do zakończenia korespondencji, a potem przez okres przedawnienia roszczeń.',
          'Dane rozliczeniowe – przez okres wymagany przepisami podatkowymi.',
        ],
      ],
      [
        'Twoje prawa',
        [
          'Prawo dostępu, sprostowania, usunięcia i ograniczenia przetwarzania danych.',
          'Prawo do przenoszenia danych i wniesienia sprzeciwu.',
          'Prawo cofnięcia zgody w dowolnym momencie.',
          'Prawo skargi do Prezesa Urzędu Ochrony Danych Osobowych.',
        ],
      ],
    ],
  ),
  legalPage(
    'Polityka cookies',
    'polityka-cookies',
    'Informacje o plikach cookies używanych na stronie rpjw.pl i o tym, jak zarządzać zgodą.',
    [
      [
        'Czym są pliki cookies',
        [
          'Cookies to małe pliki tekstowe zapisywane na Twoim urządzeniu podczas korzystania ze strony.',
        ],
      ],
      [
        'Rodzaje cookies',
        [
          'Niezbędne – zapewniają działanie strony, formularzy i rezerwacji; nie wymagają zgody.',
          'Analityczne – pomagają zrozumieć ruch na stronie (np. Google Analytics); tylko za zgodą.',
          'Marketingowe – służą mierzeniu skuteczności reklam; tylko za zgodą.',
        ],
      ],
      [
        'Google Consent Mode v2',
        [
          'Strona korzysta z trybu zgody Google w wersji 2.',
          'Do czasu wyrażenia zgody parametry analytics_storage, ad_storage, ad_user_data i ad_personalization mają wartość „denied”.',
        ],
      ],
      [
        'Zarządzanie zgodą',
        [
          'Zgodę wyrażasz lub odrzucasz w okienku wyświetlanym przy pierwszej wizycie.',
          'Zmienisz ją w każdej chwili przez link „Ustawienia cookies” w stopce strony.',
          'Cookies możesz też usunąć w ustawieniach przeglądarki.',
        ],
      ],
      [
        'Lista stosowanych cookies',
        ['[NAZWA COOKIE] – dostawca – cel – czas przechowywania [DO UZUPEŁNIENIA po wdrożeniu].'],
      ],
    ],
  ),
  legalPage(
    'Klauzula informacyjna RODO',
    'rodo',
    'Obowiązek informacyjny wobec klientów i osób kontaktujących się z kancelarią (art. 13 RODO).',
    [
      ['Administrator', ['Administratorem Twoich danych jest {administrator}.']],
      [
        'Cele i podstawy',
        [
          'Świadczenie pomocy prawnej i wykonanie umowy – art. 6 ust. 1 lit. b RODO.',
          'Wypełnienie obowiązków prawnych, w tym wynikających z ustawy o radcach prawnych i przepisów podatkowych – art. 6 ust. 1 lit. c RODO.',
          'Dochodzenie i obrona roszczeń – art. 6 ust. 1 lit. f RODO.',
        ],
      ],
      [
        'Tajemnica zawodowa',
        [
          'Informacje przekazane w związku z udzielaniem pomocy prawnej objęte są tajemnicą zawodową radcy prawnego.',
        ],
      ],
      [
        'Odbiorcy',
        [
          'Podmioty świadczące usługi IT, hostingowe, księgowe, płatnicze i rezerwacyjne – na podstawie umów powierzenia.',
          'Sądy i organy – w zakresie niezbędnym do prowadzenia sprawy.',
        ],
      ],
      [
        'Okres przechowywania',
        [
          'Przez czas trwania współpracy, a następnie przez okres wynikający z przepisów i przedawnienia roszczeń.',
        ],
      ],
      [
        'Prawa',
        [
          'Dostęp, sprostowanie, usunięcie, ograniczenie, przenoszenie danych, sprzeciw.',
          'Skarga do Prezesa UODO, ul. Stawki 2, 00-193 Warszawa.',
        ],
      ],
      [
        'Dobrowolność',
        [
          'Podanie danych jest dobrowolne, ale niezbędne do udzielenia odpowiedzi lub świadczenia pomocy prawnej.',
        ],
      ],
    ],
  ),
]
