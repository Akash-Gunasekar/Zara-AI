#!/usr/bin/env bash
set -euo pipefail

# Space secrets (Settings -> Variables and secrets):
#   DATABASE_URL, OWNER_EMAIL, OWNER_PASSWORD, ZARA_MASTER_SECRET, and optionally COMPOSIO_API_KEY.
: "${DATABASE_URL:?Set the DATABASE_URL secret}"
: "${OWNER_EMAIL:?Set the OWNER_EMAIL secret}"
: "${OWNER_PASSWORD:?Set the OWNER_PASSWORD secret}"
: "${ZARA_MASTER_SECRET:?Set the ZARA_MASTER_SECRET secret (any long random string)}"
: "${SPACE_HOST:?Hugging Face did not set SPACE_HOST}"

# Derive the independent server secrets from one master secret, so only one needs saving.
derive() { printf '%s' "$ZARA_MASTER_SECRET:$1" | sha256sum | cut -d' ' -f1; }
export BETTER_AUTH_SECRET="${BETTER_AUTH_SECRET:-$(derive auth)}"
export ENCRYPTION_KEY="${ENCRYPTION_KEY:-$(derive encryption)}"
export SCREEN_PROXY_SECRET="${SCREEN_PROXY_SECRET:-$(derive screen)}"

export DATA_DIR="${DATA_DIR:-/data}"
export RENDER_EXTERNAL_URL="https://${SPACE_HOST}"
export RENDER_EXTERNAL_HOSTNAME="${SPACE_HOST}"
export SANDBOX_MAX_COMPUTERS_PER_USER="${SANDBOX_MAX_COMPUTERS_PER_USER:-3}"

exec bash /app/infra/render/start.sh
