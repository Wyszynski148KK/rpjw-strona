#!/usr/bin/env bash
set -Eeuo pipefail

DEPLOY_USER="${DEPLOY_USER:-deploy}"
APP_DIR="${APP_DIR:-/opt/rpjw}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/rpjw}"
SWAP_SIZE="${SWAP_SIZE:-2G}"
TIMEZONE="Europe/Warsaw"
SSH_PUBLIC_KEY="${SSH_PUBLIC_KEY:-}"

log() {
  printf '\n==> %s\n' "$*"
}

fail() {
  printf 'BŁĄD: %s\n' "$*" >&2
  exit 1
}

require_root() {
  [[ "$(id -u)" -eq 0 ]] || fail "Uruchom jako root: sudo bash server-setup.sh"
  # shellcheck source=/dev/null
  . /etc/os-release
  [[ "${ID:-}" == "ubuntu" ]] || fail "Skrypt jest przygotowany dla Ubuntu (wykryto: ${ID:-nieznany})"
}

update_system() {
  log "Aktualizacja systemu"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update
  apt-get -y -o Dpkg::Options::=--force-confold upgrade
  apt-get install -y ca-certificates curl gnupg ufw fail2ban unattended-upgrades \
    apt-listchanges rclone cron logrotate
}

set_timezone() {
  log "Strefa czasowa $TIMEZONE"
  timedatectl set-timezone "$TIMEZONE"
}

create_deploy_user() {
  log "Użytkownik $DEPLOY_USER"
  if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
    adduser --disabled-password --gecos "" "$DEPLOY_USER"
  fi
  usermod -aG sudo "$DEPLOY_USER"

  local ssh_dir="/home/$DEPLOY_USER/.ssh"
  local keys="$ssh_dir/authorized_keys"
  install -d -m 700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$ssh_dir"
  touch "$keys"

  if [[ -n "$SSH_PUBLIC_KEY" ]]; then
    grep -qxF "$SSH_PUBLIC_KEY" "$keys" || printf '%s\n' "$SSH_PUBLIC_KEY" >>"$keys"
  elif [[ -s /root/.ssh/authorized_keys ]]; then
    cat /root/.ssh/authorized_keys >>"$keys"
    sort -u -o "$keys" "$keys"
  fi
  chown "$DEPLOY_USER:$DEPLOY_USER" "$keys"
  chmod 600 "$keys"

  grep -qE '^(ssh-|ecdsa-|sk-)' "$keys" \
    || fail "Brak klucza SSH dla $DEPLOY_USER – podaj SSH_PUBLIC_KEY albo dodaj klucz do /root/.ssh/authorized_keys"

  if passwd -S "$DEPLOY_USER" | awk '{exit !($2 == "L" || $2 == "NP")}'; then
    if [[ -t 0 ]]; then
      printf 'Ustaw hasło dla %s (potrzebne do sudo):\n' "$DEPLOY_USER"
      passwd "$DEPLOY_USER"
    else
      printf 'UWAGA: ustaw hasło do sudo poleceniem: passwd %s\n' "$DEPLOY_USER"
    fi
  fi
}

harden_ssh() {
  log "SSH: logowanie tylko kluczem, bez roota"
  cat >/etc/ssh/sshd_config.d/00-rpjw-hardening.conf <<EOF
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
PermitEmptyPasswords no
X11Forwarding no
MaxAuthTries 4
LoginGraceTime 30
AllowUsers $DEPLOY_USER
EOF
  sshd -t || fail "Błędna konfiguracja SSH – nie przeładowuję"
  systemctl reload ssh 2>/dev/null || systemctl restart ssh
}

configure_firewall() {
  log "Zapora ufw: 22, 80, 443"
  ufw default deny incoming
  ufw default allow outgoing
  ufw allow 22/tcp
  ufw allow 80/tcp
  ufw allow 443/tcp
  ufw allow 443/udp
  ufw --force enable
}

configure_fail2ban() {
  log "fail2ban"
  cat >/etc/fail2ban/jail.local <<'EOF'
[DEFAULT]
bantime = 1h
findtime = 10m
maxretry = 5
backend = systemd

[sshd]
enabled = true
EOF
  systemctl enable --now fail2ban
  systemctl restart fail2ban
}

configure_unattended_upgrades() {
  log "Automatyczne aktualizacje bezpieczeństwa"
  cat >/etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF
  cat >/etc/apt/apt.conf.d/52rpjw-unattended-upgrades <<'EOF'
Unattended-Upgrade::Remove-Unused-Dependencies "true";
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "04:30";
EOF
  systemctl enable --now unattended-upgrades
}

install_docker() {
  log "Docker Engine i Docker Compose"
  if command -v docker >/dev/null && docker compose version >/dev/null 2>&1; then
    printf 'Docker już zainstalowany: %s\n' "$(docker --version)"
  else
    # shellcheck source=/dev/null
  . /etc/os-release
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
    chmod a+r /etc/apt/keyrings/docker.asc
    printf 'deb [arch=%s signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu %s stable\n' \
      "$(dpkg --print-architecture)" "$VERSION_CODENAME" >/etc/apt/sources.list.d/docker.list

    if apt-get update && apt-get install -y docker-ce docker-ce-cli containerd.io \
      docker-buildx-plugin docker-compose-plugin; then
      printf 'Zainstalowano Docker z repozytorium Docker\n'
    else
      printf 'Repozytorium Docker nie obsługuje %s – instaluję pakiety Ubuntu\n' "$VERSION_CODENAME"
      rm -f /etc/apt/sources.list.d/docker.list
      apt-get update
      apt-get install -y docker.io docker-compose-v2
    fi
  fi

  mkdir -p /etc/docker
  cat >/etc/docker/daemon.json <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" },
  "live-restore": true
}
EOF
  systemctl enable docker
  systemctl restart docker
  usermod -aG docker "$DEPLOY_USER"
}

configure_swap() {
  log "Swap $SWAP_SIZE"
  if [[ -n "$(swapon --show=NAME --noheadings)" ]]; then
    printf 'Swap już aktywny:\n'
    swapon --show
  else
    fallocate -l "$SWAP_SIZE" /swapfile
    chmod 600 /swapfile
    mkswap /swapfile
    swapon /swapfile
    grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >>/etc/fstab
  fi
  printf 'vm.swappiness=10\n' >/etc/sysctl.d/99-rpjw-swap.conf
  sysctl --system >/dev/null
}

prepare_directories() {
  log "Katalogi $APP_DIR i $BACKUP_DIR"
  install -d -m 750 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$APP_DIR"
  install -d -m 700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$BACKUP_DIR"
  cat >/etc/logrotate.d/rpjw-backup <<EOF
$BACKUP_DIR/backup.log {
  weekly
  rotate 8
  compress
  missingok
  notifempty
  su $DEPLOY_USER $DEPLOY_USER
}
EOF
}

main() {
  require_root
  update_system
  set_timezone
  create_deploy_user
  install_docker
  configure_firewall
  configure_fail2ban
  configure_unattended_upgrades
  configure_swap
  prepare_directories
  harden_ssh

  log "Gotowe"
  cat <<EOF
Nie zamykaj bieżącej sesji root. W NOWYM oknie sprawdź logowanie:
  ssh $DEPLOY_USER@<adres-serwera>
  sudo -v
  docker ps
Dopiero gdy wszystko działa, zamknij sesję root.
EOF
}

main "$@"
