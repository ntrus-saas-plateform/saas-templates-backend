#!/usr/bin/env bash
# Starts the lab containers and reseeds the dev Vault when it is empty (dev mode = in memory).
set -e
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
docker start saas-templates-backend-{vault-1,keycloak-local,rabbitmq-1,redis-1} >/dev/null
for _ in $(seq 1 60); do curl -sf http://127.0.0.1:8200/v1/sys/health >/dev/null && break; sleep 1; done
code=$(curl -s -o /dev/null -w '%{http_code}' -H 'X-Vault-Token: root' http://127.0.0.1:8200/v1/secret/data/okapi-bb/product-control)
if [ "$code" = 404 ]; then
  npx tsx scripts/p7-lab/seed-vault-pci.mts
  npx tsx scripts/p7-lab/seed-vault-provider.mts
else
  echo "vault already seeded ($code)"
fi
# Keycloak persists, Vault does not: service-account secrets are put back on every start.
node scripts/p7-lab/seed-vault-keycloak.mjs
