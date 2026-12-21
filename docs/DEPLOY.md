# Wdrożenie – VPS Hostinger KVM 1

Produkcja i staging działają na jednym serwerze VPS (Hostinger KVM 1, Niemcy) w kontenerach Docker:

| Usługa        | Rola                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------- |
| `postgres`    | PostgreSQL 16, bazy `rpjw_prod` i `rpjw_staging` (osobni użytkownicy), bez publicznego portu |
| `app-prod`    | aplikacja (Next.js + Payload) dla `rpjw.pl`, media w wolumenie `rpjw_media-prod`             |
| `app-staging` | aplikacja dla `test.rpjw.pl`, media w wolumenie `rpjw_media-staging`                         |
| `caddy`       | reverse proxy, HTTPS (Let's Encrypt), kompresja, nagłówki bezpieczeństwa                     |

Pliki w repozytorium:

```
Dockerfile                       obraz aplikacji (Next standalone) i obraz narzędziowy (target tools)
deploy/docker-compose.yml        usługi na serwerze
deploy/Caddyfile                 domeny, HTTPS, basic auth stagingu, przełącznik COMING_SOON
deploy/caddy/old-domain.caddy    blok starej domeny (włączany tylko przy niepustym OLD_DOMAIN)
deploy/coming-soon/              statyczna strona „w przygotowaniu” dla rpjw.pl (punkt 11)
deploy/postgres/init/            tworzenie baz i użytkowników przy pierwszym starcie Postgresa
deploy/.env.example              zmienne dla docker compose (domena, obrazy, hasła baz, basic auth, backup)
deploy/.env.prod.example         zmienne aplikacji produkcyjnej
deploy/.env.staging.example      zmienne aplikacji stagingowej
deploy/scripts/server-setup.sh   pierwsza konfiguracja serwera (jako root)
deploy/scripts/deploy.sh         wdrożenie z kontrolą /api/health i automatycznym wycofaniem
deploy/scripts/sync-files.sh     instalacja plików deploy/ na serwerze (wywoływana przez GitHub Actions)
deploy/scripts/backup.sh         nocny backup baz i mediów, rotacja, kopia zewnętrzna (rclone)
deploy/scripts/restore.sh        odtwarzanie z kopii
```

Na serwerze katalog `deploy/` z repozytorium odpowiada katalogowi `/opt/rpjw`.

Wdrożenia nowych wersji wykonuje GitHub Actions – przepływ gałęzi, sekrety i zmienne repozytorium opisuje punkt 10. Punkty 1 i 5 opisują ręczną drogę (awaryjną).

## 1. Obrazy aplikacji

Zmienne `NEXT_PUBLIC_*` są wkompilowywane w obraz w trakcie builda, dlatego produkcja i staging mają **osobne obrazy** (tagi `prod` i `staging`) budowane z różnymi argumentami. Obrazy trafiają do GitHub Container Registry (`ghcr.io/wyszynski148kk/rpjw-strona`, nazwa małymi literami).

GitHub Actions buduje obrazy automatycznie i oznacza je dwoma tagami: niezmiennym `staging-<sha>` / `prod-<sha>` (konkretny commit) i ruchomym `staging` / `prod` (ostatnie wdrożenie). Ręczny build jest potrzebny tylko awaryjnie albo dla obrazu `tools`.

Build i wysłanie ręcznie (PowerShell, z katalogu repozytorium; token GitHub z uprawnieniem `write:packages`):

```powershell
docker login ghcr.io -u <login-github>
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://test.rpjw.pl --build-arg NEXT_PUBLIC_SITE_ENV=staging -t ghcr.io/wyszynski148kk/rpjw-strona:staging .
docker push ghcr.io/wyszynski148kk/rpjw-strona:staging
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://rpjw.pl --build-arg NEXT_PUBLIC_SITE_ENV=production -t ghcr.io/wyszynski148kk/rpjw-strona:prod .
docker push ghcr.io/wyszynski148kk/rpjw-strona:prod
docker build --target tools -t ghcr.io/wyszynski148kk/rpjw-strona:tools-prod .
docker push ghcr.io/wyszynski148kk/rpjw-strona:tools-prod
```

Opcjonalne argumenty builda Cal.com: `NEXT_PUBLIC_CALCOM_USERNAME`, `NEXT_PUBLIC_CALCOM_EVENT_ONLINE`, `NEXT_PUBLIC_CALCOM_EVENT_OFFICE`, `NEXT_PUBLIC_CALCOM_EVENT_CLIENT_PLACE`. Puste oznaczają wartości domyślne z `src/config/calcom.ts` (konto `rprjerzywyszynski`).

Obraz `tools` zawiera źródła i zależności (bez builda) i służy do jednorazowych zadań, których nie da się wykonać w obrazie standalone, np. `pnpm seed`. Po skonfigurowaniu GitHub Actions każde wdrożenie buduje go samo (`tools-staging`, `tools-prod`, z tego samego commita co aplikacja), a `deploy.sh` pobiera go na serwer – ręczny build potrzebny jest tylko przy pierwszym uruchomieniu.

## 2. Pierwsza konfiguracja serwera

### 2.1. Panel Hostinger

1. VPS → system operacyjny: **Ubuntu 24.04** (czysty, bez panelu). Skrypt działa też na Ubuntu 26.04.
2. Dodaj swój publiczny klucz SSH (VPS → Ustawienia → Klucze SSH). Jeśli nie masz klucza, w PowerShell: `ssh-keygen -t ed25519 -C "rpjw-vps"`, klucz publiczny jest w `C:\Users\<użytkownik>\.ssh\id_ed25519.pub`.
3. Zanotuj adres IPv4 i IPv6 serwera.

### 2.2. Skrypt server-setup.sh

PowerShell (z katalogu repozytorium):

```powershell
scp deploy/scripts/server-setup.sh root@<IP>:/root/
ssh root@<IP>
```

Na serwerze (jako root):

```bash
bash /root/server-setup.sh
```

Skrypt:

- aktualizuje system i instaluje ufw, fail2ban, unattended-upgrades, rclone,
- ustawia strefę czasową Europe/Warsaw,
- tworzy użytkownika `deploy` (grupy `sudo` i `docker`), kopiuje mu klucze z `/root/.ssh/authorized_keys` (albo z `SSH_PUBLIC_KEY="ssh-ed25519 ..." bash server-setup.sh`) i prosi o hasło do sudo,
- instaluje Docker Engine i Docker Compose, ustawia rotację logów Dockera (10 MB × 3),
- włącza zaporę: 22/tcp, 80/tcp, 443/tcp i 443/udp (HTTP/3),
- włącza fail2ban dla SSH i automatyczne aktualizacje bezpieczeństwa (ewentualny restart o 04:30, po backupie),
- zakłada swap 2 GB,
- tworzy `/opt/rpjw` i `/var/backups/rpjw`,
- na końcu wyłącza logowanie roota i hasłem (tylko klucz SSH, tylko użytkownik `deploy`).

**Nie zamykaj sesji root**, dopóki w nowym oknie nie sprawdzisz:

```powershell
ssh deploy@<IP>
```

```bash
sudo -v
docker ps
```

Uwaga: porty opublikowane przez Docker (tu tylko 80 i 443 Caddy) omijają ufw. Postgres i aplikacje nie publikują portów.

### 2.3. Pliki aplikacji na serwerze

Ręczne kopiowanie jest potrzebne tylko raz, przy pierwszej konfiguracji serwera. Później każde wdrożenie z GitHub Actions samo synchronizuje `scripts/`, `docker-compose.yml`, `Caddyfile`, `caddy/`, `postgres/` i `coming-soon/` (punkt 10.2) – ręczne `scp` plików `deploy/` nie jest potrzebne.

PowerShell (z katalogu repozytorium):

```powershell
scp -r deploy/docker-compose.yml deploy/Caddyfile deploy/caddy deploy/postgres deploy/scripts deploy/coming-soon deploy/.env.example deploy/.env.prod.example deploy/.env.staging.example deploy@<IP>:/opt/rpjw/
```

Na serwerze (jako `deploy`):

```bash
cd /opt/rpjw
chmod +x scripts/*.sh postgres/init/*.sh
cp .env.example .env
cp .env.prod.example .env.prod
cp .env.staging.example .env.staging
chmod 600 .env .env.prod .env.staging
```

### 2.4. Sekrety

Generowanie losowych wartości (na serwerze):

```bash
openssl rand -hex 32
```

`/opt/rpjw/.env`:

| Zmienna                     | Wartość                                                                        |
| --------------------------- | ------------------------------------------------------------------------------ |
| `DOMAIN`                    | `rpjw.pl`                                                                      |
| `OLD_DOMAIN`                | stara domena `jerzywyszynski.pl`; ustaw dopiero, gdy jej DNS wskazuje na VPS   |
| `COMING_SOON`               | `true` = strona „w przygotowaniu” na `rpjw.pl` (punkt 11), domyślnie `false`   |
| `ACME_EMAIL`                | adres do powiadomień Let's Encrypt, np. `j.wyszynski@rpjw.pl`                  |
| `IMAGE_REPO`                | `ghcr.io/wyszynski148kk/rpjw-strona`                                           |
| `POSTGRES_PASSWORD`         | hasło superużytkownika `postgres` (losowe)                                     |
| `POSTGRES_PROD_PASSWORD`    | hasło użytkownika `rpjw_prod` (losowe, to samo w `DATABASE_URL` w `.env.prod`) |
| `POSTGRES_STAGING_PASSWORD` | hasło użytkownika `rpjw_staging` (to samo w `DATABASE_URL` w `.env.staging`)   |
| `STAGING_AUTH_USER`         | login do `test.rpjw.pl`                                                        |
| `STAGING_AUTH_HASH`         | hash hasła, **w pojedynczych cudzysłowach** (patrz niżej)                      |
| `RCLONE_REMOTE`             | zdalny magazyn backupu, np. `backup-crypt:rpjw` (puste = tylko kopia lokalna)  |

Hash hasła do stagingu:

```bash
docker run --rm caddy:2-alpine caddy hash-password --plaintext 'wybrane-haslo'
```

Wynik wpisz jako `STAGING_AUTH_HASH='$2a$14$...'` – pojedyncze cudzysłowy są konieczne, bo hash zawiera znaki `$`.

`/opt/rpjw/.env.prod` i `/opt/rpjw/.env.staging`: `DATABASE_URL` z hasłem z `.env`, osobny losowy `PAYLOAD_SECRET` dla każdego środowiska, `SEED_ADMIN_PASSWORD` (hasło pierwszego logowania do panelu – po zalogowaniu zmień je w panelu i usuń z pliku), `SEED_SECRET` (losowy, tylko staging). Kolejne zmienne (SMTP, Turnstile, Cal.com, Anthropic) dochodzą w kolejnych etapach – pełna lista w `.env.example` w katalogu głównym repozytorium.

Hasła używane w `DATABASE_URL` generuj przez `openssl rand -hex 32` (bez znaków wymagających kodowania w adresie URL).

**Formularz kontaktowy i e-maile (etap 9).** W `.env.prod` i `.env.staging`:

- `SMTP_HOST`, `SMTP_PORT` (465 = TLS), `SMTP_USER`, `SMTP_PASS` – skrzynka nadawcza w lh.pl, `MAIL_FROM` – adres nadawcy (ta sama skrzynka), `MAIL_FROM_NAME` – opcjonalnie. Bez `SMTP_HOST` i `MAIL_FROM` zapytania nadal zapisują się w panelu, ale e-maile nie są wysyłane (tylko wpis w logach).
- `MAIL_TO` – na produkcji zostaw puste (powiadomienia idą na e-mail kancelarii z Ustawień globalnych); na stagingu wpisz adres testowy, żeby testowe zapytania nie trafiały do kancelarii. Automatyczna odpowiedź zawsze idzie na adres podany w formularzu.
- `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` – opcjonalne (Cloudflare Turnstile). Bez nich formularz chroni pole-pułapka, minimalny czas wypełnienia i limit `CONTACT_RATE_LIMIT_PER_HOUR` zapytań na IP (domyślnie 5/godz.). Klucze są czytane w czasie działania – po dopisaniu wystarczy `docker compose up -d app-prod`, bez przebudowy obrazu.
- `INQUIRY_RETENTION_MONTHS` – po ilu miesiącach zapytania są automatycznie usuwane (zadanie codziennie o 3:00, domyślnie 12). Wartość musi zgadzać się z polityką prywatności.

**IndexNow (etap 12).** Tylko w `.env.prod`: `INDEXNOW_KEY` – losowy klucz (`openssl rand -hex 16`), dzięki któremu po publikacji, zmianie adresu lub usunięciu strony Bing, Yandex i Seznam dostają powiadomienie. Aplikacja sama podaje klucz pod adresem `https://rpjw.pl/<klucz>.txt` – nie trzeba tworzyć pliku. Puste = powiadomienia wyłączone. Na stagingu zostaw puste. Po dopisaniu: `docker compose up -d app-prod`.

**Asystent AI w panelu (etap 13).** W `.env.prod` i `.env.staging`:

- `AI_ENABLED` – `true` pozwala używać asystenta; dodatkowo w panelu musi być włączony **Ustawienia globalne → Sztuczna inteligencja (AI) → Asystent AI włączony**.
- `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` – klucz z konsoli Anthropic (osobny dla stagingu i produkcji) i identyfikator modelu. Bez nich asystent jest wyłączony.
- `AI_MOCK` – na serwerze zawsze `false`; `true` zwraca stałe odpowiedzi testowe bez wywołania API.
- `AI_MONTHLY_TOKEN_LIMIT` – miesięczny limit tokenów dla całego panelu (domyślnie 2 000 000). Liczą się tokeny wejściowe, wyjściowe i zapis do pamięci podręcznej, a odczyt z pamięci podręcznej w 1/10. Bieżące użycie: panel → Deweloper → Zużycie AI (widoczne tylko dla roli Deweloper).
- `AI_STYLE_SAMPLES_LIMIT` – łączna długość próbek stylu w jednym zapytaniu (domyślnie 30 000 znaków).

Zmienne są czytane w czasie działania: po zmianie wystarczy `docker compose up -d app-staging` (lub `app-prod`).

**Końce linii LF.** Pliki `.env`, `.env.prod` i `.env.staging` muszą mieć uniksowe końce linii (LF). Edytuj je na serwerze (`nano /opt/rpjw/.env`) albo w edytorze ustawionym na LF (VS Code: kliknij „CRLF” na pasku stanu i wybierz „LF”). Wbudowany edytor WinSCP może zapisać plik z końcami Windows (CRLF) – plik taki dokleja do każdej wartości niewidoczny znak `\r` – Docker zgłasza wtedy np. `invalid reference format`. Po każdej edycji z Windows na wszelki wypadek uruchom na serwerze:

```bash
sed -i 's/\r$//' /opt/rpjw/.env*
```

`deploy.sh` przed wdrożeniem sprawdza wszystkie trzy pliki: przy znakach CRLF, brakującym pliku albo pustej wymaganej zmiennej (`.env`: `DOMAIN`, `ACME_EMAIL`, `IMAGE_REPO`, hasła baz, `STAGING_AUTH_USER`, `STAGING_AUTH_HASH`; `.env.prod`/`.env.staging`: `DATABASE_URL`, `PAYLOAD_SECRET`) kończy się czytelnym błędem i niczego nie zmienia.

### 2.5. Logowanie do GHCR na serwerze

Wdrożenia z GitHub Actions logują się do GHCR same (tymczasowo, tokenem przebiegu workflow – `deploy.sh --registry-user`), więc stałe logowanie na serwerze nie jest do nich potrzebne.

Do ręcznych operacji na prywatnym pakiecie (`deploy.sh` bez `--image`, obraz `tools`) utwórz token GitHub (classic) z uprawnieniem tylko `read:packages`:

```bash
docker login ghcr.io -u <login-github>
```

## 3. Rekordy DNS w lh.pl

Panel lh.pl → Domeny → `rpjw.pl` → Strefa DNS. **Nie zmieniaj** rekordów poczty: MX, SPF (`TXT v=spf1 ...`), DKIM (`TXT ..._domainkey`), DMARC (`TXT _dmarc`), ani rekordów `autodiscover`/`poczta`, jeśli istnieją.

### Etap testowy (od razu)

| Nazwa  | Typ  | Wartość          | TTL  |
| ------ | ---- | ---------------- | ---- |
| `test` | A    | IPv4 serwera VPS | 3600 |
| `test` | AAAA | IPv6 serwera VPS | 3600 |

### Start produkcji

Dzień wcześniej obniż TTL obecnych rekordów `@` i `www` do 300 s. W dniu startu:

| Nazwa | Typ  | Wartość          | TTL |
| ----- | ---- | ---------------- | --- |
| `@`   | A    | IPv4 serwera VPS | 300 |
| `@`   | AAAA | IPv6 serwera VPS | 300 |
| `www` | A    | IPv4 serwera VPS | 300 |
| `www` | AAAA | IPv6 serwera VPS | 300 |

Usuń stare rekordy A/AAAA/CNAME dla `@` i `www` wskazujące na poprzedni hosting. Po kilku dniach stabilnej pracy podnieś TTL do 3600.

Sprawdź przed zmianą:

- jeśli rekord SPF zawiera mechanizm `a` (bez `include:`), po zmianie rekordu A domeny przestanie on wskazywać na serwer poczty lh.pl – zamień `a` na `include:` zalecany przez lh.pl dla ich poczty,
- jeśli istnieje rekord CAA, dodaj `0 issue "letsencrypt.org"`.

Dopóki `@` i `www` nie wskazują na VPS, Caddy w logach zgłasza błędy wystawiania certyfikatu dla `rpjw.pl` i ponawia próby – to oczekiwane i nie wpływa na `test.rpjw.pl`.

### Stara domena (`OLD_DOMAIN`, domyślnie wyłączona)

Caddy przekierowuje `jerzywyszynski.pl` i `www.jerzywyszynski.pl` kodem 301 na `https://rpjw.pl` z zachowaniem ścieżki (np. `/kancelaria/` → `https://rpjw.pl/kancelaria/`). Dalej aplikacja zamienia stare ścieżki na nowe według kolekcji **Przekierowania 301** w panelu (np. `/kancelaria/` → `/o-mnie`, stary adres wpisu → `/blog/<slug>`), jednym przekierowaniem 301.

Blok starej domeny jest w osobnym pliku `deploy/caddy/old-domain.caddy` i trafia do konfiguracji Caddy **tylko wtedy, gdy `OLD_DOMAIN` w `/opt/rpjw/.env` jest niepusty**. Nie ma żadnej wartości domyślnej: przy pustym lub brakującym `OLD_DOMAIN` Caddy nie zna starej domeny i nie próbuje uzyskać dla niej certyfikatu (wcześniej robił to przez wartość domyślną `jerzywyszynski.pl` w `Caddyfile` i `docker-compose.yml`, co dawało ciągłe błędy ACME i groziło limitami Let's Encrypt także dla `rpjw.pl`).

Jak to działa: `Caddyfile` importuje `/etc/caddy/enabled/*.caddy` (katalog `/opt/rpjw/caddy/enabled` zamontowany w kontenerze). `sync-files.sh` i `deploy.sh` (wersja 6) przy każdym wdrożeniu odczytują `OLD_DOMAIN` z `.env`: przy niepustej wartości kopiują szablon do `caddy/enabled/old-domain.caddy`, przy pustej usuwają ten plik; po zmianie przeładowują Caddy. Nieprawidłowa wartość (np. ze spacją albo z `https://`) przerywa wdrożenie.

Włączenie przekierowań starej domeny:

1. U rejestratora starej domeny ustaw rekordy A/AAAA dla `@` i `www` na adresy VPS (jak wyżej) i poczekaj, aż `dig +short jerzywyszynski.pl` zwróci adres serwera.
2. W `/opt/rpjw/.env` ustaw `OLD_DOMAIN=jerzywyszynski.pl`.
3. Na serwerze uruchom `./scripts/deploy.sh staging` (albo poczekaj na najbliższe wdrożenie) – Caddy dostanie nową zmienną i blok starej domeny.

Wyłączenie: wyczyść `OLD_DOMAIN=` w `.env` i uruchom `./scripts/deploy.sh staging`.

Przekierowania starych wpisów i podstron tworzy import starych wpisów (punkt 4, „Stare wpisy z jerzywyszynski.pl”).

## 4. Pierwsze uruchomienie

Na serwerze (jako `deploy`, w `/opt/rpjw`):

```bash
docker compose config --quiet
./scripts/deploy.sh staging
```

Pierwsze uruchomienie tworzy bazy `rpjw_prod` i `rpjw_staging` (skrypt w `postgres/init`, wykonywany tylko przy pustym wolumenie), a aplikacja przy starcie wykonuje migracje bazy (`prodMigrations` w adapterze Postgres Payload).

Dane startowe i konto administratora – staging (przez API, za basic auth):

```bash
curl -u <STAGING_AUTH_USER> -X POST -H "x-seed-secret: <SEED_SECRET z .env.staging>" https://test.rpjw.pl/api/seed
```

Produkcja (endpoint seed jest tam wyłączony – używamy obrazu `tools`):

```bash
./scripts/deploy.sh prod
docker run --rm --network rpjw_internal --env-file .env.prod -e APP_INTERNAL_URL=http://app-prod:3000 -v rpjw_media-prod:/app/media ghcr.io/wyszynski148kk/rpjw-strona:tools-prod
```

Seed jest idempotentny (pomija istniejące dane). Po zakończeniu seeda pamięć podręczna danych aplikacji jest unieważniana, więc strona główna działa od razu, bez restartu kontenera (wcześniej mogła zostać zapamiętana odpowiedź 404 sprzed seeda):

- `POST /api/seed` unieważnia ją sam, w tym samym procesie,
- `pnpm seed` i obraz `tools` działają w osobnym procesie, więc po seedzie wywołują `POST <APP_INTERNAL_URL>/api/revalidate` (domyślnie `NEXT_PUBLIC_SITE_URL`) z tokenem wyliczonym z `PAYLOAD_SECRET` – dlatego w poleceniu powyżej jest `-e APP_INTERNAL_URL=http://app-prod:3000` (adres kontenera w sieci `rpjw_internal`, z pominięciem Caddy). Jeśli odświeżenie się nie uda, seed kończy się sukcesem i wypisuje ostrzeżenie – wtedy `docker compose up -d --force-recreate app-prod`.

Sprawdzenie:

```bash
docker compose ps
docker compose logs --tail 50 app-prod
curl -s https://rpjw.pl/api/health
curl -sI https://www.rpjw.pl | grep -i location
curl -sI https://test.rpjw.pl | grep -iE "^(HTTP|www-authenticate)"
```

### Dokumenty prawne

`target=dokumenty-prawne` wgrywa aktualne szablony regulaminu, polityki prywatności, polityki cookies i klauzuli RODO. Nadpisuje tylko dokumenty z zaznaczonym polem „Treść do weryfikacji” – dokument sprawdzony przez klienta (pole odznaczone) zostaje bez zmian.

```bash
ssh rpjw
cd /opt/rpjw
docker compose exec app-staging node -e 'fetch("http://127.0.0.1:3000/api/seed?target=dokumenty-prawne",{method:"POST",headers:{"x-seed-secret":process.env.SEED_SECRET}}).then(async(r)=>{console.log(r.status,await r.text());process.exit(r.ok?0:1)})'
```

### Opinie Google

`target=reviews` dodaje 5 opinii startowych przepisanych 1:1 z wizytówki Google (4 widoczne, „Przemko” ukryta). Ponowne uruchomienie nie tworzy duplikatów, nie rusza opinii dodanych w panelu, zachowuje daty i widoczność zmienione w panelu, a usuwa tylko dawne opinie startowe. Lokalnie: `pnpm seed:reviews`.

```bash
ssh rpjw
cd /opt/rpjw
docker compose exec app-staging node -e 'fetch("http://127.0.0.1:3000/api/seed?target=reviews",{method:"POST",headers:{"x-seed-secret":process.env.SEED_SECRET}}).then(async(r)=>{console.log(r.status,await r.text());process.exit(r.ok?0:1)})'
```

### Tytuły SEO i link do mapy strony

`target=seo` zamienia tytuły utworzone automatycznie ze starego szablonu na nowy (`%s | Jerzy Wyszyński – radca prawny`), czyści opisy z tekstem „do uzupełnienia” i dodaje link „Mapa strony” na końcu linków prawnych w stopce. Nie rusza tytułów i opisów wpisanych ręcznie. Ponowne uruchomienie niczego nie zmienia. Lokalnie: `pnpm seed:seo`.

```bash
ssh rpjw
cd /opt/rpjw
docker compose exec app-staging node -e 'fetch("http://127.0.0.1:3000/api/seed?target=seo",{method:"POST",headers:{"x-seed-secret":process.env.SEED_SECRET}}).then(async(r)=>{console.log(r.status,await r.text());process.exit(r.ok?0:1)})'
```

### Próbki stylu autora (AI)

`target=ai-style` wczytuje próbki wpisów klienta z `src/payload/seed/data/styleSamples.json` do **System → Styl autora**. Plik powstaje lokalnie poleceniem `pnpm style-samples:generate` z dokumentów w `_design/probki-stylu/wpisy` (.docx, .txt, .md, .pdf); polecenie wypisuje też możliwe dane osobowe do sprawdzenia przed commitem. Ponowne uruchomienie seeda nie tworzy duplikatów, nie rusza próbek dodanych w panelu, opisu stylu ani przełącznika „Używaj jako wzór”; próbki usunięte z pliku JSON znikają. Lokalnie: `pnpm seed:ai-style`.

```bash
ssh rpjw
cd /opt/rpjw
docker compose exec app-staging node -e 'fetch("http://127.0.0.1:3000/api/seed?target=ai-style",{method:"POST",headers:{"x-seed-secret":process.env.SEED_SECRET}}).then(async(r)=>{console.log(r.status,await r.text());process.exit(r.ok?0:1)})'
```

### Import starych wpisów z jerzywyszynski.pl

8 wpisów ze starego bloga trafia na staging i produkcję tym samym mechanizmem co dane startowe: na stagingu endpoint `POST /api/seed?target=old-posts` chroniony `SEED_SECRET`, na produkcji (endpoint wyłączony) obraz `tools`. Treść i obrazki są w repozytorium (`src/payload/seed/data/oldPosts.json`, `src/payload/seed/assets/old-blog/`), generowane lokalnie poleceniem `pnpm old-posts:generate` z plików w `_design/stary-blog`. JSON jest wkompilowany w kod aplikacji, a obrazki dołączone do obrazu standalone przez `outputFileTracingIncludes` w `next.config.ts` (oraz do obrazu `tools` przez `COPY . .`). Wymaga wcześniejszego seeda (kategorie, specjalizacje, konto administratora jako autor).

Co robi import:

- wpisy od razu **opublikowane**, z oryginalną datą publikacji, śródtytułami jako H2, kategorią i powiązanymi specjalizacjami,
- idempotentnie: wpis o istniejącym slugu jest aktualizowany (bez duplikatów); obrazek wyróżniający jest wyszukiwany w **Media** po nazwie pliku i opisie, więc nie powstaje drugi raz,
- „Wymaga przejrzenia” i notatka do przeglądu są ustawiane tylko przy tworzeniu wpisu – ponowny import nie zmienia ich w wpisach, które już są w bazie,
- tworzy przekierowania 301 starych adresów (pomija istniejące),
- na końcu unieważnia pamięć podręczną bloga (lista, wpisy, kategorie, mapa strony), więc wpisy są widoczne od razu, bez restartu.

Staging – na serwerze (zapytanie idzie bezpośrednio do kontenera, z pominięciem Caddy i basic auth; `SEED_SECRET` jest brany ze zmiennych kontenera, czyli z `.env.staging`):

```bash
ssh rpjw
cd /opt/rpjw
docker compose exec app-staging node -e 'fetch("http://127.0.0.1:3000/api/seed?target=old-posts",{method:"POST",headers:{"x-seed-secret":process.env.SEED_SECRET}}).then(async(r)=>{console.log(r.status,await r.text());process.exit(r.ok?0:1)})'
```

Oczekiwany wynik: `200 {"status":"ok","summary":{"oldPosts":{"created":8,"updated":0,"skipped":0},"redirects":{...}}}` (przy kolejnym uruchomieniu `"created":0,"updated":8`). `401` – w `.env.staging` brak `SEED_SECRET` (dopisz i `docker compose up -d app-staging`), `500` – szczegóły w `docker compose logs --tail 100 app-staging` (np. brak seeda podstawowego).

Z własnego komputera to samo przez Caddy:

```bash
curl -u <STAGING_AUTH_USER> -X POST -H "x-seed-secret: <SEED_SECRET z .env.staging>" "https://test.rpjw.pl/api/seed?target=old-posts"
```

Produkcja – na serwerze (obraz `tools-prod` pobiera `deploy.sh` przy wdrożeniu produkcji; wolumen `rpjw_media-prod` jest konieczny, bo inaczej obrazki zostałyby zapisane w usuwanym kontenerze):

```bash
ssh rpjw
cd /opt/rpjw
docker run --rm --network rpjw_internal --env-file .env.prod -e APP_INTERNAL_URL=http://app-prod:3000 -v rpjw_media-prod:/app/media ghcr.io/wyszynski148kk/rpjw-strona:tools-prod pnpm seed:old-posts
./scripts/deploy.sh prod --fix-media
```

`--fix-media` przekazuje aplikacji pliki zapisane przez obraz `tools` (działa jako root), patrz punkt 5.1.

Odświeżenie pamięci podręcznej odbywa się przez `POST http://app-prod:3000/api/revalidate` z listą tagów bloga; jeśli się nie uda, import kończy się sukcesem z ostrzeżeniem – wtedy `docker compose up -d --force-recreate app-prod`. Jeśli `docker run` zgłasza brak obrazu `tools-prod`, najpierw wdroż produkcję z GitHub Actions (wdrożenie pobiera obraz narzędzi).

Przekierowanie starego adresu wpisu działa dopiero po opublikowaniu wpisu (do tego czasu stary adres zwraca 404, a nie przekierowanie na nieistniejącą stronę).

## 5. Wdrożenie nowej wersji

Zwykła droga: GitHub Actions (punkt 10). Ręcznie (awaryjnie):

1. Zbuduj i wyślij obraz (`:staging` lub `:prod`), patrz punkt 1.
2. Na serwerze:

```bash
cd /opt/rpjw
./scripts/deploy.sh staging
./scripts/deploy.sh prod
./scripts/deploy.sh prod --image prod-<sha>
```

Opcja `--image <tag>` wdraża konkretny obraz z GHCR (np. wcześniejszą wersję `prod-<sha>` – lista tagów: GitHub → Packages → `rpjw-strona`).

`deploy.sh`:

1. zapamiętuje bieżący obraz jako `<IMAGE_REPO>:<środowisko>-previous`,
2. pobiera nowy obraz (`docker compose pull` albo `docker pull <IMAGE_REPO>:<tag>` przy `--image`, oznaczając go lokalnie jako `<IMAGE_REPO>:staging`/`:prod`),
3. robi zrzut bazy środowiska do `/var/backups/rpjw/pre-deploy` (5 ostatnich),
4. ustawia właściciela plików w wolumenie mediów na użytkownika aplikacji z obrazu (punkt 5.1),
5. uruchamia nowy kontener (migracje wykonują się przy starcie),
6. czeka do 5 minut na stan `healthy` (`/api/health`),
7. przy błędzie pokazuje logi i wraca do poprzedniego obrazu.

Ręczny powrót do poprzedniej wersji: `./scripts/deploy.sh prod --rollback`.

Migracje działają tylko do przodu. Jeśli nowa wersja zmieniła schemat bazy, a stara wersja nie działa na nowym schemacie, przywróć bazę ze zrzutu sprzed wdrożenia:

```bash
ls /var/backups/rpjw/pre-deploy
./scripts/restore.sh prod /var/backups/rpjw/pre-deploy/<data>-prod.dump
```

Aktualizacja plików konfiguracyjnych (`docker-compose.yml`, `Caddyfile`, `postgres/`, skrypty): robi ją GitHub Actions przy każdym wdrożeniu (punkt 10.2), ręczne `scp` nie jest potrzebne. Uwaga: serwer jest wspólny dla stagingu i produkcji, więc zmiana `Caddyfile` lub `docker-compose.yml` scalona do `develop` trafia na serwer już przy wdrożeniu stagingu i dotyczy też produkcji (Caddy przeładowuje się od razu, kontener produkcyjny przyjmie zmiany przy najbliższym odtworzeniu). Takie zmiany sprawdzaj szczególnie uważnie przed scaleniem.

Ręczne wdrożenie na serwerze bez GitHub Actions używa skryptów, które już są w `/opt/rpjw/scripts` (wersja: `./scripts/deploy.sh --version`).

### 5.1. Uprawnienia do mediów

Aplikacja w kontenerze działa jako użytkownik `nextjs` (uid/gid `1001:1001`), a pliki z panelu i z importu zapisuje w `MEDIA_DIR=/app/media` (ścieżka bezwzględna, ustawiona w obrazie i w `docker-compose.yml`). Wolumeny `rpjw_media-prod` i `rpjw_media-staging` są montowane dokładnie w `/app/media`. Wolumen utworzony wcześniej (albo przez `docker run` obrazu `tools`, który działa jako root) mógł należeć do roota – wtedy upload kończył się błędem `EACCES: permission denied, open '.../media/...'`.

`deploy.sh` przed każdym uruchomieniem aplikacji (także przy `--rollback`):

- odczytuje uid/gid i `MEDIA_DIR` z obrazu aplikacji (`docker compose run --rm --no-deps`),
- jako root zmienia właściciela tylko wtedy, gdy w wolumenie jest choć jeden plik lub katalog z innym właścicielem (kolejne uruchomienia: „właściciel 1001:1001 poprawny, bez zmian”),
- sprawdza zapis próbnym plikiem jako użytkownik aplikacji; jeśli się nie da, wdrożenie się zatrzymuje przed restartem aplikacji.

Sama korekta, bez wdrożenia (np. po imporcie z obrazu `tools-prod`, którego pliki należą do roota):

```bash
cd /opt/rpjw
./scripts/deploy.sh prod --fix-media
./scripts/deploy.sh staging --fix-media
```

Sprawdzenie na serwerze:

```bash
cd /opt/rpjw
docker compose exec app-staging sh -c 'id; echo "$MEDIA_DIR"; ls -ld "$MEDIA_DIR"; find "$MEDIA_DIR" ! -user "$(id -u)" | wc -l'
docker compose exec app-staging sh -c 'touch "$MEDIA_DIR/.test" && rm "$MEDIA_DIR/.test" && echo zapis-ok'
docker inspect --format '{{range .Mounts}}{{.Name}} -> {{.Destination}}{{"\n"}}{{end}}' "$(docker compose ps -q app-staging)"
```

Oczekiwane: `uid=1001(nextjs) gid=1001(nodejs)`, `/app/media`, właściciel katalogu `nextjs nodejs`, `0` plików z innym właścicielem, `zapis-ok` oraz `rpjw_media-staging -> /app/media` (dla produkcji to samo z `app-prod` i `rpjw_media-prod`).

Test po wdrożeniu: w panelu **Media** → **Utwórz nowy** wgraj obrazek JPG z opisem i zapisz (miniatura musi się pojawić), a potem uruchom import starych wpisów (punkt 4, „Import starych wpisów”) – oczekiwany `200` bez `EACCES` w `docker compose logs --tail 100 app-staging`.

## 6. Backup

`backup.sh` co noc o 03:00:

- `pg_dump` obu baz (format custom) i archiwa `tar.gz` obu wolumenów mediów do `/var/backups/rpjw/daily/<RRRR-MM-DD_GGMM>/` wraz z sumami `SHA256SUMS`,
- usuwa kopie lokalne starsze niż `BACKUP_RETENTION_DAYS` (14 dni),
- jeśli ustawiono `RCLONE_REMOTE` – wysyła kopię do zewnętrznego magazynu i usuwa tam kopie starsze niż 14 dni.

Włączenie (jako `deploy`):

```bash
/opt/rpjw/scripts/backup.sh --install-cron
crontab -l
/opt/rpjw/scripts/backup.sh
```

Log: `/var/backups/rpjw/backup.log` (rotowany co tydzień).

### Kopia poza serwerem (rclone, magazyn S3 w UE)

Kopia na tym samym serwerze nie chroni przed awarią VPS – skonfiguruj zewnętrzny magazyn w UE, np. Backblaze B2 (region EU Central, Amsterdam) albo inny magazyn S3 w UE:

1. Utwórz prywatny bucket (np. `rpjw-backup`) w regionie UE i klucz aplikacyjny z dostępem tylko do tego bucketu.
2. Jako `deploy` uruchom `rclone config`:
   - remote `backup-s3`: typ `s3`, dostawca zgodny z magazynem (np. `Other`), klucz, sekret, endpoint regionu UE (np. `s3.eu-central-003.backblazeb2.com`),
   - remote `backup-crypt`: typ `crypt`, ścieżka `backup-s3:rpjw-backup`, losowe hasło i sól – **zapisz je w menedżerze haseł**, bez nich kopii nie da się odczytać.
3. W `/opt/rpjw/.env`: `RCLONE_REMOTE=backup-crypt:rpjw`.
4. Test: `/opt/rpjw/scripts/backup.sh` i `rclone ls backup-crypt:rpjw`.

Plik `~/.config/rclone/rclone.conf` zawiera klucze – zachowaj jego kopię w menedżerze haseł.

## 7. Odtwarzanie

```bash
cd /opt/rpjw
ls /var/backups/rpjw/daily
./scripts/restore.sh prod 2026-12-11_0300
```

Opcje:

- `--db-only` / `--media-only` – tylko baza albo tylko media,
- `--from prod` – dane z innego środowiska, np. odświeżenie stagingu danymi produkcji: `./scripts/restore.sh staging 2026-12-11_0300 --from prod`,
- `--yes` – bez pytania o potwierdzenie,
- zamiast nazwy kopii można podać ścieżkę do pojedynczego pliku `.dump` (odtwarzana jest wtedy tylko baza),
- jeśli kopii nie ma lokalnie, a ustawiono `RCLONE_REMOTE`, skrypt pobierze ją z magazynu zewnętrznego.

Skrypt sprawdza sumy kontrolne, zatrzymuje aplikację, zrzuca bieżącą bazę do `/var/backups/rpjw/pre-restore`, odtwarza bazę i media, uruchamia aplikację i czeka na `/api/health`. Migracje nowszej wersji wykonają się automatycznie przy starcie.

Odtworzenie całego serwera: nowy VPS → punkty 2.1–2.5 → `docker compose up -d postgres caddy` → `./scripts/restore.sh prod <kopia> --yes` i `./scripts/restore.sh staging <kopia> --yes` → DNS (punkt 3), jeśli zmienił się adres IP.

Przynajmniej raz na kwartał przetestuj odtwarzanie na stagingu (`--from prod`).

## 8. Rotacja sekretów

Po każdej zmianie plików `.env*` uruchom `docker compose up -d` (kontenery z nową konfiguracją zostaną odtworzone).

| Sekret                             | Jak zmienić                                                                                                                                                                                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PAYLOAD_SECRET`                   | nowa wartość w `.env.prod`/`.env.staging`, `docker compose up -d app-prod`; wszyscy użytkownicy panelu zostaną wylogowani                                                                                                                   |
| hasło `rpjw_prod` / `rpjw_staging` | `docker compose exec postgres psql -U postgres -c "ALTER ROLE rpjw_prod PASSWORD '<nowe>'"`, potem nowa wartość w `.env` (`POSTGRES_PROD_PASSWORD`) i w `DATABASE_URL` w `.env.prod`, `docker compose up -d app-prod`                       |
| hasło `postgres`                   | `docker compose exec postgres psql -U postgres -c "ALTER ROLE postgres PASSWORD '<nowe>'"` i nowa wartość `POSTGRES_PASSWORD` w `.env` (zmienna działa tylko przy pierwszej inicjalizacji bazy, ale powinna odpowiadać rzeczywistemu hasłu) |
| basic auth stagingu                | nowy hash (`caddy hash-password`), `STAGING_AUTH_HASH` w `.env`, `docker compose up -d caddy`                                                                                                                                               |
| `SEED_SECRET`                      | nowa wartość w `.env.staging`, `docker compose up -d app-staging`                                                                                                                                                                           |
| token GHCR                         | nowy token `read:packages` w GitHub, `docker login ghcr.io` na serwerze, usuń stary token w GitHub                                                                                                                                          |
| klucze magazynu backupu            | nowy klucz aplikacyjny w magazynie, `rclone config` (remote `backup-s3`), test `rclone ls`, usuń stary klucz; hasła `crypt` **nie zmieniaj** bez ponownego wysłania kopii                                                                   |
| klucze zewnętrznych usług          | (SMTP, Turnstile, Cal.com, Anthropic – od kolejnych etapów) nowa wartość w `.env.prod`/`.env.staging`, `docker compose up -d`; wartości `NEXT_PUBLIC_*` wymagają nowego builda obrazu                                                       |
| klucz SSH                          | dopisz nowy klucz do `/home/deploy/.ssh/authorized_keys`, sprawdź logowanie, usuń stary                                                                                                                                                     |

Rotuj sekrety po odejściu osoby z dostępem, po podejrzeniu wycieku i przynajmniej raz w roku.

## 9. Test lokalny

```powershell
docker build --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3102 --build-arg NEXT_PUBLIC_SITE_ENV=staging -t rpjw-strona:local .
```

Następnie skopiuj katalog `deploy` poza repozytorium, utwórz w kopii `.env` (`IMAGE_REPO=rpjw-strona`, `STAGING_IMAGE_TAG=local`, dowolne hasła), `.env.prod`, `.env.staging` i plik `docker-compose.override.yml` publikujący `app-staging` na `127.0.0.1:3102`, a potem:

```powershell
docker compose config --quiet
docker compose up -d postgres app-staging
curl http://localhost:3102/api/health
docker compose down -v
```

Shellcheck skryptów:

```powershell
docker run --rm -v "${PWD}/deploy:/mnt:ro" -w /mnt/scripts koalaman/shellcheck:stable -x lib.sh deploy.sh backup.sh restore.sh server-setup.sh ../postgres/init/01-create-databases.sh
```

## 10. GitHub Actions – gałęzie i wdrożenia

### 10.1. Gałęzie

| Gałąź           | Rola                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------- |
| `etap/XX-nazwa` | praca nad jednym etapem; PR zawsze do `develop`                                           |
| `develop`       | gałąź domyślna = staging (`test.rpjw.pl`), wdrażany automatycznie po scaleniu PR          |
| `main`          | produkcja (`rpjw.pl`); trafia tam wyłącznie PR wydania `develop → main`, wdrożenie ręczne |

```
etap/XX ──PR──▶ develop ──(CI ✔)──▶ automatyczne wdrożenie stagingu
                   │
                   └──PR wydania──▶ main ──(CI ✔)──▶ Actions → Deploy production → „wdrazam”
```

### 10.2. Workflowy

| Plik                                      | Kiedy                                                           | Co robi                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml`                | każdy PR do `develop`/`main`, push na `develop`/`main`          | lint, typy, testy jednostkowe i integracyjne; build, migracje, e2e pierwszego seeda na pustej bazie (`pnpm test:e2e:seed`), seed, e2e Playwright na zbudowanej aplikacji (4 urządzenia), audyt SEO (`pnpm seo:audit`), build stagingu i sprawdzenie, że nie da się go zaindeksować; przy błędzie raport Playwright jako artefakt |
| `.github/workflows/deploy-staging.yml`    | po udanym CI dla pusha na `develop` (także ręcznie z `develop`) | build obrazu `staging-<sha>` i obrazu narzędzi `tools-staging`, wysłanie do GHCR, SSH na serwer, synchronizacja plików `deploy/`, `deploy.sh staging`                                                                                                                                                                            |
| `.github/workflows/deploy-production.yml` | tylko ręcznie (Run workflow) z gałęzi `main`                    | kontrola gałęzi, potwierdzenia „wdrazam” i udanego CI dla commita; build `prod-<sha>` i `tools-prod`, GHCR, SSH, synchronizacja plików `deploy/`, `deploy.sh prod`; jedno wdrożenie naraz                                                                                                                                        |
| `.github/workflows/build-and-deploy.yml`  | wywoływany przez oba powyższe                                   | wspólne kroki builda i wdrożenia                                                                                                                                                                                                                                                                                                 |
| `.github/dependabot.yml`                  | raz w miesiącu (npm i GitHub Actions)                           | zgrupowane PR z aktualizacjami minor/patch do `develop`                                                                                                                                                                                                                                                                          |

Push na `main` uruchamia tylko CI – produkcja nie wdraża się sama.

Każde wdrożenie (staging i produkcja), tuż przed `deploy.sh`:

1. pakuje z repozytorium `deploy/scripts/`, `deploy/docker-compose.yml`, `deploy/Caddyfile`, `deploy/caddy/`, `deploy/postgres/` i `deploy/coming-soon/` (bez plików `.env*`) i przez SSH rozpakowuje je na serwerze do katalogu tymczasowego,
2. `sync-files.sh` instaluje je w `/opt/rpjw` (skrypty i katalogi `postgres/` z prawami 755); pliki `.env`, `.env.staging`, `.env.prod` nie są nigdy nadpisywane ani usuwane,
3. włącza albo usuwa blok starej domeny (`caddy/enabled/old-domain.caddy`) według `OLD_DOMAIN` w `.env`; jeśli zmienił się `Caddyfile`, ten blok albo strona `coming-soon/`, przeładowuje konfigurację Caddy (`caddy reload`, bez restartu kontenera i bez restartu aplikacji); błędny `Caddyfile` przerywa wdrożenie, a Caddy działa dalej na poprzedniej konfiguracji,
4. wywołuje `deploy.sh` z oczekiwaną wersją skryptu (`SCRIPT_VERSION` z repozytorium); przy niezgodności wdrożenie kończy się błędem „Na serwerze jest stara wersja deploy.sh”. Po zmianie działania `deploy.sh` zwiększ `SCRIPT_VERSION`.

Staging wdraża się dopiero po **udanym** CI dla danego commita na `develop`; nieudane CI zatrzymuje wdrożenie. Repozytorium jest prywatne na planie GitHub Free, więc GitHub nie zablokuje przycisku „Merge” przy czerwonym CI (brak branch protection) – **nie scalaj PR, dopóki CI nie jest zielone**.

Nagłówki bezpieczeństwa wysyła aplikacja (`src/config/httpHeaders.ts`, podłączone w `next.config.ts`), a Caddy powtarza je z tymi samymi wartościami (test `httpHeaders.test.ts` pilnuje zgodności). Content-Security-Policy ustawia tylko aplikacja: nowa usługa zewnętrzna (skrypt, ramka, mapa, tag w GTM) wymaga dopisania jej domeny w `contentSecuritySources`, inaczej przeglądarka ją zablokuje.

Na stagingu (`NEXT_PUBLIC_SITE_ENV=staging`) aplikacja zwraca `robots.txt` z `Disallow: /`, każda strona ma `<meta name="robots" content="noindex, nofollow">`, a w prawym górnym rogu widać wstążkę „Wersja testowa”. Dodatkowo Caddy wysyła nagłówek `X-Robots-Tag` i wymaga basic auth.

Limit planu Free: 2000 minut Actions miesięcznie dla repozytoriów prywatnych. Jeden przebieg CI to ok. 15–25 minut (głównie e2e na 4 urządzeniach), wdrożenie ok. 10 minut. Zużycie: Settings → Billing and plans.

### 10.3. Sekrety repozytorium

GitHub → repozytorium → Settings → Secrets and variables → Actions → zakładka **Secrets** → New repository secret:

| Sekret            | Wartość                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `SSH_HOST`        | adres IPv4 serwera VPS                                                                                                             |
| `SSH_KEY`         | **klucz prywatny** przeznaczony tylko dla GitHub Actions (cała zawartość pliku, razem z liniami `-----BEGIN/END ...-----`)         |
| `SSH_KNOWN_HOSTS` | (zalecany) klucz serwera – wynik `ssh-keyscan <IP>`; bez niego workflow pobiera klucz przy każdym wdrożeniu i wypisuje ostrzeżenie |

Klucz dla GitHub Actions (PowerShell; przy pytaniu o hasło dwa razy Enter – klucz bez hasła):

```powershell
ssh-keygen -t ed25519 -C "github-actions-rpjw" -f $HOME\.ssh\rpjw_github_actions
Get-Content $HOME\.ssh\rpjw_github_actions.pub
Get-Content $HOME\.ssh\rpjw_github_actions
ssh-keyscan <IP>
```

Klucz publiczny (`.pub`) dopisz na serwerze do `/home/deploy/.ssh/authorized_keys`, zawartość klucza prywatnego wklej jako `SSH_KEY`, wynik `ssh-keyscan` jako `SSH_KNOWN_HOSTS`. Potem usuń klucz prywatny z komputera (jest potrzebny tylko w GitHub).

`SSH_USER` jest **zmienną** (punkt 10.4), nie sekretem – jako sekret GitHub maskowałby słowo „deploy” we wszystkich logach. Jeśli został dodany jako sekret, usuń go z zakładki Secrets i dodaj w Variables.

Logowanie do GHCR używa wbudowanego `GITHUB_TOKEN` – nie dodawaj osobnego tokenu. GitHub Environments nie są używane (niedostępne dla repozytoriów prywatnych na planie Free).

Sekrety aplikacji (`DATABASE_URL`, `PAYLOAD_SECRET`, SMTP, Turnstile, Cal.com, Anthropic itd.) **nie trafiają do GitHub** – są wyłącznie w plikach `.env*` na serwerze (punkt 2.4).

### 10.4. Zmienne repozytorium

Ta sama strona, zakładka **Variables** → New repository variable. Zmienne `NEXT_PUBLIC_*` są jawne (trafiają do kodu w przeglądarce) i wkompilowywane w obraz – każde środowisko ma osobny build, więc mają prefiks środowiska; workflow przekazuje je do builda bez prefiksu.

| Zmienna                                         | Staging / produkcja                                          |
| ----------------------------------------------- | ------------------------------------------------------------ |
| `SSH_USER`                                      | `deploy` (wspólna dla obu środowisk)                         |
| `STAGING_NEXT_PUBLIC_SITE_URL`                  | `https://test.rpjw.pl`                                       |
| `STAGING_NEXT_PUBLIC_SITE_ENV`                  | `staging`                                                    |
| `STAGING_NEXT_PUBLIC_CALCOM_EVENT_ONLINE`       | (opcjonalna, domyślnie `konsultacja-online`)                 |
| `STAGING_NEXT_PUBLIC_CALCOM_EVENT_OFFICE`       | (opcjonalna, domyślnie `konsultacja-w-kancelarii`)           |
| `STAGING_NEXT_PUBLIC_CALCOM_USERNAME`           | (opcjonalna, domyślnie `rprjerzywyszynski`)                  |
| `STAGING_NEXT_PUBLIC_CALCOM_EVENT_CLIENT_PLACE` | (opcjonalna, domyślnie `spotkanie-w-miejscu-ktore-wskazesz`) |
| `PROD_NEXT_PUBLIC_SITE_URL`                     | `https://rpjw.pl`                                            |
| `PROD_NEXT_PUBLIC_SITE_ENV`                     | `production`                                                 |
| `PROD_NEXT_PUBLIC_CALCOM_EVENT_ONLINE`          | (opcjonalna, jak na stagingu)                                |
| `PROD_NEXT_PUBLIC_CALCOM_EVENT_OFFICE`          | (opcjonalna, jak na stagingu)                                |
| `PROD_NEXT_PUBLIC_CALCOM_USERNAME`              | (opcjonalna, jak na stagingu)                                |
| `PROD_NEXT_PUBLIC_CALCOM_EVENT_CLIENT_PLACE`    | (opcjonalna, jak na stagingu)                                |

Workflow przerywa build, jeśli adres nie ma postaci `https://domena` albo `*_SITE_ENV` nie odpowiada środowisku (zabezpieczenie przed produkcją z `noindex`). Nowa zmienna `NEXT_PUBLIC_*` w kolejnych etapach: dodaj ją w obu wersjach (`STAGING_`, `PROD_`), jako `ARG`/`ENV` w `Dockerfile` i w `build-args` w `build-and-deploy.yml`.

### 10.5. Pierwsze uruchomienie

1. Skryptów na serwerze nie trzeba aktualizować ręcznie – workflow synchronizuje je przed każdym wdrożeniem. Sprawdź tylko, czy pliki `.env*` mają końce linii LF (punkt 2.4).
2. Dodaj sekrety (10.3) i zmienne (10.4).
3. Settings → Actions → General → Workflow permissions: zostaw „Read repository contents and packages permissions” (workflowy same proszą o `packages: write`).
4. Jeśli pakiet `rpjw-strona` w GHCR już istnieje (obraz wysłany wcześniej ręcznie): GitHub → profil → Packages → `rpjw-strona` → Package settings → Manage Actions access → Add repository → `rpjw-strona`, rola **Write**. Nowy pakiet utworzony przez workflow jest połączony z repozytorium automatycznie.
5. Scal PR tego etapu do `develop` – po zielonym CI uruchomi się „Deploy staging”. Postęp: zakładka Actions.

### 10.6. Wydanie na produkcję

1. Pull requests → New pull request → base: `main` ← compare: `develop` → Create pull request.
2. Poczekaj na zielone CI w PR, potem Merge pull request (zwykły merge commit) → Confirm merge. Push na `main` uruchomi CI jeszcze raz – poczekaj, aż będzie zielone.
3. Actions → **Deploy production** → Run workflow → Branch: **main** → w polu wpisz `wdrazam` → Run workflow.
4. Workflow kończy się błędem, jeśli wybrano inną gałąź, wpisano inne słowo albo CI dla tego commita na `main` nie zakończyło się sukcesem.

Wycofanie: na serwerze `./scripts/deploy.sh prod --rollback` (poprzedni obraz) albo `./scripts/deploy.sh prod --image prod-<starszy-sha>`.

### 10.7. Dependabot

PR z aktualizacjami trafiają do `develop` raz w miesiącu (npm i GitHub Actions), najwyżej 3 otwarte naraz dla każdego z nich. Zależności są zgrupowane (Payload, Next/React, testy, lint, pozostałe minor/patch). Aktualizacje major są pomijane – robimy je świadomie, ręcznie, po lekturze changelogu; `@types/node` zostaje na 22.x (zgodnie z Node 22 w obrazie). Scalaj po zielonym CI.

## 11. Strona „w przygotowaniu” (COMING_SOON)

Do startu produkcji domena `rpjw.pl` pokazuje statyczną stronę „w przygotowaniu” z danymi kontaktowymi kancelarii (adres, telefon, e-mail, godziny sekretariatu, link „Wyznacz trasę”). Strona leży w `deploy/coming-soon/` (`index.html` bez JavaScriptu, cookies i zasobów zewnętrznych, logo wbudowane w plik, `favicon.png`, `robots.txt`), a na serwerze w `/opt/rpjw/coming-soon`, zamontowanym w kontenerze Caddy tylko do odczytu jako `/srv/coming-soon`.

Gdy `COMING_SOON=true`, Caddy dla `rpjw.pl`:

- na każdą ścieżkę odpowiada tą stroną ze statusem 200 (aplikacja `app-prod` nie dostaje żadnych zapytań, panel `/admin` produkcji jest niedostępny z zewnątrz),
- dodaje nagłówki `X-Robots-Tag: noindex` i `Cache-Control: no-store` (strona ma też `<meta name="robots" content="noindex">`),
- pod `/robots.txt` zwraca `Allow: /` – Google musi móc pobrać stronę, żeby zobaczyć `noindex`,
- pod `/favicon.ico` zwraca sygnet.

`www.rpjw.pl` przekierowuje 301 na `https://rpjw.pl` w obu trybach, `test.rpjw.pl` (staging z basic auth) działa bez zmian. Gdy `COMING_SOON=false` (domyślnie, także przy braku zmiennej), `rpjw.pl` kieruje do aplikacji jak wcześniej.

Dane kontaktowe na stronie są wpisane na stałe (strona jest statyczna) i odpowiadają danym startowym `SiteSettings` – test `tests/deploy/comingSoon.test.ts` pilnuje zgodności. Po zmianie adresu, telefonu, e-maila albo godzin sekretariatu popraw też `deploy/coming-soon/index.html`.

### 11.1. Włączenie

Na serwerze:

```bash
cd /opt/rpjw
grep -q '^COMING_SOON=' .env && sed -i 's/^COMING_SOON=.*/COMING_SOON=true/' .env || echo 'COMING_SOON=true' >> .env
docker compose up -d caddy
```

`docker compose up -d caddy` odtwarza tylko kontener Caddy (nowa wartość zmiennej); aplikacje i baza działają dalej. Wartość musi być dokładnie `true` – każda inna oznacza tryb normalny.

### 11.2. Wyłączenie (start produkcji)

```bash
cd /opt/rpjw
sed -i 's/^COMING_SOON=.*/COMING_SOON=false/' .env
docker compose up -d caddy
```

Przed wyłączeniem produkcja musi mieć dane (`promote-staging.sh`) i działający kontener `app-prod` (`docker compose ps app-prod` – stan `healthy`).

### 11.3. Sprawdzenie

Z dowolnego komputera (PowerShell: `curl.exe` zamiast `curl`):

```bash
curl -I https://rpjw.pl
curl -I https://rpjw.pl/dowolna-sciezka
curl https://rpjw.pl/robots.txt
curl -I https://www.rpjw.pl
```

- tryb włączony: `HTTP/2 200`, `x-robots-tag: noindex`, `cache-control: no-store` na każdej ścieżce; `robots.txt` zawiera `Allow: /`,
- tryb wyłączony: brak nagłówka `x-robots-tag`, odpowiada aplikacja (np. `curl https://rpjw.pl/api/health`),
- `www` w obu trybach: `HTTP/2 301` z `location: https://rpjw.pl/`.

Przed startem i po nim uruchom z komputera z repozytorium kontrolę, która kończy się błędem, gdy strona ma `X-Robots-Tag: noindex` albo `meta robots noindex` (przypomnienie o wyłączeniu `COMING_SOON`):

```powershell
pnpm prelaunch:check https://rpjw.pl
```

### 11.4. Testy

- `pnpm test` – walidacja `deploy/coming-soon/index.html` (język, `noindex`, tytuł, linki `tel:`/`mailto:`, zgodność z danymi `SiteSettings`, brak skryptów i zasobów zewnętrznych, twarde spacje),
- `bash tools/caddy/validate.sh` – `caddy fmt`, `caddy adapt` i `caddy validate` dla `COMING_SOON=true` i `false`, każdy przy pustym `OLD_DOMAIN` (w wyniku nie może być `jerzywyszynski.pl`) i ustawionym (blok starej domeny obecny); sprawdza też bloki `rpjw.pl`, `www.rpjw.pl` i `test.rpjw.pl` z basic auth (w CI zadanie „Caddyfile”),
- `pnpm test:e2e:coming-soon` – Caddy w Dockerze z prawdziwym `Caddyfile` w obu trybach (atrapa `app-prod`): nagłówki, `robots.txt`, `www`, staging, a w przeglądarce treść, dostępność (axe) i zrzut w Chromium oraz WebKit (desktop i iPhone 14). Wymaga działającego Dockera.
