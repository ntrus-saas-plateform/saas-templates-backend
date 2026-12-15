# P7 — Provisioning de bout en bout des tenants

## Principe

Une demande P7.1 `ACCEPTED` démarre un *run* : une saga durable en PostgreSQL qui enchaîne les
domaines P7 existants. L'orchestrateur ne touche ni base métier, ni Keycloak, ni infrastructure :
il appelle les cas d'usage et suit les workflows P7.4.

| Étape | Ce qui est exigé pour passer |
|---|---|
| AUTHORIZATION | Autorisation P5 signée, revalidée (non révoquée, non expirée) |
| PLACEMENT | Décision `PLACED`, réservation de capacité confirmée |
| INFRASTRUCTURE | `SHARED_SAAS` : endpoint Product Control `ACTIVE` et health check en direct réussi |
| IDENTITY | Workflow Keycloak `SUCCEEDED` (`SHARED_REALM_ORGANIZATIONS`) |
| BUSINESS_BACKEND | Workflow `product_control.provision` `SUCCEEDED` |
| CONFIGURATION | Configuration et droits P5 envoyés au Business Backend, puis relus à l'identique |
| EXPERIENCE | Applications publiées, reliées au client OIDC réellement créé dans Keycloak |
| READINESS | Évaluation `READY` ; en `SHARED_SAAS`, la preuve d'infrastructure est l'emplacement réservé et le dernier health check `HEALTHY` |
| ACTIVATION | Enregistrement d'activation `ACTIVE` |
| REGISTRY | Enregistrement de cycle de vie créé |

`DEDICATED_DATA` et `DEDICATED_RUNTIME` échouent avec `DEDICATED_DATA_PLANE_UNAVAILABLE` : le contrat
du Business Backend ne sait pas encore lier un plan de données dédié.

L'activation est technique : P7 renseigne `provisioningConfirmed` et notifie P5. Il ne passe jamais
l'abonnement à `ACTIVE`.

Plusieurs tenants partagent le realm `SHARED_REALM_ORGANIZATIONS` d'un même serveur, chacun dans son
organisation. Un realm dédié, ou d'un autre serveur, n'est jamais réutilisé.

## Organisations et utilisateurs

- La **console d'administration a son realm dédié** (`edge-admin`). Aucun tenant ne peut y être créé
  (`REALM_RESERVED`), et la console refuse de démarrer si son realm est aussi celui des tenants.
- **Un seul realm Keycloak**, partagé par tous les tenants (`okapi-shared` dans le lab). Le Business Backend doit utiliser le même :
  un realm différent est refusé (`IDENTITY_REALM_MISMATCH`).
- Un tenant a **1 à N organisations**, dans la limite de `quotas.max_organizations` du plan. Elles sont
  déclarées dans `metadata.organizations` de l'abonnement (ou dans les termes du contrat) ; sans
  déclaration, une organisation principale est créée. Un quota dépassé ou absent bloque le run.
- Chaque organisation Keycloak porte l'attribut `tenant_id` et l'alias `t-<tenant>[-<nom>]`. Le Business
  Backend adopte ces organisations, il ne les recrée pas.
- Un utilisateur appartient à **un seul tenant** (attribut `tenant_id` réservé aux administrateurs, index
  unique en base) et à une ou plusieurs de ses organisations, avec des rôles propres à chacune.
- Le premier administrateur devient `tenant-owner` de toutes les organisations initiales. L'e-mail de
  définition du mot de passe dépend du SMTP du realm ; son absence est signalée (`email_unavailable`).

## Activation de l'abonnement

Un worker P5 réexamine toutes les 15 s les abonnements en attente dont le run a réussi. Il active
seulement si toutes les conditions P5 sont remplies : validation commerciale (contrat exécuté),
provisioning confirmé, droits calculés, facturation si elle est requise. Sinon l'abonnement reste en
attente et le motif est inscrit dans son historique (`ACTIVATION_DEFERRED`). Un paiement seul n'active rien.

## Échecs et reprise

- Relance automatique : 3 tentatives au plus par étape, pour les erreurs passagères uniquement.
- Au-delà, ou pour une erreur définitive, le run passe `FAILED` avec l'étape, le code et le motif.
- Relance opérateur (motif obligatoire, auditée) : reprend à l'étape en échec. Les références de la
  tentative ratée sont effacées et les clés d'idempotence changent, sinon l'ancien échec serait rejoué.
- Annulation : arrête la suite. Les étapes terminées **ne sont pas défaites**.
- Arrêt brutal : le bail du worker expire (2 min) et le run reprend à partir du contexte enregistré.

## API et écran

`/api/v1/edge/provisioning/tenant-runs` : `GET /`, `GET /:id`, `POST /`, `POST /:id/retry`, `POST /:id/cancel`.
Permissions : `platform:tenant_provisioning:read` et `:operate`. Écran : `/edge/provisioning/tenant-runs`.

## Configuration

| Variable | Rôle |
|---|---|
| `EDGE_P7_PROVISIONING_ADAPTER=durable` | Demande signée par P5 puis acceptée par P7.1 |
| `EDGE_P5_AUTHORIZATION_STATUS_MODE` | `http` (défaut) ou `in_process` |
| `EDGE_P5_AUTHORIZATION_SIGNING_KEY_ID` | Clé Ed25519 lue dans Vault |
| `EDGE_P7_AUTHORIZATION_PUBLIC_KEYS_JSON` | Clés publiques de confiance |
| `EDGE_P7_SECRET_PROVIDER=vault` | Secrets P7 et identifiants Product Control dans Vault |
| `EDGE_P7_TENANT_PROVISIONING_WORKER_ENABLED` | `true` par défaut |

## Durée

Objectif : 90 s. Mesuré dans le lab avec 2 organisations le 14/12/2026 : 83 s puis 81 s. L'essentiel
vient des allers-retours vers la base du plan de contrôle (200 à 240 ms chacun depuis le lab) : la
placer dans la même région que le backend.

Le Business Backend garde `TENANT_DB_SPARES` bases prêtes, copiées d'un modèle. Un changement de
migrations crée un nouveau modèle ; les anciens `tenant_template_*` et `tenant_spare_*` non attribués
sont à supprimer à la main.

## Lab local

Le Vault du lab est en mode dev, donc **en mémoire** : tout arrêt efface ses secrets. `up.sh` les
régénère. Une nouvelle clé P5 est alors créée sous le même identifiant ; une signature antérieure ne
peut plus être revérifiée.

1. `scripts/p7-lab/up.sh` — conteneurs, secrets et comptes de service Keycloak ;
   `node scripts/p7-lab/mail-sink.mjs` — boîte aux lettres locale (`scripts/.tmp/mail`, rien n'est envoyé)
2. `scripts/p7-lab/start-bb.sh` et `scripts/p7-lab/start-console.sh`
3. `01-reference.mjs`, `03-capacity.mjs`, `04-registry-declarations.mjs`, `06-keycloak-server.mjs`,
   `07-configuration-experience.mjs` — une fois
4. `02-commercial.mjs --new` — compte, abonnement et demande ; le run démarre seul. Plusieurs
   organisations : `P7_LAB_PLAN=OKAPI_RETAIL_PROFESSIONAL P7_LAB_ORGS="Siège,Magasin Gombe"`

Les scripts `.mjs` demandent d'abord `source scripts/p7-lab/lab-env.sh`.

Valeurs déclarées, non mesurées : 50 emplacements de tenant (`DECLARED`). La certification du profil
`SHARED_SAAS` par le script `04` est une déclaration d'opérateur de lab
(`certificationBasis = LAB_OPERATOR_DECLARATION`), **pas une certification de production**.

## Limites connues

- P7 n'a pas de workflow de certification des profils. `UpdateDeploymentProfileUseCase` exige une base,
  un auteur, une date et des preuves, mais ne vérifie pas leur contenu.
- Les événements du plan de contrôle (`edge-control-plane`) ne parviennent à aucun handler : le
  consommateur RabbitMQ est désactivé par défaut et refuse ce tenant. Les handlers ventes, facturation
  et marketing sont donc inactifs ; l'activation P5 n'en dépend pas.
- Keycloak 26.0 exige `manage-realm` pour l'API des organisations : le compte de service du Business
  Backend a donc des droits larges sur le realm partagé.
- L'étape IDENTITY exige un serveur Keycloak `ACTIVE` enregistré avec un compte de service.
- Domaines : voir [02-TENANT-DOMAINS.md](02-TENANT-DOMAINS.md). Le client OIDC n'a d'URL de retour que si
  le manifeste de l'application déclare `oidcClient.redirectPaths`.
- Le contrat du Business Backend ne permet pas de supprimer une clé de configuration : un retour
  arrière qui l'exigerait est refusé.
