#!/usr/bin/env bash
set -Eeuo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CADDY_IMAGE="${CADDY_IMAGE:-caddy:2-alpine}"
CADDYFILE="$REPO_DIR/deploy/Caddyfile"
COMING_SOON_DIR="$REPO_DIR/deploy/coming-soon"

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
    --mount "type=bind,source=$(host_path "$COMING_SOON_DIR"),target=/srv/coming-soon,readonly" \
    "$@"
}

auth_hash="$(docker run --rm "$CADDY_IMAGE" caddy hash-password --plaintext ci-tylko-walidacja)"

echo "Formatowanie Caddyfile (caddy fmt)"
if ! caddy_run "$CADDY_IMAGE" caddy fmt /etc/caddy/Caddyfile | diff -u "$CADDYFILE" - ; then
  echo "BŁĄD: deploy/Caddyfile nie jest sformatowany – popraw według diff powyżej" >&2
  exit 1
fi

for coming_soon in true false; do
  echo "COMING_SOON=$coming_soon: caddy adapt i caddy validate"
  env_args=(
    -e DOMAIN=rpjw.pl
    -e OLD_DOMAIN=jerzywyszynski.pl
    -e ACME_EMAIL=ci@example.com
    -e STAGING_AUTH_USER=ci
    -e "STAGING_AUTH_HASH=$auth_hash"
    -e "COMING_SOON=$coming_soon"
  )
  adapted="$(caddy_run "${env_args[@]}" "$CADDY_IMAGE" caddy adapt --config /etc/caddy/Caddyfile --adapter caddyfile 2>/dev/null)"
  grep -q "'$coming_soon' == 'true'" <<<"$adapted" || { echo "BŁĄD: brak przełącznika COMING_SOON=$coming_soon w konfiguracji" >&2; exit 1; }
  grep -q '"/srv/coming-soon"' <<<"$adapted" || { echo "BŁĄD: brak katalogu /srv/coming-soon w konfiguracji" >&2; exit 1; }
  grep -q 'app-prod:3000' <<<"$adapted" || { echo "BŁĄD: brak reverse_proxy do app-prod" >&2; exit 1; }
  caddy_run "${env_args[@]}" "$CADDY_IMAGE" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1 \
    || { caddy_run "${env_args[@]}" "$CADDY_IMAGE" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile; exit 1; }
  echo "COMING_SOON=$coming_soon: konfiguracja poprawna"
done
