import { paragraph, richText } from '../../lexical'

type LegalSection = [heading: string, points: string[]]

const prototypeDate = '2026-12-01T12:00:00.000Z'

const stageUpdateDate = '2026-12-18T12:00:00.000Z'

function legalPage(
  title: string,
  slug: string,
  lead: string,
  sections: LegalSection[],
  lastUpdated = prototypeDate,
) {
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
          'Możliwe jest też spotkanie w miejscu wskazanym przez klienta oraz spotkanie zewnętrzne.',
          'Czas trwania i cena konsultacji są widoczne przy wyborze terminu: {cena-brutto} ({cena-netto}).',
          'Konsultacja nie obejmuje sporządzania pism ani prowadzenia sprawy – te usługi wymagają odrębnych ustaleń.',
        ],
      ],
      [
        'Rezerwacja terminu',
        [
          'Rezerwacji dokonuje się w kalendarzu na stronie, podając imię i nazwisko, e-mail, telefon i krótki opis sprawy.',
          'Termin konsultacji online lub w kancelarii jest zarezerwowany po zaksięgowaniu płatności.',
          'Spotkanie w miejscu wskazanym przez klienta i spotkanie zewnętrzne wymagają potwierdzenia przez kancelarię; termin jest zarezerwowany dopiero po tym potwierdzeniu.',
          'Potwierdzenie rezerwacji, a przy konsultacji online także link do spotkania, wysyłane jest na podany e-mail.',
        ],
      ],
      [
        'Płatności',
        [
          'Konsultacja online i konsultacja w kancelarii są płatne z góry: płatność następuje przy rezerwacji w Cal.com, za pośrednictwem operatora Stripe.',
          'Spotkanie w miejscu wskazanym przez klienta i spotkanie zewnętrzne nie wymagają płatności z góry.',
          'Dostępne metody: BLIK, Przelewy24 oraz karta płatnicza.',
          'Po opłaceniu konsultacji wystawiany jest rachunek lub faktura.',
        ],
      ],
      [
        'Zmiana i odwołanie terminu',
        [
          'Termin można zmienić lub odwołać z linku w mailu z potwierdzeniem.',
          'Kancelaria może odwołać termin z ważnych przyczyn, proponując nowy termin lub zwrot płatności.',
        ],
      ],
      [
        'Zwroty',
        [
          'Przy odwołaniu najpóźniej 1 dzień roboczy przed spotkaniem opłata zostaje zwrócona w całości tą samą metodą płatności.',
          'Zwrot następuje w ciągu [14] dni.',
          'Prawo odstąpienia od umowy przez konsumenta regulują przepisy ustawy o prawach konsumenta. [DO WERYFIKACJI PRZEZ KLIENTA]',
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
    stageUpdateDate,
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
          'Hostinger – hosting strony; serwer znajduje się w Niemczech.',
          'lh.pl – poczta e-mail i domena.',
          'Cal.com – system rezerwacji terminów.',
          'Stripe – obsługa płatności.',
          'Google – kalendarz, Google Meet, analityka przez Google Tag Manager i Google Analytics (za zgodą) oraz mapa dojazdu, wczytywana dopiero po kliknięciu „Pokaż mapę”.',
          'Anthropic – asystent AI w panelu strony, używany do przygotowywania treści; nie otrzymuje danych klientów ani wiadomości z formularza.',
          'Cloudflare – ochrona formularza kontaktowego przed spamem (Turnstile), jeśli jest włączona.',
          'Biuro rachunkowe.',
        ],
      ],
      [
        'Rezerwacja spotkań i płatności online',
        [
          'Do rezerwacji terminów konsultacji korzystam z serwisu Cal.com, prowadzonego przez Cal.com, Inc. (Stany Zjednoczone). Dane wpisane w formularzu rezerwacji – imię i nazwisko, adres e-mail, numer telefonu, krótki opis sprawy, a przy spotkaniu w miejscu wskazanym przez Ciebie także jego adres – trafiają bezpośrednio do Cal.com.',
          'Cal.com przetwarza te dane w moim imieniu, aby utrwalić rezerwację, wysłać potwierdzenie, zaproszenie do kalendarza i powiadomienia o zmianie lub odwołaniu spotkania, a przy spotkaniu online – utworzyć link do rozmowy w Google Meet. Kopia danych rezerwacji jest zapisywana w panelu administracyjnym strony.',
          'Płatność za konsultację obsługuje Stripe (Stripe Payments Europe, Limited, Irlandia) w ramach procesu rezerwacji w Cal.com. Dane płatności podajesz bezpośrednio Stripe – nie mam do nich dostępu. Otrzymuję jedynie informację, czy płatność została zrealizowana.',
          'Przekazanie danych do Stanów Zjednoczonych odbywa się na podstawie [DO UZUPEŁNIENIA: EU-US Data Privacy Framework lub standardowe klauzule umowne].',
        ],
      ],
      [
        'Opinie z Google',
        [
          'Na stronie publikuję wybrane opinie wystawione publicznie w Profilu Firmy kancelarii w Google: imię z inicjałem nazwiska lub nazwę użytkownika, ocenę, datę i treść opinii, bez zdjęcia profilowego.',
          'Podstawą jest art. 6 ust. 1 lit. f RODO – prawnie uzasadniony interes administratora, polegający na informowaniu o działalności kancelarii. Autor opinii może w każdej chwili wnieść sprzeciw lub poprosić o usunięcie opinii ze strony, pisząc na {email}. [DO WERYFIKACJI PRZEZ KLIENTA]',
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
          'Wiadomości z formularza zapisane w panelu strony są usuwane automatycznie po 12 miesiącach.',
          'Rezerwacje zapisane w panelu strony – [DO UZUPEŁNIENIA: okres przechowywania].',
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
      [
        'Kontakt w sprawach danych osobowych',
        ['Napisz na {email} albo zadzwoń: {telefon}.', 'Adres do korespondencji: {adres}.'],
      ],
    ],
    stageUpdateDate,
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
          'Podstawą używania cookies analitycznych i marketingowych jest Twoja zgoda (art. 6 ust. 1 lit. a RODO). Wybór zapamiętuję na 12 miesięcy.',
        ],
      ],
      [
        'Lista stosowanych cookies',
        [
          'rpjw-consent – ta strona – zapamiętuje Twój wybór dotyczący cookies – 12 miesięcy (niezbędne).',
          'Google Tag Manager (GTM) – Google – uruchamia narzędzia analityczne i marketingowe; wczytywany dopiero po wyrażeniu zgody.',
          '_ga – Google Analytics 4, uruchamiany przez GTM – rozróżnia odwiedzających – do 2 lat (analityczne, tylko za zgodą).',
          '_ga_* – Google Analytics 4, uruchamiany przez GTM – zapamiętuje stan sesji – do 2 lat (analityczne, tylko za zgodą).',
          'Cookies Cal.com i Stripe – kalendarz rezerwacji i płatność na stronie „Umów spotkanie” – [DO UZUPEŁNIENIA: nazwy i czas przechowywania według dokumentacji dostawców].',
          'Cookies Google – mapa dojazdu, dopiero po kliknięciu „Pokaż mapę” – czas przechowywania określa Google.',
        ],
      ],
    ],
    stageUpdateDate,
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
