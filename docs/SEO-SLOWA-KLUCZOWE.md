# Mapa słów kluczowych i plan treści bloga

Status: **propozycja do akceptacji klienta**. Nic z tego dokumentu nie jest jeszcze wpisane na stronę: teksty i tytuły na stronie pozostają w zatwierdzonej wersji. Po akceptacji tytuły i opisy trafią do pól SEO w danych startowych, a na działającej stronie do zakładki SEO w panelu.

## Zasady

- Jedna fraza główna = jeden adres. Ta sama fraza nie jest główna na dwóch stronach, żeby podstrony nie konkurowały ze sobą w Google.
- Pozycjonowanie idzie po specjalizacjach i problemach, z którymi ludzie przychodzą. „Katowice”, „online” i „cała Polska” są frazami pobocznymi: w opisach, nie na początku tytułów.
- Tytuł ma 30–60 znaków, opis 70–160 znaków (tego samego pilnuje `pnpm seo:audit`).
- Bez obietnic wyniku i bez superlatywów, zgodnie z zasadami informowania o działalności radcy prawnego.
- Frazy dobrano na podstawie treści strony i typowych pytań klientów. Nie zawierają danych o liczbie wyszukiwań. Po starcie warto je sprawdzić w Google Search Console (po 2–3 miesiącach) lub w Planerze słów kluczowych Google.

## Mapa stron

### Strona główna – `/`

- **Fraza główna:** kancelaria radcy prawnego Jerzy Wyszyński
- **Frazy poboczne:** radca prawny Jerzy Wyszyński, radca prawny online cała Polska, radca prawny Katowice, pomoc prawna pozew i komornik
- **Czego szuka odbiorca:** Ktoś zna nazwisko z polecenia albo szuka prawnika i porównuje kancelarie.
- **Proponowany meta title** (54 zn.): Jerzy Wyszyński Radca Prawny Kancelaria Radcy Prawnego
- **Proponowany meta description** (146 zn.): Pomoc radcy prawnego w sporach z bankami i windykacją, egzekucji komorniczej, sprawach rodzinnych i spadkowych. Konsultacje online i w Katowicach.
- **Proponowany H1:** bez zmian (tekst zatwierdzony)

### Spory z firmami windykacyjnymi – `/specjalizacje/spory-z-firmami-windykacyjnymi`

- **Fraza główna:** pozew od firmy windykacyjnej
- **Frazy poboczne:** pozew od firmy windykacyjnej co zrobić, wezwanie do zapłaty od funduszu sekurytyzacyjnego, przedawniony dług windykacja, cesja wierzytelności obrona, prawnik od windykacji online
- **Czego szuka odbiorca:** Osoba dostała pismo od windykatora lub funduszu i chce wiedzieć, czy musi płacić.
- **Proponowany meta title** (55 zn.): Pozew od firmy windykacyjnej – obrona | Jerzy Wyszyński
- **Proponowany meta description** (153 zn.): Masz pozew lub wezwanie od firmy windykacyjnej albo funduszu? Sprawdzam umowę cesji, przedawnienie i odsetki. Pomoc online w całej Polsce i w Katowicach.
- **Proponowany H1:** Spory z firmami windykacyjnymi

### Spory z bankami – `/specjalizacje/spory-z-bankami`

- **Fraza główna:** spór z bankiem o kredyt
- **Frazy poboczne:** sankcja kredytu darmowego, kredyt frankowy pozew, kredyt WIBOR pozew, rozliczenie z bankiem po wyroku, prawnik od kredytów online
- **Czego szuka odbiorca:** Kredytobiorca sprawdza, czy może zakwestionować umowę albo broni się przed pozwem banku.
- **Proponowany meta title** (56 zn.): Spór z bankiem o kredyt | Jerzy Wyszyński – radca prawny
- **Proponowany meta description** (140 zn.): Kredyt frankowy, WIBOR, sankcja kredytu darmowego, rozliczenie po wyroku. Analizuję umowę i prowadzę sprawę w sądzie. Online i w Katowicach.
- **Proponowany H1:** Spory z bankami

### Spory z firmami pożyczkowymi – `/specjalizacje/spory-z-firmami-pozyczkowymi`

- **Fraza główna:** pozew od firmy pożyczkowej
- **Frazy poboczne:** pozew za chwilówkę, klauzule abuzywne w umowie pożyczki, zbyt wysokie koszty pożyczki, chwilówki pomoc prawna, zwrot prowizji za pożyczkę
- **Czego szuka odbiorca:** Pożyczkobiorca widzi w piśmie kwotę dużo wyższą niż pożyczona.
- **Proponowany meta title** (58 zn.): Pozew od firmy pożyczkowej lub za chwilówkę | J. Wyszyński
- **Proponowany meta description** (150 zn.): Firma pożyczkowa żąda więcej, niż pożyczyłeś? Sprawdzam prowizje, odsetki i klauzule abuzywne, przygotowuję odpowiedź na pozew. Online i w Katowicach.
- **Proponowany H1:** Spory z firmami pożyczkowymi

### Sprawy cywilne w sądzie – `/specjalizacje/sprawy-cywilne-w-sadzie`

- **Fraza główna:** sprzeciw od nakazu zapłaty
- **Frazy poboczne:** zarzuty od nakazu zapłaty, odpowiedź na pozew prawnik, apelacja w sprawie cywilnej, nakaz zapłaty co robić, radca prawny w sądzie cywilnym
- **Czego szuka odbiorca:** Osoba odebrała przesyłkę z sądu i szuka pomocy, zanim minie termin.
- **Proponowany meta title** (52 zn.): Sprzeciw od nakazu zapłaty i pozew | Jerzy Wyszyński
- **Proponowany meta description** (147 zn.): Nakaz zapłaty lub pozew z sądu? Przygotowuję sprzeciwy, zarzuty, odpowiedzi na pozew i apelacje. Sprawdź termin z pouczenia. Online i w Katowicach.
- **Proponowany H1:** Sprawy cywilne w sądzie

### Egzekucja komornicza – `/specjalizacje/egzekucja-komornicza`

- **Fraza główna:** zajęcie komornicze konta
- **Frazy poboczne:** komornik zajął wynagrodzenie, skarga na czynności komornika, umorzenie egzekucji komorniczej, powództwo przeciwegzekucyjne, licytacja nieruchomości przez komornika
- **Czego szuka odbiorca:** Osoba straciła dostęp do pieniędzy na koncie albo dostała pismo od komornika.
- **Proponowany meta title** (53 zn.): Zajęcie komornicze konta lub pensji | Jerzy Wyszyński
- **Proponowany meta description** (146 zn.): Komornik zajął konto, pensję lub nieruchomość? Składam skargi na czynności komornika i wnioski o zawieszenie lub umorzenie. Online i w Katowicach.
- **Proponowany H1:** Egzekucja komornicza

### Wpisy w KRD i BIG InfoMonitor – `/specjalizacje/wpisy-krd-big-infomonitor`

- **Fraza główna:** usunięcie wpisu z KRD
- **Frazy poboczne:** wpis w KRD usunięcie, BIG InfoMonitor wykreślenie wpisu, sprzeciw do KRD, nieprawdziwy wpis w rejestrze dłużników, ERIF usunięcie wpisu
- **Czego szuka odbiorca:** Bank odmówił kredytu z powodu wpisu, z którym osoba się nie zgadza.
- **Proponowany meta title** (57 zn.): Usunięcie wpisu z KRD i BIG InfoMonitor | Jerzy Wyszyński
- **Proponowany meta description** (146 zn.): Nie zgadzasz się z wpisem w KRD, BIG InfoMonitor lub ERIF? Sprawdzam podstawę wpisu, wzywam wierzyciela i składam sprzeciw. Online i w Katowicach.
- **Proponowany H1:** Wpisy w KRD i BIG InfoMonitor

### Zakładanie i obsługa spółek – `/specjalizacje/zakladanie-i-obsluga-spolek`

- **Fraza główna:** założenie spółki z o.o.
- **Frazy poboczne:** prosta spółka akcyjna założenie, umowa spółki z o.o. prawnik, sprzedaż udziałów w spółce, zmiany w KRS prawnik, obsługa prawna spółki
- **Czego szuka odbiorca:** Przedsiębiorca wybiera formę działalności albo zmienia skład wspólników.
- **Proponowany meta title** (58 zn.): Założenie spółki z o.o. i obsługa prawna | Jerzy Wyszyński
- **Proponowany meta description** (148 zn.): Zakładam spółki z o.o., komandytowe i proste spółki akcyjne. Przygotowuję umowy, uchwały, sprzedaż udziałów i wnioski do KRS. Online i w Katowicach.
- **Proponowany H1:** Zakładanie i obsługa spółek

### Umowy – `/specjalizacje/umowy`

- **Fraza główna:** analiza umowy przez prawnika
- **Frazy poboczne:** sprawdzenie umowy przed podpisaniem, przygotowanie umowy B2B, prawnik od umów online, negocjowanie umowy z kontrahentem, spór o wykonanie umowy
- **Czego szuka odbiorca:** Ktoś ma projekt umowy i chce poznać ryzyka, zanim go podpisze.
- **Proponowany meta title** (46 zn.): Analiza umowy przez prawnika | Jerzy Wyszyński
- **Proponowany meta description** (140 zn.): Sporządzam i sprawdzam umowy B2B i konsumenckie, wskazuję niekorzystne zapisy i proponuję zmiany. Dokumenty prześlesz online z całej Polski.
- **Proponowany H1:** Umowy

### Rozwody – `/specjalizacje/rozwody`

- **Fraza główna:** rozwód z orzeczeniem o winie
- **Frazy poboczne:** rozwód bez orzekania o winie, pozew o rozwód prawnik, odpowiedź na pozew o rozwód, rozwód z dzieckiem alimenty, ile trwa rozwód
- **Czego szuka odbiorca:** Osoba rozważa rozwód albo dostała pozew i porównuje możliwe scenariusze.
- **Proponowany meta title** (54 zn.): Rozwód z orzeczeniem o winie lub bez | Jerzy Wyszyński
- **Proponowany meta description** (149 zn.): Rozwód z orzekaniem o winie lub bez, opieka nad dzieckiem, kontakty i alimenty. Omawiam możliwe rozwiązania i prowadzę sprawę. Online i w Katowicach.
- **Proponowany H1:** Rozwody

### Prawo rodzinne – `/specjalizacje/prawo-rodzinne`

- **Fraza główna:** podział majątku i alimenty
- **Frazy poboczne:** podział majątku po rozwodzie, podwyższenie alimentów pozew, kontakty z dzieckiem wniosek do sądu, ograniczenie władzy rodzicielskiej, prawnik od spraw rodzinnych
- **Czego szuka odbiorca:** Byli małżonkowie lub rodzice mają spór po rozstaniu.
- **Proponowany meta title** (53 zn.): Podział majątku, alimenty, kontakty | Jerzy Wyszyński
- **Proponowany meta description** (150 zn.): Podział majątku wspólnego, alimenty, kontakty z dzieckiem i władza rodzicielska. Pomagam ustalić strategię i przygotować pisma. Online i w Katowicach.
- **Proponowany H1:** Prawo rodzinne

### Spadki – `/specjalizacje/spadki`

- **Fraza główna:** stwierdzenie nabycia spadku
- **Frazy poboczne:** zachowek, odrzucenie spadku z długami, dział spadku prawnik, wydziedziczenie, spadek za granicą
- **Czego szuka odbiorca:** Rodzina po śmierci bliskiego porządkuje majątek albo boi się długów.
- **Proponowany meta title** (53 zn.): Stwierdzenie nabycia i dział spadku | Jerzy Wyszyński
- **Proponowany meta description** (149 zn.): Stwierdzenie nabycia spadku, dział spadku, odrzucenie spadku z długami i wydziedziczenie. Wyjaśniam terminy i prowadzę sprawę. Online i w Katowicach.
- **Proponowany H1:** Spadki

### Prawo karne – `/specjalizacje/prawo-karne`

- **Fraza główna:** obrona w sprawie karnej
- **Frazy poboczne:** obrońca podejrzanego radca prawny, pełnomocnik pokrzywdzonego, akt oskarżenia co dalej, warunkowe zwolnienie wniosek, przerwa w karze wniosek
- **Czego szuka odbiorca:** Podejrzany, oskarżony albo pokrzywdzony szuka pomocy przed czynnościami.
- **Proponowany meta title** (56 zn.): Obrona w sprawie karnej | Jerzy Wyszyński – radca prawny
- **Proponowany meta description** (146 zn.): Reprezentuję podejrzanych, oskarżonych i pokrzywdzonych. Przygotowuję też wnioski o warunkowe zwolnienie i przerwę w karze. Online i w Katowicach.
- **Proponowany H1:** Prawo karne

### Oferta – `/oferta`

- **Fraza główna:** ile kosztuje porada prawna
- **Frazy poboczne:** cennik radcy prawnego, porada prawna online cena, abonament prawny dla firmy, stawka godzinowa radcy prawnego
- **Czego szuka odbiorca:** Osoba chce poznać koszt przed umówieniem rozmowy.
- **Proponowany meta title** (53 zn.): Ile kosztuje porada prawna – cennik | Jerzy Wyszyński
- **Proponowany meta description**: bez zmian (obecny opis z cenami z oferty)
- **Proponowany H1:** bez zmian (tekst zatwierdzony)

### O mnie – `/o-mnie`

- **Fraza główna:** radca prawny Jerzy Wyszyński – doświadczenie
- **Frazy poboczne:** Jerzy Wyszyński radca prawny opinie, KT 4100 radca prawny, radca prawny OIRP Katowice
- **Czego szuka odbiorca:** Osoba sprawdza, kim jest prawnik, zanim powierzy mu sprawę.
- **Proponowany meta title** (47 zn.): O mnie – radca prawny Jerzy Wyszyński, Katowice
- **Proponowany meta description** (144 zn.): Kim jestem i jak pracuję: aplikacja radcowska ukończona w 2018 r., kancelaria w centrum Katowic, konsultacje online dla klientów z całej Polski.
- **Proponowany H1:** bez zmian (tekst zatwierdzony)

### Kontakt – `/kontakt`

- **Fraza główna:** kancelaria radcy prawnego kontakt
- **Frazy poboczne:** radca prawny Katowice centrum, radca prawny Katowice Skłodowskiej-Curie, telefon do radcy prawnego, radca prawny konsultacja po południu
- **Czego szuka odbiorca:** Osoba chce zadzwonić, napisać albo znaleźć adres.
- **Proponowany meta title** (45 zn.): Kontakt – Kancelaria Radcy Prawnego, Katowice
- **Proponowany meta description** (135 zn.): Zadzwoń, napisz lub zarezerwuj termin konsultacji online albo w kancelarii w centrum Katowic. Godziny, adres i dojazd w jednym miejscu.
- **Proponowany H1:** Kontakt

### Blog – `/blog`

- **Fraza główna:** blog prawniczy
- **Frazy poboczne:** porady prawne blog, artykuły o windykacji i kredytach, blog radcy prawnego
- **Czego szuka odbiorca:** Czytelnik szuka wyjaśnienia problemu prostym językiem.
- **Proponowany meta title** (56 zn.): Blog prawniczy – porady | Jerzy Wyszyński – radca prawny
- **Proponowany meta description** (146 zn.): Praktyczne artykuły o nakazach zapłaty, windykacji, kredytach, prawie rodzinnym, spadkach i prowadzeniu firmy. Pisze radca prawny Jerzy Wyszyński.
- **Proponowany H1:** Blog

## Pokrewne tematy na dwóch stronach

| Temat                 | Strona główna dla tematu      | Druga strona                                  | Podział                                                                            |
| --------------------- | ----------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------- |
| Nakaz zapłaty         | Sprawy cywilne w sądzie       | Spory z firmami windykacyjnymi                | pierwsza: samo pismo z sądu i termin; druga: powód jest windykatorem lub funduszem |
| Alimenty              | Prawo rodzinne                | Rozwody                                       | pierwsza: osobna sprawa o alimenty; druga: alimenty ustalane w wyroku rozwodowym   |
| Odrzucenie spadku     | Spadki                        | wpis o odrzuceniu spadku w imieniu dzieci     | specjalizacja: ogólnie; wpis: tylko sytuacja dziecka                               |
| Usunięcie wpisu z KRD | Wpisy w KRD i BIG InfoMonitor | wpis „Jak wykreślić się z rejestru dłużników” | specjalizacja: pomoc kancelarii; wpis: poradnik krok po kroku                      |

## Do decyzji klienta

1. Akceptacja tytułów i opisów (można zmienić pojedyncze pozycje).
2. **Spadki:** fraza „zachowek” ma duże znaczenie dla tej tematyki, ale zatwierdzony tekst strony o zachowku nie wspomina. Jeśli kancelaria prowadzi takie sprawy, warto dodać to przy uzupełnianiu treści.
3. **Sprawy cywilne, Rozwody i Spadki** mają puste sekcje „do uzupełnienia”. Krótka podstrona ma mniejsze szanse w Google, więc te treści są ważniejsze niż nowe wpisy.
4. **Kategorie bloga** nie mają opisów (w panelu: Kategorie → Opis). Wystarczą 2–3 zdania na kategorię.
5. **O mnie:** potwierdzenie przynależności do OIRP Katowice, która jest podana w danych strukturalnych.

## Plan treści bloga

Cztery pierwsze artykuły są najważniejsze. Po ich opublikowaniu kafelki „Otrzymałeś/otrzymałaś jedno z tych pism?” na stronie głównej będą linkować do nich zamiast do specjalizacji (zmiana linku w panelu: Strony → Strona główna).

| Nr  | Temat                                                                | Fraza z długiego ogona                  | Link do specjalizacji          | Kafelek na stronie głównej                                                            |
| --- | -------------------------------------------------------------------- | --------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------- |
| 1   | Wezwanie do zapłaty od windykatora – co zrobić krok po kroku         | wezwanie do zapłaty co zrobić           | Spory z firmami windykacyjnymi | kafelek 1: „Wezwanie do zapłaty od wierzyciela lub windykatora”                       |
| 2   | Nakaz zapłaty lub pozew z sądu – jak czytać pismo i pilnować terminu | dostałem nakaz zapłaty co dalej         | Sprawy cywilne w sądzie        | kafelek 2: „Pozew lub nakaz zapłaty z sądu”                                           |
| 3   | Pismo od komornika o zajęciu konta lub pensji – co możesz zrobić     | pismo od komornika co robić             | Egzekucja komornicza           | kafelek 3: „Zawiadomienie o zajęciu konta, wynagrodzenia lub inne pismo od komornika” |
| 4   | Wezwanie na Policję lub do prokuratury – świadek czy podejrzany      | wezwanie na policję w jakim charakterze | Prawo karne                    | kafelek 4: „Wezwanie na Policję, do prokuratury lub do sądu”                          |
| 5   | Kiedy dług się przedawnia i jak to sprawdzić w piśmie od windykatora | po ilu latach przedawnia się dług       | Spory z firmami windykacyjnymi | –                                                                                     |
| 6   | Sankcja kredytu darmowego – kiedy w ogóle wchodzi w grę              | sankcja kredytu darmowego warunki       | Spory z bankami                | –                                                                                     |
| 7   | Chwilówka: ile naprawdę musisz oddać firmie pożyczkowej              | ile trzeba oddać za chwilówkę           | Spory z firmami pożyczkowymi   | –                                                                                     |
| 8   | Ile pieniędzy komornik musi zostawić na koncie i z pensji            | ile komornik może zabrać z konta        | Egzekucja komornicza           | –                                                                                     |
| 9   | Rozwód z orzeczeniem o winie czy bez – czym się różnią skutki        | rozwód z winy skutki                    | Rozwody                        | –                                                                                     |
| 10  | Zachowek – komu przysługuje i od czego zależy jego wysokość          | komu należy się zachowek                | Spadki                         | –                                                                                     |
| 11  | Na co spojrzeć w umowie B2B przed podpisaniem                        | umowa B2B na co zwrócić uwagę           | Umowy                          | –                                                                                     |
| 12  | Spółka z o.o. czy jednoosobowa działalność – pytania przed decyzją   | spółka z o.o. czy działalność           | Zakładanie i obsługa spółek    | –                                                                                     |

Wskazówki do pisania:

- Odpowiedź na pytanie z tytułu w pierwszym akapicie, dopiero potem szczegóły.
- Śródtytuły w formie pytań, które zadają klienci; na końcu lista dokumentów do przygotowania.
- Link do wskazanej specjalizacji w treści i pole „Powiązane specjalizacje” w panelu.
- Terminy i kwoty z podaną podstawą prawną i datą. Po zmianie przepisów poprawić treść wpisu: data „Aktualizacja” pojawi się sama.
