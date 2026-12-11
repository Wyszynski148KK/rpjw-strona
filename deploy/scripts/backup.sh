#!/usr/bin/env bash
set -Eeuo pipefail

# shellcheck source=lib.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

ENVIRONMENTS=(prod staging)
CRON_SCHEDULE="${CRON_SCHEDULE:-0 3 * * *}"

usage() {
  cat <<'EOF'
Użycie: backup.sh [--install-cron]

  backup.sh                 zrzut baz rpjw_prod i rpjw_staging oraz archiwa mediów
                            do BACKUP_DIR/daily/<data>, rotacja BACKUP_RETENTION_DAYS dni,
                            kopia do RCLONE_REMOTE (jeśli ustawiony)
  backup.sh --install-cron  dodaje nocny backup (03:00) do crontab bieżącego użytkownika
EOF
}

archive_media() {
  local environment="$1"
  local target="$2"

  docker run --rm --entrypoint tar \
    -v "$(media_volume "$environment"):/media:ro" \
    "$POSTGRES_IMAGE" -C /media -czf - . >"$target.partial"
  mv "$target.partial" "$target"
}

rotate_local() {
  find "$BACKUP_DIR/daily" -mindepth 1 -maxdepth 1 -type d \
    -mtime "+$((BACKUP_RETENTION_DAYS - 1))" -print -exec rm -rf {} +
}

upload_remote() {
  local source_dir="$1"
  local stamp="$2"

  if [[ -z "$RCLONE_REMOTE" ]]; then
    log "RCLONE_REMOTE nie jest ustawiony – pomijam kopię zewnętrzną"
    return 0
  fi
  command -v rclone >/dev/null || fail "Brak rclone – zainstaluj go albo wyczyść RCLONE_REMOTE"

  log "Wysyłam kopię do $RCLONE_REMOTE/daily/$stamp"
  rclone copy "$source_dir" "$RCLONE_REMOTE/daily/$stamp" --checksum
  rclone delete "$RCLONE_REMOTE/daily" --min-age "${BACKUP_RETENTION_DAYS}d"
  rclone rmdirs "$RCLONE_REMOTE/daily" --leave-root
}

run_backup() {
  local stamp target environment
  stamp="$(date '+%Y-%m-%d_%H%M')"
  target="$BACKUP_DIR/daily/$stamp"

  umask 077
  mkdir -p "$target"
  exec 9>"$BACKUP_DIR/.backup.lock"
  flock -n 9 || fail "Inny backup jest w toku"

  [[ -n "$(container_id postgres)" ]] || fail "Kontener postgres nie działa"

  for environment in "${ENVIRONMENTS[@]}"; do
    log "Zrzut bazy $(database_name "$environment")"
    dump_database "$environment" "$target/db-$environment.dump"
    log "Archiwum mediów $(media_volume "$environment")"
    archive_media "$environment" "$target/media-$environment.tar.gz"
  done

  (cd "$target" && sha256sum -- * >SHA256SUMS)
  log "Backup lokalny gotowy: $target ($(du -sh "$target" | cut -f1))"

  rotate_local
  upload_remote "$target" "$stamp"
  log "Backup zakończony"
}

install_cron() {
  local script entry
  script="$DEPLOY_DIR/scripts/backup.sh"
  entry="$CRON_SCHEDULE /usr/bin/env bash $script >>$BACKUP_DIR/backup.log 2>&1"

  mkdir -p "$BACKUP_DIR"
  if grep -Fq "$script" <<<"$(crontab -l 2>/dev/null || true)"; then
    log "Wpis backupu już jest w crontab"
    return 0
  fi
  { crontab -l 2>/dev/null || true; echo "$entry"; } | crontab -
  log "Dodano do crontab: $entry"
}

main() {
  load_env
  case "${1:-}" in
    "") run_backup ;;
    --install-cron) install_cron ;;
    -h | --help) usage ;;
    *)
      usage
      exit 1
      ;;
  esac
}

main "$@"
