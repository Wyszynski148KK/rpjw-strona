#!/usr/bin/env bash
set -Eeuo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CADDY_IMAGE="${CADDY_IMAGE:-caddy:2-alpine}"
CADDYFILE="$REPO_DIR/deploy/Caddyfile"
OLD_DOMAIN_TEMPLATE="$REPO_DIR/deploy/caddy/old-domain.caddy"
COMING_SOON_DIR="$REPO_DIR/deploy/coming-soon"
TEST_OLD_DOMAIN="jerzywyszynski.pl"

. "$REPO_DIR/deploy/scripts/lib.sh"

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

host_path() {
  if command -v cygpath >/dev/null 2>&1; then
    cygpath -w "$1"
  else
    printf '%s' "$1"
  fi
}

caddy_run() {
  MSYS_NO_PATHCONV=1 docker run --rm \
    --mount "type=bind,source=$(host_path "$CADDYFILE"),target=/etc/caddy/Caddyfile,readonly" \
    --mount "type=bind,source=$(host_path "$DEPLOY_DIR/caddy/enabled"),target=/etc/caddy/enabled,readonly" \
    --mount "type=bind,source=$(host_path "$COMING_SOON_DIR"),target=/srv/coming-soon,readonly" \
    "$@"
}

check_format() {
  local file="$1"
  local name="$2"
  if ! MSYS_NO_PATHCONV=1 docker run --rm \
    --mount "type=bind,source=$(host_path "$file"),target=/tmp/checked.caddy,readonly" \
    "$CADDY_IMAGE" caddy fmt /tmp/checked.caddy | diff -u "$file" -; then
    echo "BŁĄD: $name nie jest sformatowany – popraw według diff powyżej" >&2
    exit 1
  fi
}

prepare_deploy_dir() {
  local old_domain="$1"
  DEPLOY_DIR="$WORK_DIR/old-domain-${old_domain:-empty}"
  mkdir -p "$DEPLOY_DIR/caddy"
  cp "$OLD_DOMAIN_TEMPLATE" "$DEPLOY_DIR/caddy/old-domain.caddy"
  printf 'DOMAIN=rpjw.pl\nOLD_DOMAIN=%s\n' "$old_domain" >"$DEPLOY_DIR/.env"
  configure_old_domain_site >/dev/null || true
}

expect_in() {
  local adapted="$1"
  local needle="$2"
  local message="$3"
  grep -qF -- "$needle" <<<"$adapted" || { echo "BŁĄD: $message" >&2; exit 1; }
}

expect_not_in() {
  local adapted="$1"
  local needle="$2"
  local message="$3"
  if grep -qF -- "$needle" <<<"$adapted"; then
    echo "BŁĄD: $message" >&2
    exit 1
  fi
}

auth_hash="$(docker run --rm "$CADDY_IMAGE" caddy hash-password --plaintext ci-tylko-walidacja)"

echo "Formatowanie (caddy fmt)"
check_format "$CADDYFILE" "deploy/Caddyfile"
check_format "$OLD_DOMAIN_TEMPLATE" "deploy/caddy/old-domain.caddy"

for old_domain in "" "$TEST_OLD_DOMAIN"; do
  prepare_deploy_dir "$old_domain"
  for coming_soon in true false; do
    label="OLD_DOMAIN='${old_domain}' COMING_SOON=$coming_soon"
    echo "$label: caddy adapt i caddy validate"
    env_args=(
      -e DOMAIN=rpjw.pl
      -e "OLD_DOMAIN=$old_domain"
      -e ACME_EMAIL=ci@example.com
      -e STAGING_AUTH_USER=ci
      -e "STAGING_AUTH_HASH=$auth_hash"
      -e "COMING_SOON=$coming_soon"
    )
    adapted="$(caddy_run "${env_args[@]}" "$CADDY_IMAGE" caddy adapt --config /etc/caddy/Caddyfile --adapter caddyfile 2>/dev/null)"
    expect_in "$adapted" "'$coming_soon' == 'true'" "$label: brak przełącznika COMING_SOON w konfiguracji"
    expect_in "$adapted" '"/srv/coming-soon"' "$label: brak katalogu /srv/coming-soon w konfiguracji"
    expect_in "$adapted" 'app-prod:3000' "$label: brak reverse_proxy do app-prod"
    expect_in "$adapted" 'app-staging:3000' "$label: brak reverse_proxy do app-staging"
    expect_in "$adapted" '"rpjw.pl"' "$label: brak bloku rpjw.pl"
    expect_in "$adapted" '"www.rpjw.pl"' "$label: brak przekierowania www.rpjw.pl"
    expect_in "$adapted" '"test.rpjw.pl"' "$label: brak bloku test.rpjw.pl"
    expect_in "$adapted" 'http_basic' "$label: brak basic auth dla test.rpjw.pl"
    if [[ -z "$old_domain" ]]; then
      expect_not_in "$adapted" "$TEST_OLD_DOMAIN" "$label: Caddy zna starą domenę mimo pustego OLD_DOMAIN"
    else
      expect_in "$adapted" "\"$old_domain\"" "$label: brak bloku starej domeny"
      expect_in "$adapted" "\"www.$old_domain\"" "$label: brak bloku www starej domeny"
      expect_in "$adapted" 'https://rpjw.pl{http.request.uri}' "$label: stara domena nie przekierowuje na rpjw.pl"
    fi
    caddy_run "${env_args[@]}" "$CADDY_IMAGE" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1 \
      || { caddy_run "${env_args[@]}" "$CADDY_IMAGE" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile; exit 1; }
    echo "$label: konfiguracja poprawna"
  done
done
