#!/usr/bin/env bash
set -Eeuo pipefail

# shellcheck source=lib.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

usage() {
  cat <<'EOF'
Użycie: restore.sh <prod|staging> <kopia> [--from prod|staging] [--db-only|--media-only] [--yes]

  <kopia>        nazwa katalogu z BACKUP_DIR/daily (np. 2026-12-11_0300), pełna ścieżka
                 do katalogu kopii, nazwa kopii w RCLONE_REMOTE (zostanie pobrana)
                 albo ścieżka do pojedynczego pliku .dump (tylko baza, np. z pre-deploy)
  --from         z którego środowiska wziąć dane (domyślnie to samo), np. prod → staging
  --db-only      tylko baza danych
  --media-only   tylko media
  --yes          bez pytania o potwierdzenie

Przed nadpisaniem bieżąca baza jest zrzucana do BACKUP_DIR/pre-restore.
EOF
}

resolve_backup_dir() {
  local name="$1"

  if [[ -d "$name" ]]; then
    printf '%s' "$name"
    return 0
  fi
  if [[ -d "$BACKUP_DIR/daily/$name" ]]; then
    printf '%s' "$BACKUP_DIR/daily/$name"
    return 0
  fi
  [[ -n "$RCLONE_REMOTE" ]] || fail "Nie znaleziono kopii $name"

  local download_dir="$BACKUP_DIR/restore/$name"
  log "Pobieram kopię $name z $RCLONE_REMOTE" >&2
  mkdir -p "$download_dir"
  rclone copy "$RCLONE_REMOTE/daily/$name" "$download_dir" --checksum >&2
  [[ -n "$(ls -A "$download_dir")" ]] || fail "Kopia $name jest pusta albo nie istnieje w $RCLONE_REMOTE"
  printf '%s' "$download_dir"
}

verify_checksums() {
  local source_dir="$1"
  [[ -f "$source_dir/SHA256SUMS" ]] || return 0
  (cd "$source_dir" && sha256sum --quiet --ignore-missing -c SHA256SUMS) \
    || fail "Sumy kontrolne kopii się nie zgadzają"
}

restore_database() {
  local environment="$1"
  local dump="$2"
  local database pre_restore_dir
  database="$(database_name "$environment")"
  pre_restore_dir="$BACKUP_DIR/pre-restore"

  [[ -s "$dump" ]] || fail "Brak pliku $dump"
  mkdir -p "$pre_restore_dir"
  log "Zrzut bieżącej bazy $database do $pre_restore_dir"
  dump_database "$environment" "$pre_restore_dir/$(date '+%Y-%m-%d_%H%M%S')-$environment.dump"

  log "Odtwarzam bazę $database z $dump"
  compose exec -T postgres psql -v ON_ERROR_STOP=1 -U postgres -d postgres \
    -c "DROP DATABASE IF EXISTS \"$database\" WITH (FORCE)" \
    -c "CREATE DATABASE \"$database\" OWNER \"$database\" ENCODING 'UTF8' TEMPLATE template0" \
    -c "REVOKE ALL ON DATABASE \"$database\" FROM PUBLIC"
  compose exec -T postgres pg_restore -U postgres -d "$database" \
    --no-owner --no-acl --role="$database" --exit-on-error <"$dump"
}

restore_media() {
  local environment="$1"
  local archive="$2"

  [[ -s "$archive" ]] || fail "Brak pliku $archive"
  log "Odtwarzam media $(media_volume "$environment") z $archive"
  docker run --rm -i --entrypoint sh \
    -v "$(media_volume "$environment"):/media" \
    "$POSTGRES_IMAGE" -c "find /media -mindepth 1 -delete && tar -C /media -xzf - && chown -R $APP_UID_GID /media" \
    <"$archive"
}

confirm() {
  local environment="$1"
  local answer
  read -r -p "To nadpisze dane środowiska $environment. Wpisz '$environment', aby kontynuować: " answer
  [[ "$answer" == "$environment" ]] || fail "Przerwano"
}

main() {
  if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
    usage
    exit 0
  fi
  require_environment "${1:-}"
  [[ -n "${2:-}" ]] || {
    usage
    exit 1
  }

  local environment="$1"
  local backup_name="$2"
  local source_environment="$1"
  local restore_db=true
  local restore_files=true
  local assume_yes=false
  shift 2

  while (($# > 0)); do
    case "$1" in
      --from)
        require_environment "${2:-}"
        source_environment="$2"
        shift
        ;;
      --db-only) restore_files=false ;;
      --media-only) restore_db=false ;;
      --yes) assume_yes=true ;;
      *)
        usage
        exit 1
        ;;
    esac
    shift
  done

  load_env
  local source_dir service dump_file
  service="$(app_service "$environment")"
  if [[ -f "$backup_name" ]]; then
    dump_file="$backup_name"
    restore_files=false
  else
    source_dir="$(resolve_backup_dir "$backup_name")"
    dump_file="$source_dir/db-$source_environment.dump"
    verify_checksums "$source_dir"
  fi

  [[ "$assume_yes" == true ]] || confirm "$environment"

  compose up -d postgres
  wait_for_healthy postgres 120 || fail "Baza danych nie działa"

  log "Zatrzymuję $service"
  compose stop "$service"

  if [[ "$restore_db" == true ]]; then
    restore_database "$environment" "$dump_file"
  fi
  if [[ "$restore_files" == true ]]; then
    restore_media "$environment" "$source_dir/media-$source_environment.tar.gz"
  fi

  log "Uruchamiam $service"
  compose up -d --no-deps "$service"
  wait_for_healthy "$service" 300 || fail "Aplikacja $service nie wstała po odtworzeniu – sprawdź logi"
  log "Odtwarzanie zakończone"
}

main "$@"
