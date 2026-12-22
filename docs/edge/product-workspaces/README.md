# Espaces produit et site public — architecture, contrats, écarts

État au 14 décembre 2026. Un **espace produit** réunit tout ce qui fait vivre un produit Okapi sur le site public : identité, pages, médias, formulaires, demandes clients, publication.

## 1. Cartographie

| Dépôt | Rôle | Ce qui concerne les espaces produit |
|---|---|---|
| `saas-templates-backend` (3000) | Autorité : catalogue, contenus publiés, demandes | `src/modules/edge/**/product-workspace/` |
| `saas-template-frontend` (3001) | Edge Console | `components/edge/product-workspace/`, page `/edge/workspace/product` |
| `adge-site` (3002) | Site public, aucun accès direct à la base | `lib/experience/`, `components/experience/`, routes `products/[slug]`, `request/[token]`, `preview/[token]` |
| `edge-business-backend` (3100) | Données métier des clients | Aucun changement |

Responsabilités inchangées : P5 autorise, P6 établit les faits financiers, P7 provisionne, P10 porte formulaires, prospects et demandes. L'espace produit lit ces domaines, il ne les remplace pas.

## 2. Inventaire

| Élément | Où |
|---|---|
| Tables | migrations control-plane 184 (espaces, documents, versions, médias, aperçus), 185 (formulaires et liens de suivi), 186 (sources de prospects publics) |
| Règles métier | `domain/product-workspace/` : contenu, bibliothèque de sections, publication, formulaires, estimation, suivi, e-mails |
| Services | `ProductWorkspaceService`, `ProductFormService`, `CustomerRequestService` |
| Contrôles de bout en bout | `scripts/product-workspaces/check-publication.mjs`, puis `check-requests.mjs` |
| Contenus de départ | `okapi-pharmacy.mjs` (10 pages) et `okapi-restaurant.mjs` (11 pages), tirés des dossiers produit ; `other-products.mjs` (les autres produits, 1 page d'accueil chacun). `--check` contrôle le contenu, `--export <fichier>` produit la copie affichée par le site (`adge-site/content/experiences/`) tant que la verticale n'est pas publiée |

## 3. Architecture cible

**Produit = vertical.** Créer une vertical suffit : son espace apparaît dans la console, et ses pages sur le site dès la publication. Aucun développement du site n'est nécessaire.

**Cycle d'un contenu** : brouillon → en relecture → approuvé → publié → retiré. Une version publiée est immuable ; le site ne lit que des versions publiées. Un produit est en ligne quand son identité, ses réglages et son accueil sont publiés, et que l'espace et la vertical sont actifs.

**Héritage, avec sa provenance affichée**

| Niveau | Porte sur |
|---|---|
| Plateforme | palette, typographie, angles, motif par défaut |
| Produit | identité, langues, pays, modes de vente |
| Pays | modes de vente, si une règle propre est définie |
| Langue | chaque texte ; à défaut, la langue par défaut du produit |

**Mode de vente annoncé**

| Mode | Conditions |
|---|---|
| `SUBSCRIBE` | produit disponible, formule publiée, prix officiel, formulaire en ligne, vente directe activée |
| `APPLY` | produit disponible, formulaire en ligne, souscription avec validation activée |
| `QUOTE` | produit disponible, devis ou entreprise activé |
| `CONTACT` | tous les autres cas, et tout pays non déclaré |

Avant de connaître le pays, le site annonce le mode le plus ouvert des pays servis. Le serveur refuse ensuite la demande si le pays choisi ne l'autorise pas (`MARKET_CLOSED`).

**Aperçu client.** Le lien d'aperçu peut porter une situation : `/{langue}/preview/{jeton}~{pays}~{mode}~{formule}`. Elle ne change que l'affichage.

**Demande client.** Formulaire → demande P10 → lien de suivi personnel → décision de l'équipe → souscription → provisioning → accès. « Prêt » n'est affiché que si le run P7 est `SUCCEEDED` **et** qu'un domaine du client est actif.

**E-mails au client** : demande reçue (avec le lien), précision demandée, proposition en préparation, acceptée, close. Le motif d'un refus reste interne. Le champ `emailed` vaut vrai seulement si le serveur de messagerie a accepté le message.

## 4. Contrats d'API

Préfixe console `/api/v1/edge/product-workspaces`, droits `platform:product_workspace:*` vérifiés côté serveur par produit et par domaine. Les décisions sur une demande exigent `platform:acquisition:review`.

| Route | Usage |
|---|---|
| `GET /` · `GET /:verticalId` · `PATCH /:verticalId` | liste, vue complète, adresse et visibilité |
| `POST·DELETE /:verticalId/pages` · `PUT …/pages/:key/seo` | pages |
| `PUT …/documents/…/draft`, puis `submit`, `review`, `publish`, `withdraw` | cycle d'un contenu ; la révision envoyée doit être la dernière |
| `GET …/versions` · `POST …/versions/:version/restore` | historique |
| `POST …/media`, `…/media/upload`, `PATCH·DELETE …/media/:id` | médias et droits |
| `GET·POST …/forms`, `PUT …/forms/:id`, `…/publish`, `…/withdraw` | formulaires |
| `GET …/requests`, `GET …/requests/:id`, `POST …/decision`, `POST …/link` | demandes |
| `POST …/previews` | lien d'aperçu temporaire |

Préfixe public `/api/v1/edge/site/public/product-experiences` : `GET /`, `GET /:slug`, `GET /:slug/form`, `POST /:slug/estimate`, `POST /:slug/requests`, `POST /requests/track`, `POST /requests/complete`, `POST /preview`.

## 5. Configuration

| Variable | Service | Effet si absente |
|---|---|---|
| `PUBLIC_SITE_URL` | backend | l'e-mail de confirmation part sans lien de suivi |
| `MAIL_PROVIDER`, `MAIL_FROM`, `SMTP_*` ou `RESEND_API_KEY` | backend | aucun e-mail ne part, et les écrans ne prétendent pas le contraire |
| `SITE_ASSET_PUBLIC_BASE_URL` | backend | les médias téléversés utilisent le stockage local |
| `EDGE_SITE_API_URL` | site | le site n'a pas de catalogue |

## 6. Registre des écarts

### Corrigés pendant ce chantier

| Écart | Correction |
|---|---|
| Les demandes publiques échouaient toujours (4 défauts P10) | corrigé, vérifié sur base réelle |
| Pays déduit de la langue, devise XOF par défaut, formule « recommandée » calculée dans le navigateur | supprimés ; le site envoie la configuration à l'équipe |
| `hasPricing` vrai pour trois produits sans aucun prix | vrai uniquement si le catalogue le dit |
| Pages Pharma, Edu et Logistics en 404 (produit, tarif, configurateur) | une seule correspondance produit → vertical, dans `content/catalog-roles.ts` |
| Lien de suivi affiché une seule fois et jamais envoyé | envoyé par e-mail |
| Liste de pays différente entre serveur et navigateur | construite par le serveur |
| Console : écran « Experience » en erreur, édition d'offre en erreur dans « Commercial » | état et appel d'API rétablis |

### Ouverts, avec le contrat proposé

| Écart | Pourquoi | Contrat proposé |
|---|---|---|
| Aucun prix, formule ni pays déclaré pour les produits | décision commerciale, jamais inventée | publier dans Commercial ; le site passe seul de « Nous contacter » à « Déposer une demande » ou « Souscrire » |
| Paiement en ligne depuis le site | aucun prestataire branché | P6 : `POST /checkout-sessions {quoteId, returnUrl}` → `{url, expiresAt}`, puis webhook signé `payment.confirmed` ; le site ne confirme jamais un paiement lui-même |
| Espace client avec connexion | le suivi passe par un lien personnel, sans compte | realm des clients existant ; `GET /me/subscriptions`, `/me/invoices`, `/me/access`, filtrés par le jeton |
| Pièces jointes d'un visiteur | aucun antivirus actif derrière `malware-scan.adapter` | `scan(objectKey)` → `CLEAN`, `INFECTED` ou `ERROR` ; fichier illisible tant qu'il n'est pas `CLEAN` |
| E-mails P10 hors espace produit | l'événement `edge.p10.communication.dispatch` n'a pas de consommateur | consommateur d'outbox : gabarit par `templateCode`, envoi par `EMAIL_SENDER_PORT`, statut `SENT` ou `FAILED` |
| Mesure d'audience par produit | aucune source ; aucun chiffre n'est donc affiché | `POST /public/product-events {slug, type, locale}`, sans donnée personnelle, après consentement |
| Captures réelles des applications | non fournies | téléverser avec l'origine `REAL_CAPTURE` ; un prototype reste signalé au visiteur |
| 44 tests de la console en échec | écrits avant la refonte des menus | les réécrire sur la navigation latérale et les nouvelles listes |

### En attente d'une décision humaine

Les huit produits sont **en relecture**. Pour chacun : certifier les droits des visuels, ajouter le logo, déclarer les pays, puis approuver et publier. Une auto-approbation est possible mais reste inscrite au journal.
