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

load_env() {
  local env_file="$DEPLOY_DIR/.env"
  [[ -f "$env_file" ]] || fail "Brak pliku $env_file (wzór: .env.example)"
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
