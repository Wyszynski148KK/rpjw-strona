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
deploy/Caddyfile                 domeny, HTTPS, basic auth stagingu
deploy/postgres/init/            tworzenie baz i użytkowników przy pierwszym starcie Postgresa
deploy/.env.example              zmienne dla docker compose (domena, obrazy, hasła baz, basic auth, backup)
deploy/.env.prod.example         zmienne aplikacji produkcyjnej
deploy/.env.staging.example      zmienne aplikacji stagingowej
deploy/scripts/server-setup.sh   pierwsza konfiguracja serwera (jako root)
deploy/scripts/deploy.sh         wdrożenie z kontrolą /api/health i automatycznym wycofaniem
deploy/scripts/backup.sh         nocny backup baz i mediów, rotacja, kopia zewnętrzna (rclone)
deploy/scripts/restore.sh        odtwarzanie z kopii
```

Na serwerze katalog `deploy/` z repozytorium odpowiada katalogowi `/opt/rpjw`.

## 1. Obrazy aplikacji

Zmienne `NEXT_PUBLIC_*` są wkompilowywane w obraz w trakcie builda, dlatego produkcja i staging mają **osobne obrazy** (tagi `prod` i `staging`) budowane z różnymi argumentami. Obrazy trafiają do GitHub Container Registry (`ghcr.io/wyszynski148kk/rpjw-strona`, nazwa małymi literami).

Build i wysłanie ręcznie (PowerShell, z katalogu repozytorium; token GitHub z uprawnieniem `write:packages`):

```powershell
docker login ghcr.io -u <login-github>
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://test.rpjw.pl --build-arg NEXT_PUBLIC_SITE_ENV=staging -t ghcr.io/wyszynski148kk/rpjw-strona:staging .
docker push ghcr.io/wyszynski148kk/rpjw-strona:staging
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://rpjw.pl --build-arg NEXT_PUBLIC_SITE_ENV=production -t ghcr.io/wyszynski148kk/rpjw-strona:prod .
docker push ghcr.io/wyszynski148kk/rpjw-strona:prod
docker build --target tools -t ghcr.io/wyszynski148kk/rpjw-strona:tools .
docker push ghcr.io/wyszynski148kk/rpjw-strona:tools
```

Dodatkowe argumenty builda, gdy będą znane: `NEXT_PUBLIC_CALCOM_EVENT_ONLINE`, `NEXT_PUBLIC_CALCOM_EVENT_OFFICE`.

Obraz `tools` zawiera źródła i zależności (bez builda) i służy do jednorazowych zadań, których nie da się wykonać w obrazie standalone, np. `pnpm seed`.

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

PowerShell (z katalogu repozytorium):

```powershell
scp -r deploy/docker-compose.yml deploy/Caddyfile deploy/postgres deploy/scripts deploy/.env.example deploy/.env.prod.example deploy/.env.staging.example deploy@<IP>:/opt/rpjw/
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

### 2.5. Logowanie do GHCR na serwerze

Jeśli pakiet w GHCR jest prywatny, utwórz token GitHub (classic) z uprawnieniem tylko `read:packages`:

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
docker compose up -d --force-recreate app-staging
```

Produkcja (endpoint seed jest tam wyłączony – używamy obrazu `tools`):

```bash
./scripts/deploy.sh prod
docker run --rm --network rpjw_internal --env-file .env.prod ghcr.io/wyszynski148kk/rpjw-strona:tools
docker compose up -d --force-recreate app-prod
```

Seed jest idempotentny (pomija istniejące dane). Odtworzenie kontenera po seedzie czyści pamięć podręczną stron, w której mogła zostać zapisana pusta odpowiedź sprzed seeda.

Sprawdzenie:

```bash
docker compose ps
docker compose logs --tail 50 app-prod
curl -s https://rpjw.pl/api/health
curl -sI https://www.rpjw.pl | grep -i location
curl -sI https://test.rpjw.pl | grep -iE "^(HTTP|www-authenticate)"
```

## 5. Wdrożenie nowej wersji

1. Zbuduj i wyślij obraz (`:staging` lub `:prod`), patrz punkt 1.
2. Na serwerze:

```bash
cd /opt/rpjw
./scripts/deploy.sh staging
./scripts/deploy.sh prod
```

`deploy.sh`:

1. zapamiętuje bieżący obraz jako `<IMAGE_REPO>:<środowisko>-previous`,
2. pobiera nowy obraz (`docker compose pull`),
3. robi zrzut bazy środowiska do `/var/backups/rpjw/pre-deploy` (5 ostatnich),
4. uruchamia nowy kontener (migracje wykonują się przy starcie),
5. czeka do 5 minut na stan `healthy` (`/api/health`),
6. przy błędzie pokazuje logi i wraca do poprzedniego obrazu.

Ręczny powrót do poprzedniej wersji: `./scripts/deploy.sh prod --rollback`.

Migracje działają tylko do przodu. Jeśli nowa wersja zmieniła schemat bazy, a stara wersja nie działa na nowym schemacie, przywróć bazę ze zrzutu sprzed wdrożenia:

```bash
ls /var/backups/rpjw/pre-deploy
./scripts/restore.sh prod /var/backups/rpjw/pre-deploy/<data>-prod.dump
```

Aktualizacja plików konfiguracyjnych (`docker-compose.yml`, `Caddyfile`, skrypty): skopiuj je ponownie przez `scp` jak w punkcie 2.3, potem `docker compose up -d` (Caddy po zmianie Caddyfile: `docker compose restart caddy`).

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
