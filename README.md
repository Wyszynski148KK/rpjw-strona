# rpjw.pl – strona Kancelarii Radcy Prawnego Jerzego Wyszyńskiego

> Szkic – dokument będzie uzupełniany w kolejnych etapach.

Strona internetowa kancelarii radcy prawnego w Katowicach z panelem administracyjnym. Główne cele strony: umówienie konsultacji (online lub w kancelarii) przez kalendarz Cal.com z płatnością przy rezerwacji oraz kontakt telefoniczny i mailowy.

## Zakres

- Strona publiczna: strona główna, 12 podstron specjalizacji, oferta, o mnie, blog z kategoriami, kontakt, rezerwacja, wyszukiwarka, mapa strony, dokumenty prawne, strony systemowe (404, 500, podziękowanie, potwierdzenie rezerwacji, nieudana płatność).
- Panel administracyjny (`/admin`): strony z edytorem bloków i podglądem na żywo, specjalizacje, blog z asystentem AI, opinie Google, media, zapytania z formularza, rezerwacje z Cal.com, przekierowania 301, ustawienia globalne, użytkownicy.
- SEO: renderowanie po stronie serwera, metadane i dane strukturalne dla każdej trasy, sitemap, robots, przekierowania przy zmianie adresu, IndexNow.
- Zgody cookies zgodne z Google Consent Mode v2.

## Stack

| Obszar | Technologia |
|---|---|
| Aplikacja | Next.js (App Router, TypeScript strict), React Server Components |
| CMS | Payload CMS 3 (w tej samej aplikacji), edytor Lexical |
| Baza danych | PostgreSQL (`@payloadcms/db-postgres`) |
| Style | CSS Modules + globalne `src/styles/tokens.css` i `base.css`, fonty Jost i Manrope (`next/font`) |
| Formularze i walidacja | react-hook-form, zod |
| Rezerwacje i płatności | Cal.com (embed), Stripe przez Cal.com |
| AI | Vercel AI SDK, dostawca wybierany zmiennymi środowiskowymi |
| Testy | Vitest + Testing Library, Playwright + axe-core |
| Hosting | VPS (Ubuntu 24.04), Docker, Caddy |
| Menedżer pakietów | pnpm |

## Wymagania

- Node.js 22 (wersja w `.nvmrc`)
- pnpm (przez Corepack: `corepack enable`)
- PostgreSQL 16+ (lokalnie lub w Dockerze)
- Docker i Docker Compose (opcjonalnie, do bazy i środowiska zbliżonego do produkcji)

## Uruchomienie lokalne (szkic)

1. Sklonuj repozytorium i przejdź do katalogu projektu.
2. Ustaw wersję Node: `nvm use` i włącz pnpm: `corepack enable`.
3. Zainstaluj zależności: `pnpm install`.
4. Skopiuj plik zmiennych środowiskowych: `cp .env.example .env` i uzupełnij wartości.
5. Uruchom bazę danych, np.:
   ```bash
   docker run --name rpjw-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=rpjw -p 5432:5432 -d postgres:16
   ```
6. Zastosuj migracje: `pnpm payload migrate`.
7. Wypełnij bazę danymi startowymi: `pnpm seed`.
8. Uruchom serwer deweloperski: `pnpm dev`.
9. Strona: http://localhost:3000, panel: http://localhost:3000/admin.

### Zmienne środowiskowe (szkic)

| Zmienna | Opis |
|---|---|
| `DATABASE_URI` | adres bazy PostgreSQL |
| `PAYLOAD_SECRET` | sekret Payload (losowy, min. 32 znaki) |
| `NEXT_PUBLIC_SITE_URL` | adres strony, np. `http://localhost:3000` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | wysyłka e-maili (reset hasła, kopie zapytań) |
| `CALCOM_API_KEY`, `CALCOM_WEBHOOK_SECRET` | zatwierdzanie spotkań i webhook rezerwacji |
| `NEXT_PUBLIC_CALCOM_LINK` | link do kalendarza osadzanego na stronie |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | ochrona formularzy przed spamem |
| `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY`, `AI_MONTHLY_BUDGET` | asystent AI w panelu |
| `INDEXNOW_KEY` | powiadamianie wyszukiwarek o zmianach |

Ostateczna lista powstanie razem z plikiem `.env.example`. Sekrety tylko w zmiennych środowiskowych, nigdy w kodzie ani po stronie klienta (poza `NEXT_PUBLIC_*`).

## Komendy

| Komenda | Opis |
|---|---|
| `pnpm dev` | serwer deweloperski |
| `pnpm build` | build produkcyjny |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | sprawdzenie typów TypeScript |
| `pnpm test` | testy jednostkowe (Vitest) |
| `pnpm test:e2e` | testy end-to-end (Playwright + axe-core) |
| `pnpm seed` | dane startowe |
| `pnpm generate:types` | generowanie typów Payload do `src/types/payload-types.ts` |
| `pnpm payload migrate:create` | nowa migracja bazy |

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
```

Szczegółowe zasady projektu (kod, SEO, treści, struktura komponentów) są opisane w pliku instrukcji projektu w katalogu głównym.

## Wdrożenie (szkic)

Produkcja: VPS w Niemczech, Docker (aplikacja + PostgreSQL), Caddy jako reverse proxy z automatycznym HTTPS. Poczta i DNS domeny w lh.pl. Szczegóły zostaną opisane w etapie wdrożenia.
