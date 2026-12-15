#!/usr/bin/env bash
# P7 lab runtime configuration (source it). Secrets stay in Vault; only references
# and PUBLIC trust material are exported here.
export VAULT_ADDR="${VAULT_ADDR:-http://127.0.0.1:8200}"
export VAULT_TOKEN="${VAULT_TOKEN:-root}"            # dev-mode Vault only — use AppRole in production
export EDGE_P7_SECRET_PROVIDER=vault
export EDGE_P7_PROVISIONING_ADAPTER=durable          # P5-signed authorization → P7.1 → orchestrator
export EDGE_P5_AUTHORIZATION_STATUS_MODE=in_process  # P5 co-located in this control plane
export EDGE_P5_AUTHORIZATION_SIGNING_KEY_ID=p5-ed25519-2026-12
export EDGE_P7_AUTHORIZATION_ALLOWED_ISSUERS=okapi.edge.p5
export EDGE_PCI_ALLOW_INSECURE_HTTP=true             # lab: BB on http://127.0.0.1:3100
export EDGE_P7_AUTHORIZATION_PUBLIC_KEYS_JSON="$(node "$(dirname "${BASH_SOURCE[0]}")/00-p5-signing-key.mjs" "$EDGE_P5_AUTHORIZATION_SIGNING_KEY_ID")"
# One subdomain per tenant. *.localhost resolves to this machine in browsers: no DNS needed in the lab.
export EDGE_TENANT_BASE_DOMAIN="${EDGE_TENANT_BASE_DOMAIN:-okapi.localhost}"
# Customer mails go to the local mailbox (mail-sink.mjs): nothing leaves this machine.
export MAIL_PROVIDER=smtp SMTP_HOST=127.0.0.1 SMTP_PORT=2525
export PUBLIC_SITE_URL=http://localhost:3002
