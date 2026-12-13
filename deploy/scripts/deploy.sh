#!/usr/bin/env bash
set -Eeuo pipefail

# shellcheck source=lib.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

SCRIPT_VERSION=3

usage() {
  cat <<'EOF'
Użycie: deploy.sh <prod|staging> [--rollback | --image <tag>] [--registry-user <login>] [--expect-version <n>]
       deploy.sh --version

  deploy.sh staging                        pobiera nowy obraz, uruchamia go i sprawdza /api/health;
                                           przy błędzie wraca do poprzedniego obrazu
  deploy.sh staging --image staging-<sha>  wdraża konkretny obraz (używane przez GitHub Actions)
  deploy.sh prod --rollback                ręczny powrót do obrazu sprzed ostatniego wdrożenia

  Przy wdrożeniu pobierany jest też obraz narzędzi <IMAGE_REPO>:tools-<środowisko> (pnpm seed na serwerze).

  --registry-user <login>   logowanie do rejestru obrazów tokenem podanym na wejściu standardowym,
                            w tymczasowej konfiguracji Dockera usuwanej po zakończeniu
  --expect-version <n>      przerywa wdrożenie, jeśli wersja skryptu jest inna niż n (GitHub Actions)
EOF
}

HEALTH_TIMEOUT_SECONDS="${HEALTH_TIMEOUT_SECONDS:-300}"
TEMP_DOCKER_CONFIG=""

cleanup_registry_login() {
  [[ -n "$TEMP_DOCKER_CONFIG" ]] && rm -rf "$TEMP_DOCKER_CONFIG"
  return 0
}

registry_login() {
  local user="$1"
  local token=""
  IFS= read -r token || true
  [[ -n "$token" ]] || fail "Brak tokenu rejestru na wejściu standardowym"

  TEMP_DOCKER_CONFIG="$(mktemp -d)"
  trap cleanup_registry_login EXIT
  export DOCKER_CONFIG="$TEMP_DOCKER_CONFIG"
  printf '%s' "$token" | docker login "${IMAGE_REPO%%/*}" -u "$user" --password-stdin >/dev/null
  log "Zalogowano do rejestru ${IMAGE_REPO%%/*} jako $user (konfiguracja tymczasowa)"
}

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

pull_image() {
  local environment="$1"
  local requested_tag="$2"
  local service image source
  service="$(app_service "$environment")"
  image="$(image_ref "$environment")"

  if [[ -z "$requested_tag" ]]; then
    log "Pobieram $image"
    compose pull "$service"
    return 0
  fi

  [[ "$requested_tag" =~ ^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$ ]] || fail "Nieprawidłowy tag obrazu: $requested_tag"
  source="$IMAGE_REPO:$requested_tag"
  log "Pobieram $source"
  docker pull "$source"
  docker tag "$source" "$image"
  log "Obraz $source oznaczony jako $image"
}

tools_image_ref() {
  printf '%s:tools-%s' "$IMAGE_REPO" "$1"
}

pull_tools_image() {
  local tools
  tools="$(tools_image_ref "$1")"
  log "Pobieram obraz narzędzi $tools (seed z serwera)"
  docker pull "$tools" >/dev/null || log "UWAGA: nie udało się pobrać $tools – zostaje poprzednia wersja obrazu narzędzi"
}

deploy() {
  local environment="$1"
  local requested_tag="${2:-}"
  local service image previous current
  service="$(app_service "$environment")"
  image="$(image_ref "$environment")"
  previous="$(previous_image_ref "$environment")"
  current="$(container_id "$service")"

  if [[ -n "$current" ]]; then
    docker tag "$(docker inspect --format '{{.Image}}' "$current")" "$previous"
    log "Bieżący obraz zapamiętany jako $previous"
  fi

  pull_image "$environment" "$requested_tag"
  pull_tools_image "$environment"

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
  case "${1:-}" in
    -h | --help)
      usage
      exit 0
      ;;
    --version)
      printf '%s\n' "$SCRIPT_VERSION"
      exit 0
      ;;
  esac
  require_environment "${1:-}"
  local environment="$1"
  shift

  local mode="deploy"
  local image_tag=""
  local registry_user=""
  local expected_version=""
  while (($# > 0)); do
    case "$1" in
      --rollback)
        mode="rollback"
        shift
        ;;
      --image)
        [[ -n "${2:-}" ]] || fail "Podaj tag obrazu po --image"
        image_tag="$2"
        shift 2
        ;;
      --registry-user)
        [[ -n "${2:-}" ]] || fail "Podaj login po --registry-user"
        registry_user="$2"
        shift 2
        ;;
      --expect-version)
        [[ -n "${2:-}" ]] || fail "Podaj numer wersji po --expect-version"
        expected_version="$2"
        shift 2
        ;;
      *)
        usage
        exit 1
        ;;
    esac
  done

  if [[ -n "$expected_version" && "$expected_version" != "$SCRIPT_VERSION" ]]; then
    fail "Na serwerze jest stara wersja deploy.sh (wersja $SCRIPT_VERSION, oczekiwana $expected_version). Pliki z deploy/ nie zostały zsynchronizowane – sprawdź krok synchronizacji w GitHub Actions."
  fi

  [[ "$mode" == "deploy" || -z "$image_tag" ]] || fail "--image nie łączy się z --rollback"

  load_env "$environment"
  [[ -z "$registry_user" ]] || registry_login "$registry_user"

  case "$mode" in
    deploy) deploy "$environment" "$image_tag" ;;
    rollback) rollback_to_previous "$environment" ;;
  esac
}

main "$@"
