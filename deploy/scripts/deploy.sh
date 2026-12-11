#!/usr/bin/env bash
set -Eeuo pipefail

# shellcheck source=lib.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

usage() {
  cat <<'EOF'
Użycie: deploy.sh <prod|staging> [--rollback]

  deploy.sh staging           pobiera nowy obraz, uruchamia go i sprawdza /api/health;
                              przy błędzie wraca do poprzedniego obrazu
  deploy.sh prod --rollback   ręczny powrót do obrazu sprzed ostatniego wdrożenia
EOF
}

HEALTH_TIMEOUT_SECONDS="${HEALTH_TIMEOUT_SECONDS:-300}"

restart_service() {
  local service="$1"
  compose up -d --no-deps --force-recreate "$service"
}

rollback_to_previous() {
  local environment="$1"
  local service image previous
  service="$(app_service "$environment")"
  image="$(image_ref "$environment")"
  previous="$(previous_image_ref "$environment")"

  docker image inspect "$previous" >/dev/null 2>&1 || fail "Brak obrazu $previous – nie ma do czego wrócić"

  log "Przywracam poprzedni obraz $previous jako $image"
  docker tag "$previous" "$image"
  restart_service "$service"

  if wait_for_healthy "$service" "$HEALTH_TIMEOUT_SECONDS"; then
    log "Przywrócono poprzednią wersję $service"
  else
    compose logs --tail 100 "$service" || true
    fail "Poprzednia wersja $service też nie działa – sprawdź logi i rozważ restore.sh"
  fi
}

backup_before_deploy() {
  local environment="$1"
  local target_dir="$BACKUP_DIR/pre-deploy"

  [[ -n "$(container_id postgres)" ]] || return 0
  mkdir -p "$target_dir"
  log "Zrzut bazy $(database_name "$environment") przed wdrożeniem"
  dump_database "$environment" "$target_dir/$(date '+%Y-%m-%d_%H%M%S')-$environment.dump"
  find "$target_dir" -maxdepth 1 -type f -name "*-$environment.dump" -printf '%T@ %p\n' \
    | sort -rn | tail -n +6 | cut -d' ' -f2- | xargs -r rm -f
}

deploy() {
  local environment="$1"
  local service image previous current
  service="$(app_service "$environment")"
  image="$(image_ref "$environment")"
  previous="$(previous_image_ref "$environment")"
  current="$(container_id "$service")"

  if [[ -n "$current" ]]; then
    docker tag "$(docker inspect --format '{{.Image}}' "$current")" "$previous"
    log "Bieżący obraz zapamiętany jako $previous"
  fi

  log "Pobieram $image"
  compose pull "$service"

  compose up -d postgres caddy
  wait_for_healthy postgres 120 || fail "Baza danych nie działa"

  backup_before_deploy "$environment"

  log "Uruchamiam $service (migracje bazy wykonają się przy starcie aplikacji)"
  restart_service "$service"

  if wait_for_healthy "$service" "$HEALTH_TIMEOUT_SECONDS"; then
    log "Wdrożenie $service zakończone, /api/health odpowiada poprawnie"
    docker image prune -f >/dev/null
    return 0
  fi

  compose logs --tail 100 "$service" || true
  if [[ -n "$current" ]]; then
    rollback_to_previous "$environment"
  fi
  fail "Wdrożenie $service nie powiodło się"
}

main() {
  if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
    usage
    exit 0
  fi
  require_environment "${1:-}"
  load_env

  case "${2:-}" in
    "") deploy "$1" ;;
    --rollback) rollback_to_previous "$1" ;;
    *)
      usage
      exit 1
      ;;
  esac
}

main "$@"
