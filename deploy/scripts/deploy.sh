#!/usr/bin/env bash
set -Eeuo pipefail

# shellcheck source=lib.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

SCRIPT_VERSION=6

usage() {
  cat <<'EOF'
Użycie: deploy.sh <prod|staging> [--rollback | --image <tag> | --fix-media] [--registry-user <login>] [--expect-version <n>]
       deploy.sh --version

  deploy.sh staging                        pobiera nowy obraz, uruchamia go i sprawdza /api/health;
                                           przy błędzie wraca do poprzedniego obrazu
  deploy.sh staging --image staging-<sha>  wdraża konkretny obraz (używane przez GitHub Actions)
  deploy.sh prod --rollback                ręczny powrót do obrazu sprzed ostatniego wdrożenia
  deploy.sh prod --fix-media               tylko korekta właściciela plików w wolumenie mediów
                                           (np. po seedzie z obrazu narzędzi, który działa jako root)

  Przed każdym uruchomieniem aplikacji właściciel plików w wolumenie mediów jest ustawiany
  na użytkownika z obrazu aplikacji (tylko pliki z innym właścicielem).

  Blok starej domeny w Caddy (caddy/enabled/old-domain.caddy) istnieje tylko przy niepustym
  OLD_DOMAIN w .env; przy pustym jest usuwany, a Caddy przeładowywany.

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
  (fix_media_permissions "$environment") || log "UWAGA: korekta uprawnień mediów nie powiodła się – kontynuuję przywracanie"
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

media_owner_info() {
  local service="$1"
  compose run --rm --no-deps -T --entrypoint sh "$service" \
    -c 'printf "%s %s %s\n" "$(id -u)" "$(id -g)" "${MEDIA_DIR:-}"'
}

fix_media_permissions() {
  local environment="$1"
  local service uid gid media_dir changed
  service="$(app_service "$environment")"

  read -r uid gid media_dir < <(media_owner_info "$service" | tr -d '\r' | tail -n 1) || true
  [[ "$uid" =~ ^[0-9]+$ && "$gid" =~ ^[0-9]+$ ]] || fail "Nie udało się odczytać uid/gid użytkownika z obrazu $service"
  [[ "$media_dir" == /* ]] || fail "Obraz $service nie ma bezwzględnej ścieżki MEDIA_DIR (jest: '${media_dir}')"
  [[ "$uid" != "0" ]] || fail "Obraz $service działa jako root – oczekiwany użytkownik aplikacji"

  changed="$(compose run --rm --no-deps -T -u root --entrypoint sh "$service" \
    -c 'set -e; mkdir -p "$1"; wrong="$(find "$1" \( ! -user "$2" -o ! -group "$3" \))"; if [ -n "$wrong" ]; then chown -R "$2:$3" "$1"; printf "%s\n" "$wrong" | wc -l; else echo 0; fi' \
    sh "$media_dir" "$uid" "$gid" | tr -d '\r' | tail -n 1)"
  [[ "$changed" =~ ^[0-9]+$ ]] || fail "Korekta uprawnień mediów $(media_volume "$environment") nie powiodła się"

  if ((changed > 0)); then
    log "Media $(media_volume "$environment"): zmieniono właściciela $changed plików/katalogów na $uid:$gid"
  else
    log "Media $(media_volume "$environment"): właściciel $uid:$gid poprawny, bez zmian"
  fi

  compose run --rm --no-deps -T --entrypoint sh "$service" \
    -c 'probe="$1/.write-test-$$" && touch "$probe" && rm -f "$probe"' sh "$media_dir" \
    || fail "Użytkownik aplikacji $uid:$gid nie może zapisywać w $media_dir"
  log "Media $(media_volume "$environment"): zapis jako $uid:$gid działa ($media_dir)"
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

start_caddy() {
  local site_changed=false caddy_before caddy_after
  if configure_old_domain_site; then
    site_changed=true
  fi
  caddy_before="$(container_id caddy)"
  compose up -d caddy
  caddy_after="$(container_id caddy)"
  if [[ "$site_changed" == true && -n "$caddy_before" && "$caddy_before" == "$caddy_after" ]]; then
    reload_caddy
  fi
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

  start_caddy
  compose up -d postgres
  wait_for_healthy postgres 120 || fail "Baza danych nie działa"

  backup_before_deploy "$environment"
  fix_media_permissions "$environment"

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
      --fix-media)
        mode="fix-media"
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
    fix-media) fix_media_permissions "$environment" ;;
  esac
}

main "$@"
