#!/usr/bin/env bash
set -Eeuo pipefail

SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=lib.sh
. "$SOURCE_DIR/scripts/lib.sh"

usage() {
  cat <<'EOF'
Użycie: sync-files.sh <katalog docelowy>

Instaluje w katalogu docelowym (na serwerze /opt/rpjw) pliki z rozpakowanej paczki deploy/:
scripts/, docker-compose.yml, Caddyfile, postgres/ i coming-soon/ (strona „w przygotowaniu”).
Pliki .env* nie są kopiowane ani usuwane.
Po zmianie Caddyfile lub coming-soon/ przeładowuje konfigurację działającego kontenera caddy
(bez restartu aplikacji).
Uruchamiane przez GitHub Actions przed deploy.sh.
EOF
}

TARGET_DIR=""

install_file() {
  local source="$1"
  local target="$2"
  local mode="$3"
  mkdir -p "$(dirname "$target")"
  cp "$source" "$target.sync-new"
  chmod "$mode" "$target.sync-new"
  mv -f "$target.sync-new" "$target"
}

install_tree() {
  local name="$1"
  local source_file relative mode
  while IFS= read -r -d '' source_file; do
    relative="${source_file#"$SOURCE_DIR/"}"
    mode=644
    [[ "$relative" != *.sh ]] || mode=755
    install_file "$source_file" "$TARGET_DIR/$relative" "$mode"
  done < <(find "$SOURCE_DIR/$name" -type f ! -name '.env*' -print0)
  find "$TARGET_DIR/$name" -type d -exec chmod 755 {} +
}

install_caddyfile() {
  local source="$SOURCE_DIR/Caddyfile"
  local target="$TARGET_DIR/Caddyfile"
  if [[ -f "$target" ]] && cmp -s "$source" "$target"; then
    return 1
  fi
  cat "$source" >"$target"
  chmod 644 "$target"
  return 0
}

sync_coming_soon() {
  local source="$SOURCE_DIR/coming-soon"
  local target="$TARGET_DIR/coming-soon"
  local target_file relative
  if [[ -d "$target" ]] && diff -rq "$source" "$target" >/dev/null 2>&1; then
    return 1
  fi
  mkdir -p "$target"
  install_tree coming-soon
  while IFS= read -r -d '' target_file; do
    relative="${target_file#"$target/"}"
    [[ -e "$source/$relative" ]] || rm -f "$target_file"
  done < <(find "$target" -type f -print0)
  return 0
}

reload_caddy() {
  DEPLOY_DIR="$TARGET_DIR"
  if [[ -z "$(container_id caddy)" ]]; then
    log "Caddy nie działa – nowy Caddyfile zostanie użyty przy starcie kontenera"
    return 0
  fi
  check_env_files
  log "Przeładowuję konfigurację Caddy"
  compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile \
    || fail "Caddy odrzucił nowy Caddyfile – nadal działa poprzednia konfiguracja. Popraw deploy/Caddyfile i wdróż ponownie."
  log "Konfiguracja Caddy przeładowana"
}

main() {
  if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
    usage
    exit 0
  fi
  [[ -n "${1:-}" && -d "$1" ]] || fail "Podaj istniejący katalog docelowy (np. /opt/rpjw)"
  TARGET_DIR="$(cd "$1" && pwd)"
  [[ "$TARGET_DIR" != "$SOURCE_DIR" ]] || fail "Katalog docelowy nie może być katalogiem paczki"

  local required
  for required in scripts/deploy.sh scripts/lib.sh docker-compose.yml Caddyfile postgres/init coming-soon/index.html; do
    [[ -e "$SOURCE_DIR/$required" ]] || fail "W paczce brakuje $required"
  done

  install_tree scripts
  install_tree postgres
  install_file "$SOURCE_DIR/docker-compose.yml" "$TARGET_DIR/docker-compose.yml" 644
  log "Zsynchronizowano scripts/, postgres/ i docker-compose.yml w $TARGET_DIR (wersja deploy.sh: $("$TARGET_DIR/scripts/deploy.sh" --version))"

  local caddy_changed=false
  if install_caddyfile; then
    caddy_changed=true
    log "Caddyfile zmieniony"
  fi
  if sync_coming_soon; then
    caddy_changed=true
    log "Strona w przygotowaniu (coming-soon/) zmieniona"
  fi

  if [[ "$caddy_changed" == true ]]; then
    reload_caddy
  else
    log "Caddyfile i coming-soon/ bez zmian"
  fi
}

main "$@"
