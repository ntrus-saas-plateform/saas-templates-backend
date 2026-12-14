# Provisioning & Tenant Lifecycle — Audit de l'existant et tranche 1

Date : 2026-12-11 · Branche : `feature/console` (rien n'est commité)

## 1. Ce qui existe déjà (audit)

P7.1 à P7.15 sont implémentés dans `src/modules/edge` (domain / application / infrastructure / presentation) :
autorisations P5 durables, registre, placement et capacité, moteur de workflow durable (lease, fencing,
outbox, dead letters, tâches humaines), Product Control, infrastructure et bases, topologie Keycloak,
configuration et entitlements, readiness et activation, cycle de vie, onboarding, réconciliation,
agent de connectivité, certification. La console dispose d'un écran par domaine sous `/edge/provisioning/*`.

Verdict de l'audit indépendant (`docs/edge/p7/p7-independent-audit/29-*.md`) : **P7 READY FOR FINAL RE-AUDIT**,
pas production-ready. Les preuves E3/E4/E5 (migrations sur base vierge, Keycloak réel, E2E) n'ont jamais été produites.

## 2. Défauts trouvés et corrigés dans cette tranche

| # | Défaut | Correction |
|---|--------|------------|
| 1 | **Chaîne cassée Edge → Business Backend.** Le workflow appelle `POST /control/handshake`, `/control/discover-contract`, `/control/discover-capabilities`, `/control/verify-*` (client `HttpProductControlClient`). Le Business Backend n'exposait que `/control/v1/*` : chaque provisioning réel aurait échoué à l'étape Product Control. | Contrat implémenté côté BB : `ProductControlHandshakeController` + domaine pur `product-control-handshake.ts`. Vérifie l'authentification M2M, l'empreinte `X-Payload-Digest`, la fraîcheur `X-Issued-At`, la signature HS256 (obligatoire dès qu'un secret est configuré, et requise en production), la version de contrat, et ne déclare un produit **que** s'il est lié explicitement (`productId` dans `EDGE_PRODUCT_PROFILE_BINDINGS_JSON`). Le document de découverte respecte exactement `REQUIRED_DISCOVERY_FIELDS`. |
| 2 | Le BB ne pouvait pas savoir pour quel produit Edge l'interrogeait. | La console envoie `productId` dans la charge utile des 4 appels Product Control. |
| 3 | **AUD-P2-05** : l'étape `readiness.aggregate` renvoyait SUCCEEDED même si l'évaluation était NOT_READY. Le workflow de readiness apparaissait donc réussi. | L'agrégat échoue (non rejouable, `READINESS_NOT_READY`) ; les contrôles individuels s'exécutent toujours pour produire le rapport complet. |
| 4 | Pas de tableau de bord global (spec §3). | `GET /edge/provisioning/overview` (lecture seule, une seule transaction REPEATABLE READ) + écran console `/edge/provisioning`. Les indicateurs sont dérivés des **états** de chaque domaine ; une source non déployée est « Indisponible », la période de grâce (P5/P6) est « Hors P7 ». Aucun zéro inventé. |

## 3. Preuves

- Test croisé entre dépôts : le vrai client Edge signe → la vraie logique BB vérifie → le vrai validateur Edge accepte.
  Cas signé ✔, non signé en lab ✔, signature exigée 401 ✔, mauvais secret 401 ✔, produit non lié 409 ✔.
- BB : `tsc` 0 ; unitaires 3621/3621 ; architecture 875/875 ; nouveau contrat 12/12.
- Console backend : `tsc` 0 ; edge 1607 passés ; architecture 94/94 ; nouveaux tests readiness 3/3, overview 5/5.

## 4. Échecs constatés, préexistants et hors périmètre

- `public-ecosystem.use-cases.spec.ts` (2) : modification non commitée déjà présente dans `public-ecosystem.use-cases.ts`.
- `test/security/cross-organization.spec.ts` (1) : dépend d'un Keycloak réel (403).
- Frontend `tsc` : 46 erreurs dans `commercial/page.tsx` et `edge-experience-module.tsx` ; `nav-registry.test.ts` : 4 échecs.

## 5. Ce qui bloque encore la mise en production

1. **Secret Manager réel absent.** `EncryptedSecretsProvider` stocke en mémoire, avec une clé par défaut. `EnvCredentialProvider` lit les secrets Product Control en clair depuis l'environnement (AUD-P2-03). Il faut choisir un fournisseur (Vault, AWS, Azure, GCP).
2. **Preuves E3/E4/E5** : il faut Docker (PostgreSQL, Keycloak, RabbitMQ) pour exécuter `test:edge:db:*`, les suites d'intégration et le scénario A de bout en bout.
3. AUD-P2-02 (fournisseur local-managed en mémoire), AUD-P2-04 (ordre des migrations 108/109).
4. Signature asymétrique S2S décidée pour P7 : le handshake utilise HS256, comme le client Edge actuel.
5. Écrans encore absents par rapport à la spec §23 : files dédiées Incidents & Interventions, Approvals, Decommissioning et Migration (les données existent dans les workflows et le cycle de vie).

## 6. Configuration requise (Business Backend)

```
EDGE_PRODUCT_PROFILE_BINDINGS_JSON=[{"productId":"<uuid produit Edge>","productCode":"syntix-pharma","profileCode":"PHARMACY","platformId":"okapi-platform"}]
EDGE_PRODUCT_CONTROL_HMAC_SECRET=<≥ 32 caractères, identique au hmacSecret du credential_ref côté Edge>
```
