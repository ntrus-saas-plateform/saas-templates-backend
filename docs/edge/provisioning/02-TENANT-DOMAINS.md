# P7 — Domaines des tenants

## Règles

- **Un sous-domaine par tenant**, commun à toutes ses organisations : `<nom>.<EDGE_TENANT_BASE_DOMAIN>`.
  Edge en est la source de vérité (`edge_p7_tenant_domains`). Il n'est jamais supprimé ni réattribué.
- Nom : `subdomain` des métadonnées de l'abonnement s'il existe (utilisé tel quel, ou refusé), sinon
  le nom commercial, puis légal, puis celui de l'organisation principale.
- Réservé à l'étape INFRASTRUCTURE, envoyé au Business Backend, autorisé sur les clients OIDC, puis
  `ACTIVE` à l'étape REGISTRY **une fois confirmé par le Business Backend**.
- **Domaine personnalisé** : `PENDING` jusqu'à ce que Cloudflare déclare actifs le nom **et** le
  certificat, que les clients OIDC l'acceptent et que le Business Backend le confirme.
- Sans preuve après 7 jours : `FAILED`, le nom est libéré. Nom perdu ensuite : retour à `PENDING` et
  le sous-domaine redevient l'adresse principale.
- Limite : `max_custom_domains` du plan, sinon `EDGE_TENANT_CUSTOM_DOMAINS_DEFAULT`.

## API et écrans

- Console : `/api/v1/edge/provisioning/tenant-domains` — `GET /`, `GET|POST /tenants/:tenantId`,
  `POST /tenants/:tenantId/subdomain` (tenants antérieurs), `POST /:id/check|primary|remove`.
  Permissions `platform:tenant_domains:read` et `:operate`.
  Écrans : `/edge/provisioning/tenant-domains` et le détail d'un provisioning.
- Tenant (Business Backend) : `GET|POST /tenant/domains`, `DELETE /tenant/domains/:hostname`. La
  demande est enregistrée ; le worker Edge la traite chaque minute et renvoie l'état et les
  enregistrements DNS à publier.

## Mise en service de Cloudflare for SaaS

Sans ces réglages, l'ajout est refusé (`CUSTOM_DOMAINS_UNAVAILABLE`), rien n'est simulé.

1. Zone Cloudflare de la plateforme avec Cloudflare for SaaS activé et une *fallback origin* active.
2. DNS : `*.<EDGE_TENANT_BASE_DOMAIN>` et la cible CNAME des clients pointent vers la plateforme.
3. Jeton limité à cette zone, permission « SSL and Certificates : Write ». Le placer dans
   `CLOUDFLARE_API_TOKEN` pour la seule commande `npx tsx scripts/store-cloudflare-token.mts` :
   il est enregistré dans Vault et la commande affiche sa référence.
4. Renseigner `EDGE_CLOUDFLARE_ZONE_ID`, `EDGE_CLOUDFLARE_CNAME_TARGET`, `EDGE_CLOUDFLARE_TOKEN_REF`.
5. Le client crée les enregistrements affichés. Un domaine racine (`client.com`) n'est pas pris en
   charge par défaut : utiliser un sous-domaine (`erp.client.com`).

## Connexion par navigateur

Le manifeste de l'application doit déclarer `oidcClient.redirectPaths` (ex. `/api/auth/callback`).
Edge en déduit les URL de retour pour chaque domaine du tenant. Sans ce champ, seule l'origine web est
autorisée et la connexion par redirection échoue.

## Non vérifié

Aucun appel n'a été fait à Cloudflare : l'adaptateur est testé avec des réponses simulées. À valider
sur une vraie zone, en particulier la suppression d'un nom.
