import { homePageSlug } from '@/lib/seo/paths'
import { homePageTitle } from '@/lib/seo/titles'

import { paragraphs } from '../../lexical'
import { internalLink } from '../links'
import { bookingCta } from './bookingSection'

export const homePageSeed = {
  title: 'Strona główna',
  slug: homePageSlug,
  meta: { title: homePageTitle },
  type: 'standard',
  showReviews: true,
  reviewsAfterBlock: 5,
  showContactSection: true,
  layout: [
    {
      blockType: 'hero',
      eyebrow: 'Radca prawny · Katowice · klienci z Polski i zza granicy',
      heading: 'Pomogę Ci w sprawach sądowych i egzekucji komorniczej,',
      headingHighlight: 'zadbam o Twoje interesy majątkowe i osobiste',
      lead: 'W całej Polsce prowadzę sprawy z powództwa i przeciwko firmom windykacyjnym, bankom i firmom pożyczkowym, w tym w sprawach kredytów tzw. frankowych, kredytów opartych o WIBOR i sankcji kredytu darmowego. Pomagam przy zajęciach komorniczych, w razie konieczności negocjuję ugody. Prowadzę też sprawy karne i rodzinne.',
      primaryButton: internalLink('Umów spotkanie online', 'pages', 'umow-spotkanie'),
      showPhone: true,
      showEmail: true,
      showCopyEmail: true,
    },
    {
      blockType: 'cards',
      source: 'letters',
      heading: 'Otrzymałeś/otrzymałaś jedno z tych pism?',
      subtitle:
        'Kliknij to, które masz w ręku. Opiszę, co zwykle oznacza i jak można na nie odpowiedzieć.',
      items: [
        {
          icon: 'mail',
          title: 'Wezwanie do zapłaty od wierzyciela lub windykatora',
          link: internalLink(
            'Wezwanie do zapłaty od wierzyciela lub windykatora',
            'specializations',
            'spory-z-firmami-windykacyjnymi',
          ),
        },
        {
          icon: 'lawsuit',
          title: 'Pozew lub nakaz zapłaty z sądu',
          link: internalLink(
            'Pozew lub nakaz zapłaty z sądu',
            'specializations',
            'sprawy-cywilne-w-sadzie',
          ),
        },
        {
          icon: 'seizure',
          title: 'Zawiadomienie o zajęciu konta, wynagrodzenia lub inne pismo od komornika',
          link: internalLink(
            'Zawiadomienie o zajęciu konta, wynagrodzenia lub inne pismo od komornika',
            'specializations',
            'egzekucja-komornicza',
          ),
        },
        {
          icon: 'shield',
          title: 'Wezwanie na Policję, do prokuratury lub do sądu',
          note: 'w charakterze podejrzanego, oskarżonego lub świadka',
          link: internalLink(
            'Wezwanie na Policję, do prokuratury lub do sądu',
            'specializations',
            'prawo-karne',
          ),
        },
      ],
      urgentHighlight: 'Nie czekaj.',
      urgentText: 'Twoja sytuacja może wymagać szybkiej reakcji.',
      urgentButton: internalLink('Umów spotkanie online', 'pages', 'umow-spotkanie'),
      lettersNote:
        'Możesz samodzielnie umówić się ze mną na spotkanie online, z dowolnego miejsca, lub stacjonarne w Katowicach. Dokumenty w sprawie wymienimy elektronicznie (np. e-mailem) lub pocztą, tak jak Ci wygodniej. Dla ochrony poufności Twojej sprawy oferuję również szyfrowaną komunikację, ale nie musisz z niej korzystać.',
    },
    {
      blockType: 'cards',
      source: 'principles',
      eyebrow: 'Zasady współpracy',
      heading: 'Dlaczego warto skorzystać z mojej kancelarii',
      items: [
        {
          icon: 'price-tag',
          title: 'Wynagrodzenie określone z góry',
          text: 'Standardowa sprawa? Cenę usługi poznasz od razu i bezpłatnie, telefonicznie lub e-mailem (np. sprzeciw od nakazu zapłaty EPU, odpowiedź na wezwanie do zapłaty, zmiana zarządu w KRS).',
        },
        {
          icon: 'calculator',
          title: 'Koszt porady prawnej {cena-brutto}',
          text: 'Sprawa bardziej złożona? Wycenię prowadzenie sprawy na pierwszej konsultacji, po analizie Twojej sytuacji. Jeśli potrzebny będzie wgląd w akta sprawy w sądzie, prokuraturze lub u komornika, poinformuję Cię o tym i przedstawię koszt.',
          note: '{cena-netto}',
        },
        {
          icon: 'refresh',
          title: 'Pierwsza porada wliczona w cenę usługi',
          text: 'Jeśli powierzysz mi prowadzenie swojej sprawy, koszt pierwszej konsultacji zaliczam na poczet wynagrodzenia za jej prowadzenie. Tym samym porada prawna staje się dla Ciebie darmowa.',
        },
        {
          icon: 'confidential',
          title: 'Zachowanie pełnej poufności',
          text: 'Twoja sprawa jest chroniona tajemnicą zawodową radcy prawnego, a na życzenie także szyfrowaną komunikacją.',
        },
        {
          icon: 'globe',
          title: 'Pomoc prawna dla klientów z całej Polski i zza granicy',
          text: 'Pomagam osobom i firmom z całej Polski, a także mieszkającym lub mającym siedzibę za granicą.',
        },
        {
          icon: 'time',
          title: 'Dogodne terminy spotkań',
          text: 'Umówisz się na spotkanie po południu lub wieczorem, od poniedziałku do soboty, w godz. 15:30–21:30. Nie musisz brać urlopu, żeby skorzystać z pomocy prawnej.',
        },
      ],
    },
    {
      blockType: 'cards',
      source: 'specializations',
      eyebrow: 'Specjalizacje',
      heading: 'W czym mogę Ci pomóc?',
    },
    {
      blockType: 'text',
      variant: 'withImage',
      background: 'dark',
      eyebrow: 'O mnie',
      heading: 'Rzeczowo, spokojnie i zrozumiałym językiem',
      content: paragraphs(
        'Nazywam się Jerzy Wyszyński i jestem radcą prawnym, prowadzę kancelarię w centrum Katowic. Aplikację radcowską ukończyłem w 2018 r., a egzamin zawodowy zdałem z wynikiem bardzo dobrym. Od tego czasu pomagam konsumentom i przedsiębiorcom w sporach z bankami, firmami windykacyjnymi i pożyczkowymi oraz biurami informacji gospodarczej (m.in. KRD i BIG InfoMonitor). Reprezentuję klientów także w sprawach egzekucyjnych, zarówno komorniczych, jak i administracyjnych. Prowadzę też sprawy rodzinne, spadkowe, gospodarcze i karne.',
        'Od pierwszej rozmowy mówię wprost, jak oceniam sytuację i jakie są możliwe kroki, a zasady współpracy i wynagrodzenia ustalamy z góry. Wyjaśniam prawo zrozumiałym językiem, bez prawniczego żargonu.',
      ),
      button: internalLink('Poznaj mnie', 'pages', 'o-mnie'),
    },
    bookingCta(internalLink('Wybierz termin', 'pages', 'umow-spotkanie')),
    {
      blockType: 'faq',
      eyebrow: 'FAQ',
      heading: 'Najczęstsze pytania',
      helperText:
        'Nie znalazłeś/znalazłaś odpowiedzi? Zadzwoń pod {telefon} albo napisz na {email}.',
      groups: [
        {
          name: 'Pierwszy kontakt i spotkanie',
          questions: [
            {
              question: 'Czy nasza rozmowa będzie poufna?',
              answer: paragraphs(
                'Tak. Jako radca prawny jestem związany tajemnicą zawodową, która obejmuje wszystkie informacje, o których dowiedziałem się w związku ze sprawą, także gdy ostatecznie nie powierzysz mi jej prowadzenia. Obowiązuje ona bez ograniczenia w czasie, również po zakończeniu współpracy.',
                'W sprawach karnych, w których ustanowisz mnie swoim obrońcą, nasza komunikacja jest chroniona tajemnicą obrończą, która ma charakter bezwzględny i nie może zostać uchylona ani przez sąd, ani przez prokuratora.',
                'Jeśli chcesz, możemy komunikować się za pomocą szyfrowanej poczty lub komunikatora, aby zwiększyć bezpieczeństwo komunikacji.',
              ),
            },
            {
              question: 'Czy konsultacja może odbyć się online?',
              answer: paragraphs(
                'Tak. Spotkanie online możesz umówić samodzielnie, z dowolnego miejsca. Dokumenty wymieniamy elektronicznie (np. e-mailem) lub pocztą, tak jak Ci wygodniej.',
              ),
            },
            {
              question: 'Czy prowadzisz sprawy poza Katowicami?',
              answer: paragraphs(
                'Tak. Prowadzę sprawy w całej Polsce. Konsultacje mogą odbywać się online lub telefonicznie, a dokumenty wymieniamy elektronicznie, także za pośrednictwem szyfrowanych kanałów komunikacji.',
                'Na standardowych rozprawach poza południową częścią Polski reprezentuje Cię w razie potrzeby, za Twoją zgodą, współpracujący ze mną radca prawny lub adwokat z danego regionu. Na kluczowe rozprawy dojeżdżam osobiście. O sposobie reprezentacji i związanych z nim kosztach informuję z góry, przy nawiązaniu współpracy. Wynagrodzenie za stawiennictwo określam szczegółowo w umowie i wyjaśniam je przy jej zawieraniu.',
              ),
            },
            {
              question: 'Co jeśli muszę zmienić termin?',
              answer: paragraphs(
                'Termin możesz zmienić z poziomu potwierdzenia rezerwacji albo kontaktując się ze mną telefonicznie lub e-mailem.',
              ),
            },
          ],
        },
        {
          name: 'Dokumenty i akta sprawy',
          questions: [
            {
              question: 'Jakie dokumenty przygotować na spotkanie?',
              answer: paragraphs(
                'Prześlij mi przed spotkaniem wszystkie dokumenty dotyczące sprawy i powiązane z nią w jakikolwiek sposób. Jeżeli masz wątpliwości, czy dany dokument ma związek ze sprawą, lepiej go dołącz.',
                'Ważna prośba: prześlij dokumenty z wyprzedzeniem, najlepiej od razu po umówieniu spotkania, a najpóźniej na 2 dni przed nim, a w nagłych wypadkach na dzień przed nim. Dzięki temu zdążę je przeanalizować, a na spotkaniu zamiast czytać dokumenty omówimy realne rozwiązania Twoich problemów prawnych.',
              ),
            },
            {
              question:
                'Czy mogę umówić się na spotkanie, jeśli nie mam jeszcze wszystkich dokumentów?',
              answer: paragraphs(
                'Tak. Zacznij od przesłania lub dostarczenia tego, co masz. Podczas konsultacji wskażę, jakich dokumentów brakuje i jak je zdobyć, np. od komornika lub z akt sprawy w sądzie. W większości przypadków mogę pozyskać je za Ciebie, na podstawie udzielonego mi pełnomocnictwa. Już na spotkaniu poinformuję Cię o związanych z tym kosztach.',
              ),
            },
            {
              question: 'W jakiej formie mogę przesłać dokumenty?',
              answer: paragraphs(
                'Najlepiej w formie skanów w formacie PDF. Jeśli nie masz skanera, możesz użyć aplikacji do skanowania w telefonie, np. wbudowanego skanera w aplikacji Notatki (iPhone), aplikacji Dysk Google (Android) albo Adobe Scan, dostępnej na obydwu systemach. Zadbaj o to, żeby dokument był czytelny i obejmował wszystkie strony.',
                'Dokumenty możesz przesłać e-mailem na adres j.wyszynski@rpjw.pl lub za pośrednictwem szyfrowanego komunikatora, np. Signal albo WhatsApp (na numer +48 531 455 995).',
              ),
            },
            {
              question:
                'Czy muszę sam jechać do sądu lub komornika, żeby zapoznać się z aktami mojej sprawy?',
              answer: paragraphs(
                'Nie. Po udzieleniu mi pełnomocnictwa mogę zapoznać się z aktami Twojej sprawy za Ciebie, w sądzie, prokuraturze, u komornika lub w urzędzie. O kosztach poinformuję Cię z góry. Jeśli wolisz, możesz też sam zrobić zdjęcia akt i przesłać mi je do analizy.',
              ),
            },
          ],
        },
        {
          name: 'Koszty',
          questions: [
            {
              question: 'Ile kosztuje pierwsza konsultacja?',
              answer: paragraphs(
                'Cena jest znana z góry i mieści się w przedziale od 369 do 615 zł brutto (300–500 zł netto). Jeśli powierzysz mi sprawę, koszt konsultacji zaliczam na poczet wynagrodzenia za jej prowadzenie.',
              ),
            },
            {
              question: 'Od czego zależy wynagrodzenie za prowadzenie sprawy?',
              answer: paragraphs(
                'Od rodzaju i stopnia skomplikowania sprawy, wysokości dochodzonego roszczenia, przewidywanego nakładu pracy i liczby czynności, np. rozpraw. W prostych, powtarzalnych sprawach od razu poznasz cenę ryczałtową za prowadzenie sprawy w danej instancji. W bardziej złożonych sprawach zasady wynagradzania ustalamy po analizie Twojej sytuacji i dokumentów, zawsze przed rozpoczęciem pracy, i potwierdzamy je w umowie.',
              ),
            },
            {
              question: 'Czy mogę płacić w ratach?',
              answer: paragraphs(
                'W uzasadnionych przypadkach możliwe jest rozłożenie wynagrodzenia na raty. Liczbę i terminy płatności rat ustalamy wspólnie, przed rozpoczęciem prowadzenia sprawy, w pisemnej umowie.',
              ),
            },
            {
              question: 'Czy sąd zwróci mi koszty zastępstwa, jeśli wygram?',
              answer: paragraphs(
                'Co do zasady strona przegrywająca zwraca stronie wygrywającej koszty procesu, w tym opłaty sądowe, koszty zastępstwa procesowego, opinii biegłych czy dojazdu świadków. Przy częściowym uwzględnieniu roszczenia koszty rozlicza się proporcjonalnie. Sąd zasądza je jednak w wysokości wynikającej z przepisów, która może być niższa niż wynagrodzenie ustalone w umowie z pełnomocnikiem. Zasądzone koszty trzeba też wyegzekwować od przeciwnika, jeżeli ten nie zapłaci ich dobrowolnie.',
              ),
            },
          ],
        },
        {
          name: 'Pilne sprawy',
          questions: [
            {
              question: 'Dostałem nakaz zapłaty. Co mam zrobić?',
              answer: paragraphs(
                'Zwykle masz dwa tygodnie od doręczenia nakazu zapłaty na złożenie od niego sprzeciwu lub zarzutów. Po tym terminie nakaz staje się prawomocny, a wierzyciel może skierować sprawę do komornika. Dlatego nie zwlekaj z kontaktem. Prześlij mi otrzymany nakaz wraz z pozwem oraz informację o dacie doręczenia tych dokumentów.',
                'Zapisz datę odbioru nakazu, np. w kalendarzu w telefonie lub na samym nakazie zapłaty, i zachowaj kopertę. Termin na wniesienie sprzeciwu lub zarzutów liczy się od doręczenia, a łatwo o pomyłkę.',
              ),
            },
            {
              question: 'Czy mogę nie odbierać pism z sądu?',
              answer: paragraphs(
                'Możesz, ale nie warto. Jeśli jesteś osobą fizyczną, a doręczane jest Ci pierwsze pismo w sprawie (np. pozew lub nakaz zapłaty), którego nie odbierzesz, sąd poinformuje o tym powoda i zobowiąże go do doręczenia pisma za pośrednictwem komornika. Komornik najpierw spróbuje doręczyć pismo pod wskazanym adresem, a następnie będzie ustalał Twój adres w rejestrze PESEL, bazach ZUS, organów podatkowych, banków i SKOK-ów. Jeśli dowie się o innym adresie, pod którym możesz zamieszkiwać, spróbuje doręczyć pismo także tam.',
                'Kolejne pisma w sprawie sąd uznaje za doręczone po 14 dniach od pierwszego awizo, a terminy na Twoją reakcję zaczynają wtedy biec. Nieodebranie pisma nie wstrzymuje sprawy, a może pozbawić Cię możliwości obrony, np. nakaz zapłaty może stać się prawomocny bez Twojej wiedzy. Treść pisma poznasz wtedy dopiero z akt sprawy w czytelni akt sądu.',
                'Lepiej odebrać pismo i od razu mi je przesłać.',
              ),
            },
            {
              question: 'Co zrobić, gdy komornik zajął konto lub wynagrodzenie?',
              answer: paragraphs(
                'Sprawdź, od kogo pochodzi zajęcie i na podstawie jakiego tytułu wykonawczego działa organ egzekucyjny (np. nakazu zapłaty, wyroku, decyzji administracyjnej lub podatkowej). Pismo od komornika lub innego organu jak najszybciej mi prześlij. Część środków, np. część wynagrodzenia i niektóre świadczenia, jest wolna od zajęcia.',
                'Jeżeli nie masz pisma od komornika, skontaktuj się z bankiem (jeśli zajęto rachunek bankowy) lub pracodawcą (najczęściej z działem kadr lub HR, jeśli zajęto wynagrodzenie za pracę) i ustal sygnaturę akt oraz oznaczenie organu egzekucyjnego. Z tymi informacjami zgłoś się do mnie niezwłocznie. W takich sprawach szybka reakcja często pozwala ograniczyć skutki egzekucji.',
                'Na czynności komornika można złożyć skargę, przeważnie w terminie tygodnia, więc liczy się czas. W zależności od sytuacji możliwy jest też wniosek o zawieszenie lub umorzenie egzekucji.',
                'Jeżeli o postępowaniu dowiedziałeś się dopiero z zajęcia konta lub wynagrodzenia za pracę, możliwe jest wniesienie sprzeciwu lub odpowiedzi na pozew w terminie, jeżeli wcześniej nakaz zapłaty lub pozew nie zostały Ci skutecznie doręczone. Możliwe jest też złożenie wniosku o przywrócenie terminu do wniesienia tych pism, jeżeli bez Twojej winy nie mogłeś ich złożyć wcześniej.',
              ),
            },
            {
              question:
                'Dostałem wezwanie do sądu, do prokuratury lub na Policję w sprawie karnej. Co mam zrobić?',
              answer: paragraphs(
                'Sprawdź w wezwaniu, w jakim charakterze Cię wzywają: świadka, podejrzanego czy oskarżonego. Podejrzany i oskarżony mają prawo do obrońcy i mogą odmówić składania wyjaśnień lub odpowiedzi na poszczególne pytania. Świadek ma obowiązek się stawić i mówić prawdę, ale może odmówić odpowiedzi na pytanie, jeśli naraziłaby go lub osobę mu najbliższą na odpowiedzialność karną. Może też odmówić składania zeznań, jeżeli osoba mu najbliższa jest podejrzanym lub oskarżonym. Świadek może także ustanowić pełnomocnika, jeżeli wymagają tego jego interesy w toczącym się postępowaniu.',
                'Nie ignoruj wezwania. Nieusprawiedliwione niestawiennictwo może skutkować przymusowym doprowadzeniem przez Policję. Jeśli nie możesz się stawić, zawiadom o tym organ, który Cię wezwał (sąd, prokuraturę lub Policję), i usprawiedliw swoją nieobecność. Gdy przyczyną jest choroba, co do zasady nie wystarczy zwykłe zwolnienie lekarskie (L4), tylko potrzebne jest zaświadczenie lekarza sądowego. Listę lekarzy sądowych znajdziesz na stronie sądu okręgowego właściwego dla organu, który Cię wezwał.',
                'Zanim stawisz się na wezwanie, skontaktuj się ze mną. Wystarczy telefon lub e-mail ze zdjęciem wezwania.',
              ),
            },
          ],
        },
      ],
    },
  ],
}
