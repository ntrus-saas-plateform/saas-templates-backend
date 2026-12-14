#!/usr/bin/env bash
# OKAPI Retail Business Backend (port 3100). HMAC secret is read from Vault at start, never printed.
cd "${EDGE_BUSINESS_BACKEND_DIR:-/e/whatif/edge-business-backend}" || exit 1
H=$(curl -sf -H "X-Vault-Token: ${VAULT_TOKEN:-root}" "${VAULT_ADDR:-http://127.0.0.1:8200}/v1/secret/data/okapi-bb/product-control" \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.parse(s).data.data.hmacSecret))')
[ -n "$H" ] || { echo "HMAC secret missing in Vault" >&2; exit 1; }
export EDGE_PRODUCT_CONTROL_HMAC_SECRET="$H"
# One shared realm: the backend works where Edge provisions the organizations.
eval "$(curl -sf -H "X-Vault-Token: ${VAULT_TOKEN:-root}" "${VAULT_ADDR:-http://127.0.0.1:8200}/v1/secret/data/okapi-bb/keycloak-admin" \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const k=JSON.parse(s).data.data;const q=v=>JSON.stringify(String(v));
    console.log(`KC_REALM=${q(k.realm)} KC_ID=${q(k.clientId)} KC_SECRET=${q(k.clientSecret)}`)})')"
[ -n "$KC_SECRET" ] || { echo "Keycloak service account missing in Vault: run scripts/p7-lab/up.sh" >&2; exit 1; }
KC_URL="${P7_LAB_KEYCLOAK_URL:-http://127.0.0.1:8181}"
export KEYCLOAK_ISSUER="$KC_URL/realms/$KC_REALM" KEYCLOAK_JWKS_URI="$KC_URL/realms/$KC_REALM/protocol/openid-connect/certs"
export KEYCLOAK_ADMIN_ENABLED=true KEYCLOAK_ADMIN_URL="$KC_URL" KEYCLOAK_ADMIN_REALM="$KC_REALM"
export KEYCLOAK_ADMIN_CLIENT_ID="$KC_ID" KEYCLOAK_ADMIN_CLIENT_SECRET="$KC_SECRET"
unset KC_SECRET
export EDGE_PRODUCT_PROFILE_BINDINGS_JSON='[{"productId":"c59f3b63-9551-46db-a9d6-1bd1cbddce0d","productCode":"OKAPI_RETAIL","profileCode":"SUPERMARKET","platformId":"okapi-retail"}]'
exec node ${BB_TRACE:+--require "$BB_TRACE"} --import ./dist/instrumentation.js dist/main.js
