# rpjw.pl – strona Kancelarii Radcy Prawnego Jerzego Wyszyńskiego

> Dokument będzie uzupełniany w kolejnych etapach.

Strona internetowa kancelarii radcy prawnego w Katowicach z panelem administracyjnym. Główne cele strony: umówienie konsultacji (online lub w kancelarii) przez kalendarz Cal.com z płatnością przy rezerwacji oraz kontakt telefoniczny i mailowy.

## Zakres

- Strona publiczna: strona główna, 12 podstron specjalizacji, oferta, o mnie, blog z kategoriami, kontakt, rezerwacja, wyszukiwarka, mapa strony, dokumenty prawne, strony systemowe (404, 500, podziękowanie, potwierdzenie rezerwacji, nieudana płatność).
- Panel administracyjny (`/admin`): strony z edytorem bloków i podglądem na żywo, specjalizacje, blog z asystentem AI, opinie Google, media, zapytania z formularza, rezerwacje z Cal.com, przekierowania 301, ustawienia globalne, użytkownicy.
- SEO: renderowanie po stronie serwera, metadane i dane strukturalne dla każdej trasy, sitemap, robots, przekierowania przy zmianie adresu, IndexNow.
- Zgody cookies zgodne z Google Consent Mode v2.

## Stack

| Obszar                 | Technologia                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| Aplikacja              | Next.js (App Router, TypeScript strict), React Server Components                                |
| CMS                    | Payload CMS 3 (w tej samej aplikacji), edytor Lexical                                           |
| Baza danych            | PostgreSQL (`@payloadcms/db-postgres`)                                                          |
| Style                  | CSS Modules + globalne `src/styles/tokens.css` i `base.css`, fonty Jost i Manrope (`next/font`) |
| Formularze i walidacja | react-hook-form, zod                                                                            |
| Rezerwacje i płatności | Cal.com (embed), Stripe przez Cal.com                                                           |
| AI                     | Vercel AI SDK, dostawca wybierany zmiennymi środowiskowymi                                      |
| Testy                  | Vitest + Testing Library, Playwright + axe-core                                                 |
| Hosting                | VPS (Ubuntu 24.04), Docker, Caddy                                                               |
| Menedżer pakietów      | pnpm                                                                                            |

## Wymagania

- Node.js 22.12 lub nowszy (wersja docelowa w `.nvmrc`)
- pnpm 12 (przez Corepack: `corepack enable`; wersja zapisana w `packageManager` w `package.json`)
- Docker i Docker Compose – lokalna baza PostgreSQL 16 z `docker-compose.dev.yml`
- Git

## Uruchomienie lokalne

1. Sklonuj repozytorium i przejdź do katalogu projektu.
2. Ustaw wersję Node i włącz pnpm:
   ```bash
   nvm use
   corepack enable
   ```
3. Zainstaluj zależności:
   ```bash
   pnpm install
   ```
4. Skopiuj plik zmiennych środowiskowych i uzupełnij co najmniej `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL` i `NEXT_PUBLIC_SITE_ENV`:
   ```bash
   cp .env.example .env
   ```
   Wartości do pracy lokalnej:
   ```dotenv
   DATABASE_URL=postgres://postgres:postgres@localhost:5433/rpjw
   PAYLOAD_SECRET=<losowy ciąg, np. wynik: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_SITE_ENV=development
   ```
5. Uruchom bazę danych (PostgreSQL 16, dane w wolumenie `pgdata`, port **5433**, żeby nie kolidować z innym Postgresem na 5432):
   ```bash
   docker compose -f docker-compose.dev.yml up -d --wait
   ```
   Inny port: `POSTGRES_PORT=5434 docker compose -f docker-compose.dev.yml up -d` i ten sam port w `DATABASE_URL`.
6. Uruchom serwer deweloperski:
   ```bash
   pnpm dev
   ```
   W trybie deweloperskim Payload sam synchronizuje schemat bazy. Migracje (`pnpm payload migrate:create`, `pnpm payload migrate`) będą potrzebne przed pierwszym wdrożeniem.
7. Otwórz panel http://localhost:3000/admin i załóż pierwsze konto administratora.
8. (Opcjonalnie) wczytaj dane startowe: `pnpm seed`.
9. Sprawdź stan aplikacji: http://localhost:3000/api/health – odpowiedź `{"status":"ok","database":"connected"}`.

Zatrzymanie bazy: `docker compose -f docker-compose.dev.yml down` (dodaj `-v`, żeby usunąć dane).

### Testy

- Jednostkowe: `pnpm test` (Vitest + Testing Library, pliki `*.test.ts(x)` obok kodu, setup w `tests/setup.ts`).
- E2E: przy pierwszym uruchomieniu zainstaluj przeglądarki `pnpm exec playwright install chromium webkit firefox`, potem `pnpm test:e2e`. Playwright sam uruchamia `pnpm dev` (lub używa działającego serwera) i testuje w 4 projektach: `mobile` (Pixel 7), `tablet` (iPad gen 7), `desktop-chrome`, `desktop-webkit`. Wymaga działającej bazy. Jeden projekt: `pnpm test:e2e --project=mobile`. Z `E2E_SERVER=build` Playwright uruchamia zbudowaną aplikację (`pnpm start`) zamiast `pnpm dev` – tak działa CI (testy `/dev/ui` są wtedy pomijane). Porównania zrzutów ekranu działają tylko na Windows (wzorce `*-win32.png`).
- E2E pierwszego seeda: `pnpm test:e2e:seed` – sprawdza, że strona główna zwraca 404 na pustej bazie, a po `pnpm seed` od razu 200 (bez restartu). Wymaga `pnpm build` i osobnej, pustej bazy po migracjach w `E2E_SEED_DATABASE_URL` (nigdy deweloperskiej `rpjw`); serwer startuje na porcie 3100, a test czyści `.next/cache/fetch-cache`.

- Ścieżki klienta: `pnpm test:e2e:journeys` – specjalizacja → rezerwacja (atrapa Cal.com i webhook) → potwierdzenie, wyszukanie wpisu → kontakt, cała ścieżka samą klawiaturą, axe na wszystkich trasach z sitemapy, nagłówki bezpieczeństwa i CSP. Urządzenia: Pixel 7, iPhone 14, iPad, Chrome 1440 i 1920, Safari 1440, Firefox 1440. Wymaga `pnpm build` i bazy w `E2E_JOURNEYS_DATABASE_URL` (nazwa kończy się na `_e2e_journeys`, test tworzy ją od nowa); port 3500.
- Lighthouse: `pnpm lighthouse` – budżety z `lighthouserc.json` (Performance ≥ 90 mobile, Accessibility 100, Best Practices ≥ 95, SEO 100, CLS ≤ 0,05), po 3 przebiegi na 6 stronach, raport HTML w `lighthouse-report/`. Wymaga Chrome, buildu z `NEXT_PUBLIC_SITE_ENV` innym niż `staging`, wolnego portu 3600 oraz `DATABASE_URL` wskazującego bazę po testach ścieżek klienta.
- Analiza bundla: `pnpm analyze` – raport w `.next/analyze/client.html`. Analizator działa tylko z webpackiem, dlatego komenda nadpisuje katalog `.next`; przed `pnpm start` i testami e2e uruchom ponownie `pnpm build`.

- Pełne CI lokalnie: `pnpm ci:local` – odtwarza `.github/workflows/ci.yml`: kopiuje pliki repozytorium (bez `.env` i plików ignorowanych) do katalogu tymczasowego `rpjw-ci-local`, uruchamia osobne kontenery PostgreSQL (port 55432) i Mailpit, a potem lint, typy, testy jednostkowe i integracyjne, walidację Caddy, build, wszystkie konfiguracje `playwright.*.config.ts`, audyt SEO i build stagingu. Na końcu wypisuje podsumowanie i ścieżkę do logów. Wymaga działającego Dockera i wolnych portów 3000, 3100, 3200, 3300, 3400, 3500 i 3600 (zatrzymaj `pnpm dev`). Baza deweloperska nie jest używana. Jedyna różnica w testach: zestawy z `fullyParallel` w konfiguracji idą lokalnie na maks. 4 workerach (CI: 1), a zrzuty ekranu są porównywane, bo wzorce istnieją tylko dla Windows. Tylko wybrane części z wymaganymi krokami: `pnpm ci:local --only=e2e-forms,e2e-panel`. Test `tests/ci/ciLocal.test.ts` pilnuje, żeby lista kroków zgadzała się z workflow.

### Zmienne środowiskowe

Pełna lista w `.env.example`. Sekrety tylko w zmiennych środowiskowych, nigdy w kodzie ani po stronie klienta (poza `NEXT_PUBLIC_*`).

| Zmienna                                                                                                             | Opis                                                    |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `DATABASE_URL`                                                                                                      | adres bazy PostgreSQL                                   |
| `PAYLOAD_SECRET`                                                                                                    | sekret Payload (losowy, min. 32 znaki)                  |
| `NEXT_PUBLIC_SITE_URL`                                                                                              | adres strony, np. `http://localhost:3000`               |
| `NEXT_PUBLIC_SITE_ENV`                                                                                              | `development`, `staging` lub `production`               |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`                                                                  | serwer poczty wychodzącej                               |
| `MAIL_FROM`, `MAIL_TO`                                                                                              | nadawca wiadomości i adres, na który trafiają zapytania |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`                                                            | ochrona formularzy przed spamem (Cloudflare Turnstile)  |
| `NEXT_PUBLIC_CALCOM_USERNAME`                                                                                       | nazwa użytkownika Cal.com                               |
| `NEXT_PUBLIC_CALCOM_EVENT_ONLINE`, `NEXT_PUBLIC_CALCOM_EVENT_OFFICE`                                                | typy wydarzeń: konsultacja online i w kancelarii        |
| `CALCOM_WEBHOOK_SECRET`                                                                                             | weryfikacja webhooka rezerwacji                         |
| `CALCOM_API_KEY`                                                                                                    | API Cal.com (zatwierdzanie spotkań)                     |
| `AI_ENABLED`, `AI_MOCK`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `AI_MONTHLY_TOKEN_LIMIT`, `AI_STYLE_SAMPLES_LIMIT` | asystent AI w panelu                                    |
| `INDEXNOW_KEY`                                                                                                      | powiadamianie wyszukiwarek o zmianach                   |

## Komendy

| Komenda                         | Opis                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| `pnpm dev`                      | serwer deweloperski                                                                                 |
| `pnpm build`                    | build produkcyjny                                                                                   |
| `pnpm start`                    | uruchomienie buildu (`.next/standalone/server.js`, jak w Dockerze)                                  |
| `pnpm lint`                     | ESLint (next, TypeScript, jsx-a11y, import/order) i Stylelint                                       |
| `pnpm typecheck`                | sprawdzenie typów TypeScript                                                                        |
| `pnpm test` / `pnpm test:watch` | testy jednostkowe (Vitest)                                                                          |
| `pnpm test:e2e`                 | testy end-to-end (Playwright + axe-core)                                                            |
| `pnpm test:e2e:external`        | e2e z prawdziwym Cal.com (tag `@external`, tylko Chromium, poza CI)                                 |
| `pnpm test:e2e:consent`         | e2e zgód i GTM (`E2E_CONSENT_DATABASE_URL`, build z `NEXT_PUBLIC_SITE_ENV=production`)              |
| `pnpm test:e2e:seo`             | e2e SEO: sitemapa, robots, llms.txt, 301 (`E2E_SEO_DATABASE_URL`, build, wolny port 3000)           |
| `pnpm seo:audit`                | audyt SEO działającej strony: `pnpm seo:audit https://rpjw.pl` (domyślnie localhost:3000)           |
| `pnpm test:e2e:reviews`         | e2e opinii Google: karuzela i panel (`E2E_REVIEWS_DATABASE_URL`, build, wolny port 3000)            |
| `pnpm test:e2e:ai`              | e2e asystenta AI w panelu z odpowiedziami testowymi (`E2E_AI_DATABASE_URL`, build, wolny port 3000) |
| `pnpm test:e2e:journeys`        | e2e ścieżek klienta, dostępności i nagłówków w 3 przeglądarkach (`E2E_JOURNEYS_DATABASE_URL`)       |
| `pnpm lighthouse`               | Lighthouse CI z budżetami jakości (`lighthouserc.json`)                                             |
| `pnpm analyze`                  | analiza bundla klienta (nadpisuje `.next`)                                                          |
| `pnpm test:e2e:seed`            | e2e pierwszego seeda na pustej bazie (`E2E_SEED_DATABASE_URL`)                                      |
| `pnpm ci:local`                 | to samo co CI na GitHubie, na czystej kopii repozytorium i czystych bazach (przed każdym pushem)    |
| `pnpm format`                   | formatowanie Prettierem                                                                             |
| `pnpm seed`                     | dane startowe                                                                                       |
| `pnpm style-samples:generate`   | próbki stylu z `_design/probki-stylu/wpisy` → `src/payload/seed/data/styleSamples.json`             |
| `pnpm seed:ai-style`            | próbki stylu z JSON do „Styl autora”                                                                |
| `pnpm generate:types`           | generowanie typów Payload do `src/types/payload-types.ts`                                           |
| `pnpm generate:importmap`       | odświeżenie mapy komponentów panelu                                                                 |
| `pnpm payload migrate:create`   | nowa migracja bazy (`src/payload/migrations/`)                                                      |

## Struktura katalogów

```
src/
  app/(frontend)/    trasy strony publicznej
  app/(payload)/     panel i API Payload (generowane)
  payload/           konfiguracja CMS: collections, globals, blocks, fields, access, hooks, endpoints, seed
  components/        komponenty frontendu: ui, layout, blocks, sections, blog, forms, booking, consent, seo, admin
  lib/               logika bez UI: ai, seo, email, security, calcom, payload, validation, utils
  hooks/  config/  styles/  types/
tests/e2e/           testy Playwright
tests/setup.ts       konfiguracja Vitest
tools/stylelint/     reguła Stylelint zakazująca komentarzy w CSS
```

Szczegółowe zasady projektu (kod, SEO, treści, struktura komponentów) są opisane w pliku instrukcji projektu w katalogu głównym.

## Wdrożenie

Produkcja i staging: VPS Hostinger KVM 1 w Niemczech, Docker (aplikacja w obrazie Next.js standalone + PostgreSQL), Caddy jako reverse proxy z automatycznym HTTPS. Poczta i DNS domeny w lh.pl. Pliki serwera w `deploy/`, `Dockerfile` w katalogu głównym. Pełna instrukcja (konfiguracja serwera, DNS, wdrożenie, backup, odtwarzanie, rotacja sekretów): [docs/DEPLOY.md](docs/DEPLOY.md).
