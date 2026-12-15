#!/usr/bin/env bash

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
COMPOSE_PROJECT="rpjw"
POSTGRES_IMAGE="postgres:16-alpine"
APP_UID_GID="1001:1001"

log() {
  printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}

fail() {
  log "BŁĄD: $*" >&2
  exit 1
}

ENV_FILES=(.env .env.staging .env.prod)
COMPOSE_REQUIRED_VARS=(DOMAIN ACME_EMAIL IMAGE_REPO POSTGRES_PASSWORD POSTGRES_PROD_PASSWORD POSTGRES_STAGING_PASSWORD STAGING_AUTH_USER STAGING_AUTH_HASH)
APP_REQUIRED_VARS=(DATABASE_URL PAYLOAD_SECRET)

env_file_value() {
  local file="$1"
  local name="$2"
  local line value
  line="$(grep -E "^[[:space:]]*(export[[:space:]]+)?${name}=" "$file" | tail -n 1 || true)"
  [[ -n "$line" ]] || return 0
  value="${line#*=}"
  value="${value#\"}"
  value="${value%\"}"
  value="${value#\'}"
  value="${value%\'}"
  printf '%s' "$value"
}

missing_vars() {
  local file="$1"
  shift
  local name
  for name in "$@"; do
    [[ -n "$(env_file_value "$file" "$name")" ]] || printf '%s\n' "$name"
  done
}

check_env_files() {
  local environment="${1:-}"
  local name file missing
  local crlf_files=()
  local problems=()

  for name in "${ENV_FILES[@]}"; do
    file="$DEPLOY_DIR/$name"
    if [[ ! -f "$file" ]]; then
      problems+=("brak pliku $file (wzór: $name.example)")
    elif grep -q $'\r' "$file"; then
      crlf_files+=("$file")
    fi
  done

  if ((${#crlf_files[@]} > 0)); then
    log "BŁĄD: pliki mają końce linii Windows (CRLF): ${crlf_files[*]}" >&2
    log "Popraw je na serwerze poleceniem: sed -i 's/\r\$//' $DEPLOY_DIR/.env*" >&2
    fail "Pliki .env muszą mieć końce linii LF"
  fi

  file="$DEPLOY_DIR/.env"
  if [[ -f "$file" ]]; then
    missing="$(missing_vars "$file" "${COMPOSE_REQUIRED_VARS[@]}" | paste -sd ' ' -)"
    [[ -z "$missing" ]] || problems+=("w $file brakuje wartości: $missing")
  fi

  if [[ -n "$environment" ]]; then
    file="$DEPLOY_DIR/.env.$environment"
    if [[ -f "$file" ]]; then
      missing="$(missing_vars "$file" "${APP_REQUIRED_VARS[@]}" | paste -sd ' ' -)"
      [[ -z "$missing" ]] || problems+=("w $file brakuje wartości: $missing")
    fi
  fi

  if ((${#problems[@]} > 0)); then
    for name in "${problems[@]}"; do
      log "BŁĄD: $name" >&2
    done
    fail "Uzupełnij pliki .env na serwerze (opis zmiennych: docs/DEPLOY.md, punkt 2.4)"
  fi
}

load_env() {
  local env_file="$DEPLOY_DIR/.env"
  check_env_files "${1:-}"
  set -a
  # shellcheck source=/dev/null
  . "$env_file"
  set +a
  BACKUP_DIR="${BACKUP_DIR:-/var/backups/rpjw}"
  BACKUP_RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"
  RCLONE_REMOTE="${RCLONE_REMOTE:-}"
}

compose() {
  docker compose --project-name "$COMPOSE_PROJECT" --project-directory "$DEPLOY_DIR" \
    -f "$DEPLOY_DIR/docker-compose.yml" "$@"
}

require_environment() {
  case "${1:-}" in
    prod | staging) ;;
    *) fail "Podaj środowisko: prod albo staging" ;;
  esac
}

app_service() {
  printf 'app-%s' "$1"
}

database_name() {
  printf 'rpjw_%s' "$1"
}

media_volume() {
  printf '%s_media-%s' "$COMPOSE_PROJECT" "$1"
}

image_ref() {
  case "$1" in
    prod) printf '%s:%s' "$IMAGE_REPO" "${PROD_IMAGE_TAG:-prod}" ;;
    staging) printf '%s:%s' "$IMAGE_REPO" "${STAGING_IMAGE_TAG:-staging}" ;;
  esac
}

previous_image_ref() {
  printf '%s:%s-previous' "$IMAGE_REPO" "$1"
}

container_id() {
  compose ps -q "$1" 2>/dev/null || true
}

wait_for_healthy() {
  local service="$1"
  local timeout="${2:-300}"
  local deadline=$((SECONDS + timeout))
  local container state health

  while ((SECONDS < deadline)); do
    container="$(container_id "$service")"
    if [[ -n "$container" ]]; then
      state="$(docker inspect --format '{{.State.Status}}' "$container")"
      health="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$container")"
      case "$state/$health" in
        running/healthy) return 0 ;;
        running/unhealthy | exited/* | dead/* | restarting/*)
          log "Kontener $service: stan $state, health $health"
          return 1
          ;;
      esac
    fi
    sleep 5
  done

  log "Kontener $service nie osiągnął stanu healthy w ciągu ${timeout} s"
  return 1
}

dump_database() {
  local environment="$1"
  local target="$2"
  local database
  database="$(database_name "$environment")"

  compose exec -T postgres pg_dump -U postgres -d "$database" -Fc >"$target.partial"
  [[ -s "$target.partial" ]] || fail "Pusty zrzut bazy $database"
  mv "$target.partial" "$target"
}

OLD_DOMAIN_PATTERN='^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$'

old_domain_setting() {
  local env_file="$DEPLOY_DIR/.env"
  [[ -f "$env_file" ]] || return 0
  env_file_value "$env_file" OLD_DOMAIN
}

configure_old_domain_site() {
  local template="$DEPLOY_DIR/caddy/old-domain.caddy"
  local enabled_dir="$DEPLOY_DIR/caddy/enabled"
  local target="$enabled_dir/old-domain.caddy"
  local old_domain
  old_domain="$(old_domain_setting)"
  mkdir -p "$enabled_dir"

  if [[ -z "$old_domain" ]]; then
    [[ -e "$target" ]] || return 1
    rm -f "$target"
    log "OLD_DOMAIN pusty – blok starej domeny usunięty z konfiguracji Caddy"
    return 0
  fi

  [[ "$old_domain" =~ $OLD_DOMAIN_PATTERN ]] \
    || fail "Nieprawidłowa wartość OLD_DOMAIN w $DEPLOY_DIR/.env: '$old_domain' (oczekiwana sama domena, np. jerzywyszynski.pl)"
  [[ -f "$template" ]] || fail "Brak szablonu $template"
  if [[ -f "$target" ]] && cmp -s "$template" "$target"; then
    return 1
  fi
  cp "$template" "$target.new"
  chmod 644 "$target.new"
  mv -f "$target.new" "$target"
  log "OLD_DOMAIN=$old_domain – blok starej domeny włączony w konfiguracji Caddy"
  return 0
}

reload_caddy() {
  if [[ -z "$(container_id caddy)" ]]; then
    log "Caddy nie działa – nowa konfiguracja zostanie użyta przy starcie kontenera"
    return 0
  fi
  log "Przeładowuję konfigurację Caddy"
  compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile \
    || fail "Caddy odrzucił nową konfigurację – nadal działa poprzednia. Popraw deploy/Caddyfile lub deploy/caddy/ i wdróż ponownie."
  log "Konfiguracja Caddy przeładowana"
}
