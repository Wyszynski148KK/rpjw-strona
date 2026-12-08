import type { SpecializationSeed } from './types'

export const specializationsSeed: SpecializationSeed[] = [
  {
    slug: 'spory-z-firmami-windykacyjnymi',
    name: 'Spory z firmami windykacyjnymi',
    icon: 'spory-z-firmami-windykacyjnymi',
    shortDescription:
      'Reprezentuję osoby pozywane przez firmy windykacyjne i fundusze wierzytelności (sekurytyzacyjne). Składam sprzeciwy od nakazu zapłaty i odpowiedzi na pozew, pozywam o zwrot nienależnie wyegzekwowanych środków, bronię w egzekucji komorniczej i negocjuję ugody.',
    lead: 'Reprezentuję osoby pozywane przez firmy windykacyjne i fundusze wierzytelności (sekurytyzacyjne). Składam sprzeciwy od nakazu zapłaty i odpowiedzi na pozew, pozywam o zwrot nienależnie wyegzekwowanych środków, bronię w egzekucji komorniczej i negocjuję ugody.',
    intro:
      'Pozew od funduszu często dotyczy długu sprzed wielu lat, kupionego od banku lub operatora. Fundusz musi wykazać, że wierzytelność istnieje, że ją skutecznie nabył i że nie jest przedawniona. Sprawdzam dokumenty wierzyciela, terminy i wysokość roszczenia, a potem przygotowuję odpowiednią obronę.',
    help: [
      'Reprezentacja w sprawach z powództwa firm windykacyjnych i funduszy sekurytyzacyjnych',
      'Sprzeciw od nakazu zapłaty i odpowiedź na pozew',
      'Pozwy o zwrot środków wyegzekwowanych przez komornika',
      'Reprezentacja w postępowaniu egzekucyjnym',
      'Negocjowanie ugód z wierzycielem',
    ],
    steps: [
      {
        title: 'Weryfikacja pisma',
        description: 'Sprawdzam termin na odpowiedź – w sprawach nakazowych liczy się każdy dzień.',
      },
      {
        title: 'Analiza roszczenia',
        description: 'Umowa cesji, wyciągi, przedawnienie i wysokość odsetek.',
      },
      {
        title: 'Obrona w sądzie',
        description: 'Sprzeciw lub odpowiedź na pozew i udział w rozprawach.',
      },
      {
        title: 'Rozliczenie',
        description: 'Zakończenie sprawy, zwrot kosztów lub ugoda.',
      },
    ],
    documents: [
      'Sprawy cywilne w sądzie wraz z kopertą (data doręczenia)',
      'Wezwania do zapłaty od windykatora',
      'Dokumenty pierwotnej umowy, jeśli je masz',
      'Pisma od komornika, jeśli toczy się egzekucja',
    ],
    faq: [
      {
        question: 'Mam 14 dni na sprzeciw – co zrobić najpierw?',
        answer:
          'Zapisz datę odbioru pisma i skontaktuj się jak najszybciej. Termin biegnie od doręczenia, a jego przekroczenie mocno ogranicza możliwości obrony.',
      },
      {
        question: 'Czy dług może być przedawniony?',
        answer:
          'Tak, wiele roszczeń dochodzonych przez fundusze jest przedawnionych. Sąd bierze to pod uwagę, ale warto to wyraźnie wskazać w piśmie.',
      },
      {
        question: 'Czy mogę odzyskać pieniądze ściągnięte przez komornika?',
        answer:
          'W niektórych sytuacjach tak – np. gdy nakaz zapłaty został później uchylony. Oceniam to po analizie dokumentów.',
      },
    ],
    related: ['sprawy-cywilne-w-sadzie', 'egzekucja-komornicza', 'spory-z-firmami-pozyczkowymi'],
    needsReview: false,
  },
  {
    slug: 'spory-z-bankami',
    name: 'Spory z bankami',
    icon: 'spory-z-bankami',
    shortDescription:
      'Reprezentuję Cię w sporach z bankami, zarówno gdy pozywasz bank, jak i gdy bank pozywa Ciebie. Pomagam w sprawach kredytów tzw. frankowych, kredytów opartych o WIBOR, sankcji kredytu darmowego, rozliczeń po prawomocnym wyroku i wykreślenia hipoteki. Negocjuję ugody.',
    lead: 'Reprezentuję Cię w sporach z bankami, zarówno gdy pozywasz bank, jak i gdy bank pozywa Ciebie. Pomagam w sprawach kredytów tzw. frankowych, kredytów opartych o WIBOR, sankcji kredytu darmowego, rozliczeń po prawomocnym wyroku i wykreślenia hipoteki. Negocjuję ugody.',
    intro:
      'Umowy kredytowe bywają skomplikowane, a spór z bankiem to zwykle wieloletni proces. Zaczynam od dokładnej analizy umowy, aneksów i historii spłat, żeby ocenić, jakie zarzuty da się podnieść i jakie są realne możliwości – zarówno w sądzie, jak i w rozmowach o ugodzie. Wyjaśniam każdy etap prostym językiem, bez obietnic, ale z jasnym planem.',
    help: [
      'Sprawy dotyczące kredytów frankowych i indeksowanych do walut obcych',
      'Analiza kredytów opartych o wskaźnik WIBOR',
      'Sankcja kredytu darmowego przy kredytach konsumenckich',
      'Obrona w sprawach z powództwa banku, w tym o zapłatę po wypowiedzeniu umowy',
      'Rozliczenia z bankiem po wyroku',
      'Negocjowanie ugód i ocena propozycji ugodowych banku',
    ],
    steps: [
      {
        title: 'Analiza umowy',
        description: 'Przegląd umowy, aneksów, regulaminu i historii spłat.',
      },
      {
        title: 'Reklamacja lub wezwanie',
        description: 'Pismo do banku przed skierowaniem sprawy do sądu.',
      },
      {
        title: 'Postępowanie sądowe',
        description: 'Pozew, udział w rozprawach i reakcja na pisma banku.',
      },
      {
        title: 'Rozliczenie',
        description: 'Rozliczenie z bankiem po prawomocnym wyroku lub ugodzie.',
      },
    ],
    documents: [
      'Umowa kredytu z załącznikami i aneksami',
      'Regulamin i tabela opłat obowiązujące przy zawarciu umowy',
      'Zaświadczenie banku o historii spłat',
      'Korespondencja z bankiem, w tym reklamacje i odpowiedzi',
    ],
    faq: [
      {
        question: 'Czy mogę pozwać bank, jeśli kredyt jest już spłacony?',
        answer:
          'W wielu przypadkach tak. Spłata kredytu nie zamyka drogi do sprawdzenia, czy umowa zawierała niedozwolone postanowienia – trzeba jednak ocenić terminy przedawnienia.',
      },
      {
        question: 'Ile trwa sprawa frankowa?',
        answer:
          'To zależy od sądu i przebiegu sprawy. Na konsultacji omówię typowy przebieg postępowania przed sądem właściwym dla Twojej sprawy.',
      },
      {
        question: 'Czy bank może zaproponować ugodę?',
        answer:
          'Tak, banki składają propozycje ugodowe. Pomagam ocenić, jak wypadają w porównaniu z możliwym rozstrzygnięciem sądu.',
      },
    ],
    related: ['spory-z-firmami-pozyczkowymi', 'egzekucja-komornicza', 'sprawy-cywilne-w-sadzie'],
    needsReview: false,
  },
  {
    slug: 'spory-z-firmami-pozyczkowymi',
    name: 'Spory z firmami pożyczkowymi',
    icon: 'spory-z-firmami-pozyczkowymi',
    shortDescription:
      'Reprezentuję Cię w sporach z firmami pożyczkowymi (w tym tzw. chwilówkami), od otrzymania wezwania do zapłaty, przez odpowiedź na pozew lub sprzeciw od nakazu zapłaty, aż po rozprawę. Analizuję umowy pod kątem klauzul abuzywnych, nadmiernego oprocentowania i sankcji kredytu darmowego.',
    lead: 'Reprezentuję Cię w sporach z firmami pożyczkowymi (w tym tzw. chwilówkami), od otrzymania wezwania do zapłaty, przez odpowiedź na pozew lub sprzeciw od nakazu zapłaty, aż po rozprawę. Analizuję umowy pod kątem klauzul abuzywnych, nadmiernego oprocentowania i sankcji kredytu darmowego.',
    intro:
      'Umowy pożyczek pozabankowych często zawierają wysokie opłaty pozaodsetkowe, prowizje i koszty ubezpieczeń. Część z nich może być niedozwolona albo przekraczać ustawowe limity. Analizuję umowę i harmonogram, wyliczam, co faktycznie należy się pożyczkodawcy, i na tej podstawie buduję obronę lub żądanie zwrotu.',
    help: [
      'Reprezentacja w sprawach z powództwa firm pożyczkowych',
      'Sprawy z wystawcami kart kredytowych',
      'Analiza umów pod kątem niedozwolonych postanowień i nadmiernego oprocentowania',
      'Sankcja kredytu darmowego',
      'Negocjacje z pożyczkodawcą',
    ],
    steps: [
      {
        title: 'Analiza umowy',
        description: 'Oprocentowanie, prowizje, opłaty i ubezpieczenia.',
      },
      {
        title: 'Wyliczenie',
        description: 'Ile faktycznie należy się pożyczkodawcy.',
      },
      {
        title: 'Pismo lub obrona',
        description: 'Oświadczenie, reklamacja albo odpowiedź na pozew.',
      },
      {
        title: 'Zakończenie',
        description: 'Wyrok, ugoda lub zwrot nadpłaty.',
      },
    ],
    documents: [
      'Umowa pożyczki lub karty kredytowej',
      'Harmonogram spłat i formularz informacyjny',
      'Potwierdzenia spłat',
      'Pozew lub wezwanie do zapłaty',
    ],
    faq: [
      {
        question: 'Czy prowizja w pożyczce zawsze jest zgodna z prawem?',
        answer:
          'Nie zawsze. Przepisy ograniczają wysokość kosztów pozaodsetkowych, a część postanowień może być niedozwolona.',
      },
      {
        question: 'Czy sankcja kredytu darmowego dotyczy pożyczek?',
        answer:
          'Może dotyczyć kredytów konsumenckich, w tym pożyczek, jeśli umowa narusza określone obowiązki informacyjne.',
      },
      {
        question: 'Mam kilka pożyczek – czy przeanalizujesz wszystkie?',
        answer: 'Tak, podczas konsultacji możemy przejrzeć kilka umów i ustalić, od której zacząć.',
      },
    ],
    related: ['spory-z-bankami', 'spory-z-firmami-windykacyjnymi', 'sprawy-cywilne-w-sadzie'],
    needsReview: false,
  },
  {
    slug: 'sprawy-cywilne-w-sadzie',
    name: 'Sprawy cywilne w sądzie',
    icon: 'sprawy-cywilne-w-sadzie',
    shortDescription:
      'Reprezentuję strony w postępowaniu cywilnym. Sporządzam odpowiedzi na pozew, sprzeciwy i zarzuty od nakazu zapłaty, pisma procesowe w toku sprawy, pozwy, apelacje, zażalenia i inne środki zaskarżenia. Negocjuję ugody.',
    lead: 'Reprezentuję strony w postępowaniu cywilnym. Sporządzam odpowiedzi na pozew, sprzeciwy i zarzuty od nakazu zapłaty, pisma procesowe w toku sprawy, pozwy, apelacje, zażalenia i inne środki zaskarżenia. Negocjuję ugody.',
    intro: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
    help: ['[DO UZUPEŁNIENIA PRZEZ KLIENTA]'],
    steps: [
      {
        title: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
        description: '',
      },
    ],
    documents: ['[DO UZUPEŁNIENIA PRZEZ KLIENTA]'],
    faq: [
      {
        question: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
        answer: '',
      },
    ],
    related: [
      'spory-z-firmami-windykacyjnymi',
      'egzekucja-komornicza',
      'spory-z-firmami-pozyczkowymi',
    ],
    needsReview: true,
  },
  {
    slug: 'egzekucja-komornicza',
    name: 'Egzekucja komornicza',
    icon: 'egzekucja-komornicza',
    shortDescription:
      'Reprezentuję osoby, którym komornik zajął konto, wynagrodzenie, nieruchomość lub inny majątek. Składam skargi m.in. na czynności komornika oraz na opis i oszacowanie nieruchomości, wnioski o zawieszenie lub umorzenie egzekucji i powództwa przeciwegzekucyjne. Negocjuję z wierzycielem.',
    lead: 'Reprezentuję osoby, którym komornik zajął konto, wynagrodzenie, nieruchomość lub inny majątek. Składam skargi m.in. na czynności komornika oraz na opis i oszacowanie nieruchomości, wnioski o zawieszenie lub umorzenie egzekucji i powództwa przeciwegzekucyjne. Negocjuję z wierzycielem.',
    intro:
      'Egzekucja komornicza rządzi się krótkimi terminami. Dłużnik ma tylko tydzień na skargę na czynność komornika, a wierzyciel musi aktywnie wskazywać majątek i reagować na działania organu. Pomagam obu stronom działać szybko i zgodnie z procedurą.',
    help: [
      'Reprezentacja dłużnika lub wierzyciela',
      'Skargi na czynności komornika',
      'Zaskarżanie opisu i oszacowania nieruchomości',
      'Powództwa przeciwegzekucyjne',
      'Wnioski o ograniczenie lub umorzenie egzekucji',
    ],
    steps: [
      {
        title: 'Przegląd akt',
        description: 'Tytuł wykonawczy, zawiadomienia, terminy.',
      },
      {
        title: 'Wybór środka',
        description: 'Skarga, powództwo lub wniosek.',
      },
      {
        title: 'Złożenie pisma',
        description: 'W terminie, z uzasadnieniem.',
      },
      {
        title: 'Dalsze działania',
        description: 'Udział w postępowaniu do jego zakończenia.',
      },
    ],
    documents: [
      'Zawiadomienia od komornika',
      'Tytuł wykonawczy (wyrok lub nakaz z klauzulą)',
      'Protokoły czynności i opis oszacowania',
      'Dokumenty dotyczące spłat',
    ],
    faq: [
      {
        question: 'Ile mam czasu na skargę na komornika?',
        answer:
          'Tydzień od dokonania czynności albo od dnia, w którym się o niej dowiedziałeś, jeśli nie byłeś zawiadomiony.',
      },
      {
        question: 'Czy komornik może zająć całe wynagrodzenie?',
        answer:
          'Nie – przepisy przewidują kwoty wolne od zajęcia. Sprawdzam, czy zostały zachowane.',
      },
      {
        question: 'Reprezentujesz też wierzycieli?',
        answer: 'Tak, prowadzę sprawy zarówno po stronie dłużnika, jak i wierzyciela.',
      },
    ],
    related: ['spory-z-firmami-windykacyjnymi', 'sprawy-cywilne-w-sadzie', 'spory-z-bankami'],
    needsReview: false,
  },
  {
    slug: 'wpisy-krd-big-infomonitor',
    name: 'Wpisy w KRD i BIG InfoMonitor',
    icon: 'wpisy-krd-big-infomonitor',
    shortDescription:
      'Reprezentuję Cię w sprawach wpisów w KRD, BIG InfoMonitor, ERIF i KBIG. Kwestionuję je na wszystkich etapach: wzywam wierzyciela do wykreślenia wpisu, składam sprzeciwy do biur informacji gospodarczej oraz pozwy o ustalenie nieistnienia zobowiązania.',
    lead: 'Reprezentuję Cię w sprawach wpisów w KRD, BIG InfoMonitor, ERIF i KBIG. Kwestionuję je na wszystkich etapach: wzywam wierzyciela do wykreślenia wpisu, składam sprzeciwy do biur informacji gospodarczej oraz pozwy o ustalenie nieistnienia zobowiązania.',
    intro:
      'Nieprawdziwy wpis w bazie dłużników może utrudnić uzyskanie kredytu czy podpisanie umowy. Sprawdzam, czy wpis spełnia wymogi ustawy, kieruję żądania do wierzyciela i biura informacji gospodarczej, a w razie potrzeby występuję na drogę sądową. Zajmuję się też wnioskami i zmianami w KRS.',
    help: [
      'Analiza raportów z BIG Infomonitor, KRD i innych baz',
      'Żądania usunięcia bezpodstawnych wpisów',
      'Pozwy o ochronę dóbr osobistych i usunięcie danych',
      'Wnioski i zmiany w Krajowym Rejestrze Sądowym',
      'Odpowiedzi na wezwania sądu rejestrowego',
    ],
    steps: [
      {
        title: 'Raport',
        description: 'Pobranie i analiza raportu z bazy.',
      },
      {
        title: 'Ocena',
        description: 'Czy wpis spełnia wymogi prawne.',
      },
      {
        title: 'Żądanie',
        description: 'Pismo do wierzyciela i biura.',
      },
      {
        title: 'Sąd',
        description: 'Pozew, jeśli wpis nie zostanie usunięty.',
      },
    ],
    documents: [
      'Raport z bazy (BIG, KRD, BIK)',
      'Wezwanie do zapłaty poprzedzające wpis',
      'Dokumenty potwierdzające spłatę lub sporność długu',
      'Dokumenty spółki (przy sprawach KRS)',
    ],
    faq: [
      {
        question: 'Czy wierzyciel musiał mnie uprzedzić o wpisie?',
        answer:
          'Co do zasady tak – ustawa wymaga wcześniejszego wezwania z ostrzeżeniem. Brak takiego wezwania może być podstawą do żądania usunięcia wpisu.',
      },
      {
        question: 'Ile trwa usunięcie wpisu?',
        answer: 'Gdy wierzyciel uzna żądanie, często kilka tygodni. Spór sądowy trwa dłużej.',
      },
      {
        question: 'Pomagasz przy zmianach w KRS?',
        answer: 'Tak – przygotowuję wnioski, uchwały i odpowiedzi na wezwania sądu rejestrowego.',
      },
    ],
    related: [
      'sprawy-cywilne-w-sadzie',
      'zakladanie-i-obsluga-spolek',
      'spory-z-firmami-windykacyjnymi',
    ],
    needsReview: true,
  },
  {
    slug: 'zakladanie-i-obsluga-spolek',
    name: 'Zakładanie i obsługa spółek',
    icon: 'zakladanie-i-obsluga-spolek',
    shortDescription:
      'Zakładam spółki prawa handlowego (m.in. spółkę z o.o., komandytową, komandytowo-akcyjną, prostą spółkę akcyjną) i obsługuję je na bieżąco. Sporządzam umowy spółek, uchwały i umowy sprzedaży udziałów oraz składam wnioski o dokonanie zmiany w KRS.',
    lead: 'Zakładam spółki prawa handlowego (m.in. spółkę z o.o., komandytową, komandytowo-akcyjną, prostą spółkę akcyjną) i obsługuję je na bieżąco. Sporządzam umowy spółek, uchwały i umowy sprzedaży udziałów oraz składam wnioski o dokonanie zmiany w KRS.',
    intro:
      'Wybór formy prawnej wpływa na odpowiedzialność wspólników, podatki i sposób zarządzania firmą. Pomagam przejść przez ten wybór, przygotować umowę spółki i dokumenty rejestrowe, a później wspieram w codziennych sprawach – od uchwał, przez zmiany w KRS, po spory między wspólnikami.',
    help: [
      'Tworzenie spółek osobowych (jawnej, partnerskiej, komandytowej)',
      'Tworzenie spółek kapitałowych (z o.o., akcyjnej)',
      'Bieżąca obsługa prawna spółki',
      'Zmiany umowy spółki i rejestracja w KRS',
      'Reprezentacja wspólników i doradztwo w sporach korporacyjnych',
    ],
    steps: [
      {
        title: 'Rozmowa o biznesie',
        description: 'Cele, wspólnicy, kapitał i ryzyka.',
      },
      {
        title: 'Wybór formy',
        description: 'Porównanie wariantów i rekomendacja.',
      },
      {
        title: 'Dokumenty',
        description: 'Umowa spółki, uchwały, wniosek do KRS.',
      },
      {
        title: 'Obsługa',
        description: 'Wsparcie w bieżących sprawach firmy.',
      },
    ],
    documents: [
      'Dane wspólników i planowany podział udziałów',
      'Opis działalności i planowane kody PKD',
      'Informacja o kapitale i wkładach',
      'Dotychczasowa umowa spółki (przy zmianach)',
    ],
    faq: [
      {
        question: 'Spółka z o.o. czy jawna?',
        answer:
          'To zależy m.in. od ryzyka działalności i planów rozwoju. Opisałem różnice w artykule na blogu, a na konsultacji dobierzemy formę do Twojej sytuacji.',
      },
      {
        question: 'Czy można założyć spółkę online?',
        answer:
          'Tak, część spółek można zarejestrować przez system S24, ale nie zawsze jest to najlepsze rozwiązanie – wzorzec umowy ma ograniczenia.',
      },
      {
        question: 'Czy oferujesz stałą obsługę firm?',
        answer: 'Tak – szczegóły w zakładce Oferta, w pozycji „Stała obsługa prawna firm”.',
      },
    ],
    related: ['umowy', 'wpisy-krd-big-infomonitor', 'sprawy-cywilne-w-sadzie'],
    needsReview: false,
  },
  {
    slug: 'umowy',
    name: 'Umowy',
    icon: 'umowy',
    shortDescription:
      'Sporządzam, analizuję i opiniuję umowy, zarówno konsumenckie jak i B2B, oraz pomagam w negocjacjach z kontrahentem. Reprezentuję klientów w sporach wynikających z umów: na etapie przedsądowym, przed sądem, w arbitrażu i w mediacji.',
    lead: 'Sporządzam, analizuję i opiniuję umowy, zarówno konsumenckie jak i B2B, oraz pomagam w negocjacjach z kontrahentem. Reprezentuję klientów w sporach wynikających z umów: na etapie przedsądowym, przed sądem, w arbitrażu i w mediacji.',
    intro:
      'Dobra umowa zapobiega sporom, zanim się pojawią. Przy jej przygotowaniu pytam o cel współpracy, ryzyka i to, co dla Ciebie najważniejsze. Gdy dostajesz projekt od kontrahenta, wskazuję zapisy niekorzystne lub niejasne i proponuję konkretne zmiany.',
    help: [
      'Projekty umów chroniące interes klienta',
      'Analiza i opiniowanie projektów kontrahentów',
      'Propozycje zmian i komentarze do zapisów',
      'Udział w negocjacjach',
      'Wzory umów do powtarzalnej współpracy',
    ],
    steps: [
      {
        title: 'Brief',
        description: 'Cel umowy, strony, ryzyka.',
      },
      {
        title: 'Projekt lub analiza',
        description: 'Nowy dokument albo komentarze do projektu.',
      },
      {
        title: 'Poprawki',
        description: 'Uzgodnienia i kolejne wersje.',
      },
      {
        title: 'Podpisanie',
        description: 'Finalna wersja gotowa do podpisu.',
      },
    ],
    documents: [
      'Projekt umowy od kontrahenta (jeśli jest)',
      'Oferta, zamówienie lub korespondencja z ustaleniami',
      'Dane stron umowy',
      'Wcześniejsze umowy z tym kontrahentem',
    ],
    faq: [
      {
        question: 'Ile trwa przygotowanie umowy?',
        answer: 'Zależy od złożoności. Termin ustalamy po zapoznaniu się z zakresem.',
      },
      {
        question: 'Czy mogę przesłać umowę mailem?',
        answer:
          'Tak, wygodnie jest przesłać projekt przed konsultacją, żebym mógł się z nim zapoznać.',
      },
      {
        question: 'Czy uczestniczysz w negocjacjach?',
        answer: 'Tak, mogę brać udział w rozmowach z kontrahentem, także online.',
      },
    ],
    related: [
      'zakladanie-i-obsluga-spolek',
      'sprawy-cywilne-w-sadzie',
      'wpisy-krd-big-infomonitor',
    ],
    needsReview: false,
  },
  {
    slug: 'rozwody',
    name: 'Rozwody',
    icon: 'rozwody',
    shortDescription:
      'Reprezentuję osoby, które chcą się rozwieść lub zostały pozwane o rozwód. Analizuję sytuację klienta: szanse na rozwód, także z orzeczeniem o winie, władzę rodzicielską, kontakty z dzieckiem, alimenty i korzystanie ze wspólnego mieszkania. Doradzam przed wszczęciem sprawy i po otrzymaniu pozwu.',
    lead: 'Reprezentuję osoby, które chcą się rozwieść lub zostały pozwane o rozwód. Analizuję sytuację klienta: szanse na rozwód, także z orzeczeniem o winie, władzę rodzicielską, kontakty z dzieckiem, alimenty i korzystanie ze wspólnego mieszkania. Doradzam przed wszczęciem sprawy i po otrzymaniu pozwu.',
    intro: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
    help: ['[DO UZUPEŁNIENIA PRZEZ KLIENTA]'],
    steps: [
      {
        title: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
        description: '',
      },
    ],
    documents: ['[DO UZUPEŁNIENIA PRZEZ KLIENTA]'],
    faq: [
      {
        question: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
        answer: '',
      },
    ],
    related: ['prawo-rodzinne', 'spadki', 'umowy'],
    needsReview: true,
  },
  {
    slug: 'prawo-rodzinne',
    name: 'Prawo rodzinne',
    icon: 'prawo-rodzinne',
    shortDescription:
      'Reprezentuję osoby w sprawach o podział majątku, alimenty, kontakty z dzieckiem oraz ograniczenie lub pozbawienie władzy rodzicielskiej. Analizuję sytuację, wskazuję możliwe rozwiązania i wspólnie z Tobą opracowuję strategię procesową.',
    lead: 'Reprezentuję osoby w sprawach o podział majątku, alimenty, kontakty z dzieckiem oraz ograniczenie lub pozbawienie władzy rodzicielskiej. Analizuję sytuację, wskazuję możliwe rozwiązania i wspólnie z Tobą opracowuję strategię procesową.',
    intro:
      'Sprawy rodzinne to nie tylko przepisy, ale też emocje i dobro dzieci. Pomagam spokojnie zaplanować kolejne kroki, przygotować pozew lub odpowiedź na pozew i – tam, gdzie to możliwe – szukać porozumienia. Prowadzę również sprawy z elementem zagranicznym.',
    help: [
      'Rozwody z orzekaniem o winie i bez orzekania o winie',
      'Sprawy z elementem zagranicznym',
      'Władza rodzicielska i miejsce zamieszkania dziecka',
      'Kontakty z dzieckiem',
      'Alimenty – ustalenie, podwyższenie, obniżenie',
    ],
    steps: [
      {
        title: 'Rozmowa',
        description: 'Sytuacja rodziny, oczekiwania, dzieci.',
      },
      {
        title: 'Strategia',
        description: 'Porozumienie czy spór, wina czy bez winy.',
      },
      {
        title: 'Pozew i dowody',
        description: 'Przygotowanie pism i wniosków dowodowych.',
      },
      {
        title: 'Rozprawy',
        description: 'Reprezentacja przed sądem okręgowym.',
      },
    ],
    documents: [
      'Odpis aktu małżeństwa',
      'Odpisy aktów urodzenia dzieci',
      'Dokumenty o dochodach i kosztach utrzymania',
      'Korespondencja i dowody istotne dla sprawy',
    ],
    faq: [
      {
        question: 'Ile trwa rozwód?',
        answer:
          'Rozwód bez orzekania o winie, przy porozumieniu stron, bywa zakończony na jednej rozprawie. Sprawy sporne trwają dłużej.',
      },
      {
        question: 'Czy muszę wnosić o orzeczenie winy?',
        answer:
          'Nie. To decyzja, którą warto podjąć po rozmowie o skutkach – omawiam je na konsultacji.',
      },
      {
        question: 'Czy alimenty można zmienić?',
        answer:
          'Tak, jeśli zmieniły się okoliczności – np. potrzeby dziecka lub możliwości zarobkowe rodzica.',
      },
    ],
    related: ['rozwody', 'spadki', 'umowy'],
    needsReview: false,
  },
  {
    slug: 'spadki',
    name: 'Spadki',
    icon: 'spadki',
    shortDescription:
      'Doradzam w sprawach dziedziczenia: wydziedziczenie, odrzucenie spadku (w tym w imieniu małoletnich dzieci) i uwolnienie się od długów spadkowych. Reprezentuję Cię w sprawach o stwierdzenie nabycia spadku (także z majątkiem za granicą), dział spadku i uznanie spadkobiercy za niegodnego dziedziczenia.',
    lead: 'Doradzam w sprawach dziedziczenia: wydziedziczenie, odrzucenie spadku (w tym w imieniu małoletnich dzieci) i uwolnienie się od długów spadkowych. Reprezentuję Cię w sprawach o stwierdzenie nabycia spadku (także z majątkiem za granicą), dział spadku i uznanie spadkobiercy za niegodnego dziedziczenia.',
    intro: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
    help: ['[DO UZUPEŁNIENIA PRZEZ KLIENTA]'],
    steps: [
      {
        title: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
        description: '',
      },
    ],
    documents: ['[DO UZUPEŁNIENIA PRZEZ KLIENTA]'],
    faq: [
      {
        question: '[DO UZUPEŁNIENIA PRZEZ KLIENTA]',
        answer: '',
      },
    ],
    related: ['prawo-rodzinne', 'rozwody', 'umowy'],
    needsReview: true,
  },
  {
    slug: 'prawo-karne',
    name: 'Prawo karne',
    icon: 'prawo-karne',
    shortDescription:
      'Reprezentuję osoby pokrzywdzone, podejrzane i oskarżone w postępowaniu przygotowawczym i sądowym. W postępowaniu wykonawczym składam wnioski o przerwę w karze, warunkowe zwolnienie z odbycia reszty kary i zezwolenie na odbywanie kary w systemie dozoru elektronicznego.',
    lead: 'Reprezentuję osoby pokrzywdzone, podejrzane i oskarżone w postępowaniu przygotowawczym i sądowym. W postępowaniu wykonawczym składam wnioski o przerwę w karze, warunkowe zwolnienie z odbycia reszty kary i zezwolenie na odbywanie kary w systemie dozoru elektronicznego.',
    intro:
      'Wezwanie na policję czy do prokuratury wymaga szybkiej i przemyślanej reakcji. Wyjaśniam prawa i obowiązki na każdym etapie, przygotowuję do przesłuchania i reprezentuję przed sądem. Pomagam także osobom pokrzywdzonym – w zawiadomieniu, udziale w postępowaniu i dochodzeniu naprawienia szkody.',
    help: [
      'Obrona w postępowaniu przygotowawczym',
      'Obrona przed sądem I i II instancji',
      'Reprezentacja pokrzywdzonego i oskarżyciela posiłkowego',
      'Zawiadomienia o popełnieniu przestępstwa',
      'Zażalenia na postanowienia prokuratury',
    ],
    steps: [
      {
        title: 'Pilny kontakt',
        description: 'Ocena sytuacji i terminów.',
      },
      {
        title: 'Akta',
        description: 'Zapoznanie się z materiałem dowodowym.',
      },
      {
        title: 'Strategia',
        description: 'Wyjaśnienia, wnioski dowodowe, środki.',
      },
      {
        title: 'Sąd',
        description: 'Obrona lub reprezentacja na rozprawie.',
      },
    ],
    documents: [
      'Wezwania i postanowienia organów',
      'Protokoły przesłuchań, jeśli je masz',
      'Dokumenty i dowody związane ze sprawą',
      'Dane świadków',
    ],
    faq: [
      {
        question: 'Czy muszę składać wyjaśnienia?',
        answer:
          'Podejrzany ma prawo odmówić składania wyjaśnień. Decyzję warto podjąć po rozmowie z obrońcą.',
      },
      {
        question: 'Czy mogę mieć obrońcę już na przesłuchaniu?',
        answer: 'Tak, obrońca może uczestniczyć w czynnościach z udziałem podejrzanego.',
      },
      {
        question: 'Pomagasz pokrzywdzonym?',
        answer: 'Tak – w zawiadomieniu, udziale w postępowaniu i dochodzeniu odszkodowania.',
      },
    ],
    related: ['sprawy-cywilne-w-sadzie', 'prawo-rodzinne', 'egzekucja-komornicza'],
    needsReview: true,
  },
]
