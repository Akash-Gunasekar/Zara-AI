#!/usr/bin/env bash
# One-command Zara setup for an Oracle Cloud Always Free Ampere (ARM) VM running Ubuntu 22.04/24.04.
# Reaches the phone over Tailscale (free, HTTPS, nothing exposed to the internet).
#
# Before running:
#   1. In the Tailscale admin console (login.tailscale.com/admin/dns) turn on MagicDNS and
#      "HTTPS Certificates".
#   2. Create an auth key at login.tailscale.com/admin/settings/keys (reusable not required).
#   3. Install the Tailscale app on your phone and sign in to the same account.
#
# Run on the VM:   bash setup.sh
set -Eeuo pipefail

read -r -p "Tailscale auth key (tskey-auth-...): " TS_KEY
read -r -p "Composio API key (optional, press Enter to skip): " COMPOSIO_KEY

echo "==> Installing Docker"
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sudo sh
fi
sudo usermod -aG docker "$USER" || true

echo "==> Installing Tailscale"
if ! command -v tailscale >/dev/null; then
  curl -fsSL https://tailscale.com/install.sh | sudo sh
fi
sudo tailscale up --authkey "$TS_KEY" --hostname zara
TS_NAME=$(tailscale status --json | python3 -c 'import sys,json;print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')
echo "Tailscale name: $TS_NAME"

echo "==> Preparing Zara"
mkdir -p "$HOME/zara" && cd "$HOME/zara"
curl -fsSLO https://raw.githubusercontent.com/Akash-Gunasekar/Zara-AI/main/infra/compose/install-images.sh
sudo bash install-images.sh --prepare-only

set_env() { # set_env KEY VALUE
  if sudo grep -qE "^$1=" .env; then sudo sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" | sudo tee -a .env >/dev/null; fi
}
set_env WEB_ORIGIN "https://$TS_NAME"
set_env BETTER_AUTH_URL "https://$TS_NAME"
set_env API_URL "https://$TS_NAME"
set_env ZARA_HOST "$TS_NAME"
[ -n "$COMPOSIO_KEY" ] && set_env COMPOSIO_API_KEY "$COMPOSIO_KEY"

echo "==> Starting Zara (first start pulls images and can take several minutes)"
sudo bash install-images.sh
sudo tailscale serve --bg 5173

cat <<MSG

Done. Zara is at https://$TS_NAME (reachable only from devices on your tailnet).
1. On your phone, turn Tailscale on.
2. In the Zara app choose "Use a custom server" and enter: https://$TS_NAME
3. Create your account (the first account becomes the owner).
4. Then lock registration: add SIGNUPS_ENABLED=false to ~/zara/.env and run: sudo docker compose up -d
MSG
