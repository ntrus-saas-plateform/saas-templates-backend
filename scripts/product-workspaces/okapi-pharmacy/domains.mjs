/** The fifteen functional domains (dossier §5) and the map of the product (§20). */
import { group } from '../dsl.mjs';

const d = (eyebrow, title, text, lines) => {
  const [fr, en, sw] = text.split('|').map((x) => x.trim());
  const [a, b, c] = eyebrow.split('|').map((x) => x.trim());
  return group(title, lines, { eyebrow: { fr: a, en: b, sw: c }, text: { fr, en, sw } });
};
const CARE = 'Gestion pharmaceutique | Pharmaceutical management | Usimamizi wa dawa';
const TRADE = 'Commerce et distribution | Trade and distribution | Biashara na usambazaji';
const LOGISTICS = 'Logistique et entreposage | Logistics and warehousing | Ugavi na maghala';
const CONTROL = 'Finance et pilotage | Finance and management | Fedha na usimamizi';

export const DOMAIN_FAMILIES = [
  {
    id: 'gestion-pharmaceutique',
    title: 'Gestion pharmaceutique | Pharmaceutical management | Usimamizi wa dawa',
    lead: 'Un médicament n’est pas un simple article : composition, conservation, restrictions et parcours restent maîtrisés. | A medicine is not an ordinary item: composition, storage, restrictions and movements stay under control. | Dawa si bidhaa ya kawaida: muundo, uhifadhi, vizuizi na mienendo yake hubaki chini ya udhibiti.',
    groups: [
      d(CARE, 'Référentiel pharmaceutique | Pharmaceutical catalogue | Katalogi ya dawa',
        'Médicaments, dispositifs médicaux et autres produits dans une base commune. | Medicines, medical devices and other products in one shared base. | Dawa, vifaa tiba na bidhaa nyingine katika msingi mmoja.',
        `Dénomination commerciale et DCI lorsqu’elle existe; Principe actif, composition et classe thérapeutique; Dosage, forme, présentation et conditionnement; Laboratoire, fabricant, pays d’origine et références; Codes-barres et identifiants commerciaux; Conditions de conservation et statut de commercialisation; Informations réglementaires et restrictions de délivrance; Unités de stockage et de vente, conversions et prix par présentation; Génériques, princeps, parapharmacie, hygiène et dispositifs médicaux; Produits thermosensibles ou soumis à restrictions; Recherche par principe actif, dosage et forme; Équivalences, alternatives et historique des substitutions
        | Brand name and INN when it exists; Active ingredient, composition and therapeutic class; Strength, form, presentation and packaging; Laboratory, manufacturer, country of origin and references; Barcodes and trade identifiers; Storage conditions and marketing status; Regulatory information and dispensing restrictions; Storage and sales units, conversions and price per presentation; Generics, originators, parapharmacy, hygiene and medical devices; Temperature-sensitive or restricted products; Search by active ingredient, strength and form; Equivalents, alternatives and substitution history
        | Jina la biashara na jina la kimataifa (INN) likiwepo; Kiambato hai, muundo na kundi la tiba; Nguvu ya dawa, umbo na ufungashaji; Maabara, mtengenezaji, nchi ya asili na marejeo; Misimbo pau na vitambulisho vya biashara; Hali za uhifadhi na hadhi ya uuzaji; Taarifa za kisheria na vizuizi vya utoaji; Vipimo vya uhifadhi na mauzo, ubadilishaji na bei kwa ufungashaji; Dawa mbadala, dawa asilia, usafi na vifaa tiba; Bidhaa zinazohitaji ubaridi au zenye vizuizi; Utafutaji kwa kiambato, nguvu na umbo; Dawa zinazolingana na historia ya ubadilishaji`),
      d(CARE, 'Lots et traçabilité | Batches and traceability | Bechi na ufuatiliaji',
        'Chaque lot a ses informations, son statut et son historique. | Every batch has its own information, status and history. | Kila bechi ina taarifa, hadhi na historia yake.',
        `Numéro de lot, dates de fabrication et de péremption; Fabricant et fournisseur d’origine; Quantités initiale, disponible, réservée et bloquée; Emplacement et établissement détenteur; Documents associés et statut de contrôle; Réception, contrôle, validation et mise en stock; Transferts entre emplacements et établissements; Réservation et sortie pour vente ou distribution; Quarantaine, blocage, retrait ou rappel; Destruction ou sortie justifiée; Rotation FEFO : le lot qui périme le premier sort en priorité; Rotation FIFO lorsque l’ordre d’entrée est la règle pertinente
        | Batch number, manufacturing and expiry dates; Manufacturer and original supplier; Initial, available, reserved and blocked quantities; Location and holding establishment; Attached documents and control status; Receiving, checking, validation and put-away; Transfers between locations and establishments; Reservation and issue for sale or distribution; Quarantine, blocking, withdrawal or recall; Justified destruction or issue; FEFO rotation: the first batch to expire leaves first; FIFO rotation when order of entry is the relevant rule
        | Namba ya bechi, tarehe za kutengenezwa na kuisha; Mtengenezaji na msambazaji wa awali; Kiasi cha awali, kilichopo, kilichohifadhiwa na kilichozuiwa; Eneo na taasisi inayomiliki; Nyaraka na hadhi ya ukaguzi; Upokeaji, ukaguzi, uthibitisho na uwekaji stoo; Uhamisho kati ya maeneo na taasisi; Uhifadhi na utoaji kwa mauzo au usambazaji; Karantini, uzuiaji, uondoaji au urejeshwaji; Uharibifu au utoaji wenye sababu; Mzunguko wa FEFO: bechi inayoisha kwanza hutoka kwanza; Mzunguko wa FIFO pale mpangilio wa kuingia unapofaa`),
      d(CARE, 'Délivrance et vente en pharmacie | Dispensing and pharmacy sales | Utoaji wa dawa na mauzo ya famasia',
        'Le comptoir reste fluide, les contrôles restent présents. | The counter stays fluid, the checks stay in place. | Kaunta hubaki na kasi, ukaguzi hubaki mahali pake.',
        `Recherche rapide et disponibilités; Sélection des présentations et paniers; Prescriptions et historique de délivrance; Délivrance totale ou partielle selon les conditions applicables; Retours autorisés et annulations justifiées; Remises autorisées; Paiements multiples; Historique client; Impression des justificatifs; Traçabilité des opérateurs
        | Quick search and availability; Choice of presentations and baskets; Prescriptions and dispensing history; Full or partial dispensing under the applicable conditions; Authorised returns and justified cancellations; Authorised discounts; Multiple payments; Customer history; Printed receipts and documents; Operator traceability
        | Utafutaji wa haraka na upatikanaji; Uchaguzi wa ufungashaji na vikapu; Maagizo ya daktari na historia ya utoaji; Utoaji kamili au wa sehemu kulingana na masharti; Marejesho yaliyoidhinishwa na ughairi wenye sababu; Punguzo lililoidhinishwa; Malipo ya njia nyingi; Historia ya mteja; Uchapishaji wa risiti na nyaraka; Ufuatiliaji wa waendeshaji`),
      d(CARE, 'Assurances et tiers payants | Insurance and third-party payers | Bima na walipaji wengine',
        'De la vérification des droits au rapprochement du remboursement. | From entitlement checks to reimbursement matching. | Kutoka uhakiki wa haki hadi ulinganisho wa marejesho.',
        `Organismes assureurs, mutuelles et entreprises partenaires; Conventions, contrats, garanties et exclusions; Taux de couverture et plafonds; Bénéficiaires et vérification des droits; Part assurée et reste à charge; Dossiers justificatifs; Facturation aux tiers et demandes de remboursement; Suivi des créances; Rejets, corrections et rapprochements
        | Insurers, mutual funds and partner companies; Agreements, contracts, cover and exclusions; Coverage rates and ceilings; Beneficiaries and entitlement checks; Insured share and patient share; Supporting files; Third-party invoicing and reimbursement claims; Receivables follow-up; Rejections, corrections and matching
        | Kampuni za bima, mifuko ya pamoja na kampuni washirika; Makubaliano, mikataba, dhamana na vighairi; Viwango vya bima na vikomo; Wanufaika na uhakiki wa haki; Sehemu ya bima na sehemu ya mgonjwa; Mafaili ya uthibitisho; Ankara kwa walipaji na maombi ya marejesho; Ufuatiliaji wa madeni; Kukataliwa, marekebisho na ulinganisho`),
      d(CARE, 'Retours, rappels et qualité | Returns, recalls and quality | Marejesho, urejeshwaji na ubora',
        'Une non-conformité est suivie jusqu’à sa résolution documentée. | A non-conformity is followed until its documented resolution. | Kasoro hufuatiliwa hadi suluhisho lililoandikwa.',
        `Retours clients et fournisseurs; Marchandises endommagées ou non conformes; Produits expirés et produits bloqués; Réclamations et enquêtes internes; Retraits de lots et rappels de produits; Identification des clients et quantités concernés; Justificatifs et historique des actions; Rapports d’incident
        | Customer and supplier returns; Damaged or non-compliant goods; Expired and blocked products; Complaints and internal investigations; Batch withdrawals and product recalls; Identification of affected customers and quantities; Evidence and action history; Incident reports
        | Marejesho ya wateja na wasambazaji; Bidhaa zilizoharibika au zisizokidhi; Bidhaa zilizoisha muda na zilizozuiwa; Malalamiko na uchunguzi wa ndani; Uondoaji wa bechi na urejeshwaji wa bidhaa; Utambuzi wa wateja na kiasi kinachohusika; Ushahidi na historia ya hatua; Ripoti za matukio`),
    ],
  },
  {
    id: 'commerce-et-distribution',
    title: 'Commerce et distribution | Trade and distribution | Biashara na usambazaji',
    lead: 'De la demande d’un client professionnel au paiement, avec ses prix, ses conditions et son encours. | From a professional customer’s request to payment, with their prices, terms and outstanding balance. | Kutoka ombi la mteja wa kitaalamu hadi malipo, pamoja na bei, masharti na deni lake.',
    groups: [
      d(TRADE, 'Vente en gros et B2B | Wholesale and B2B sales | Mauzo ya jumla na B2B',
        'Pharmacies, établissements de santé et autres professionnels autorisés. | Pharmacies, health establishments and other authorised professionals. | Maduka ya dawa, taasisi za afya na wataalamu wengine walioidhinishwa.',
        `Comptes professionnels, catégories et justificatifs; Conditions de vente et de paiement; Territoires et commerciaux responsables; Historique des commandes et factures, encours; Prix de gros, par catégorie, par volume et contractuels; Grilles tarifaires, remises et promotions professionnelles; Quantités minimales et historique des tarifs; Devis, commandes, contrôle d’encours et réservation; Préparation, livraison ou retrait, facturation; Paiement, rapprochement et clôture; Modèles, commandes récurrentes et programmées; Suggestions de produits complémentaires pertinents
        | Professional accounts, categories and supporting documents; Sales and payment terms; Territories and account managers; Order and invoice history, outstanding balance; Wholesale, category, volume and contract prices; Price lists, discounts and professional promotions; Minimum quantities and price history; Quotes, orders, credit check and reservation; Preparation, delivery or pick-up, invoicing; Payment, matching and closing; Templates, recurring and scheduled orders; Relevant complementary product suggestions
        | Akaunti za kitaalamu, makundi na nyaraka; Masharti ya mauzo na malipo; Maeneo na wawakilishi wahusika; Historia ya oda na ankara, deni lililopo; Bei za jumla, za kundi, za wingi na za mkataba; Orodha za bei, punguzo na promosheni; Kiasi cha chini na historia ya bei; Makadirio, oda, ukaguzi wa deni na uhifadhi; Maandalizi, uwasilishaji au kuchukua, ankara; Malipo, ulinganisho na kufunga; Violezo, oda za kujirudia na zilizopangwa; Mapendekezo ya bidhaa zinazoendana`),
      d(TRADE, 'Réseau de distribution | Distribution network | Mtandao wa usambazaji',
        'Le réseau commercial et la couverture du territoire. | The sales network and territorial coverage. | Mtandao wa mauzo na ufikiaji wa maeneo.',
        `Régions, territoires et secteurs commerciaux; Portefeuilles clients et représentants; Objectifs, visites et comptes rendus; Prospection et opportunités; Ventes par région, commercial, client et produit; Analyse des volumes et des marges; Répartition des clients et organisation des dépôts; Planification des approvisionnements et transferts; Couverture commerciale et performances territoriales
        | Regions, territories and sales areas; Customer portfolios and representatives; Targets, visits and reports; Prospecting and opportunities; Sales by region, representative, customer and product; Volume and margin analysis; Customer allocation and depot organisation; Supply planning and transfers; Market coverage and territorial performance
        | Kanda, maeneo na sekta za mauzo; Orodha za wateja na wawakilishi; Malengo, ziara na ripoti; Utafutaji wa wateja na fursa; Mauzo kwa kanda, mwakilishi, mteja na bidhaa; Uchambuzi wa wingi na faida; Ugawaji wa wateja na mpangilio wa maghala; Upangaji wa ugavi na uhamisho; Ufikiaji wa soko na utendaji wa maeneo`),
      d(TRADE, 'Achats et approvisionnements | Purchasing and supply | Ununuzi na ugavi',
        'Commander juste, recevoir juste, payer juste. | Order right, receive right, pay right. | Agiza sahihi, pokea sahihi, lipa sahihi.',
        `Fiches, documents et conditions fournisseurs; Délais, historique des prix et évaluation; Demandes d’achat et propositions de réapprovisionnement; Demandes de prix et comparaison des offres; Commandes récurrentes, groupées, urgentes et internationales; Confirmations et reliquats; Réception totale ou partielle; Contrôle des quantités, références, lots et péremptions; Écarts, manquants, endommagés et non conformes; Rapprochement commande, réception et facture; Frais additionnels et avoirs fournisseurs; Échéances, paiements et soldes
        | Supplier files, documents and terms; Lead times, price history and rating; Purchase requests and replenishment proposals; Price requests and offer comparison; Recurring, grouped, urgent and international orders; Confirmations and back orders; Full or partial receiving; Checks of quantities, references, batches and expiry dates; Discrepancies, missing, damaged and non-compliant goods; Order, receipt and invoice matching; Additional costs and supplier credit notes; Due dates, payments and balances
        | Taarifa, nyaraka na masharti ya wasambazaji; Muda wa kuleta, historia ya bei na tathmini; Maombi ya ununuzi na mapendekezo ya kujaza; Maombi ya bei na ulinganisho wa ofa; Oda za kujirudia, za pamoja, za dharura na za kimataifa; Uthibitisho na mabaki ya oda; Upokeaji kamili au wa sehemu; Ukaguzi wa kiasi, marejeo, bechi na tarehe; Tofauti, zilizokosekana, zilizoharibika na zisizokidhi; Ulinganisho wa oda, upokeaji na ankara; Gharama za ziada na hati za mkopo; Tarehe za malipo, malipo na salio`),
      d(TRADE, 'Importation pharmaceutique | Pharmaceutical import | Uagizaji wa dawa kutoka nje',
        'Le coût d’acquisition réel, frais répartis sur les marchandises. | The true acquisition cost, with charges spread over the goods. | Gharama halisi ya ununuzi, gharama zikigawanywa kwa bidhaa.',
        `Fournisseurs étrangers et commandes internationales; Devises et conversions; Conditions commerciales internationales; Suivi des expéditions et des délais; Documents de transport, commerciaux et d’importation; Frais de transport, d’assurance, de douane et de transit; Coûts additionnels et répartition des frais; Calcul du coût d’acquisition; Réception et rapprochement
        | Foreign suppliers and international orders; Currencies and conversions; International trade terms; Shipment and lead-time tracking; Transport, trade and import documents; Freight, insurance, customs and transit charges; Additional costs and charge allocation; Acquisition cost calculation; Receiving and matching
        | Wasambazaji wa nje na oda za kimataifa; Sarafu na ubadilishaji; Masharti ya biashara ya kimataifa; Ufuatiliaji wa mizigo na muda; Nyaraka za usafirishaji, biashara na uagizaji; Gharama za usafiri, bima, forodha na mpito; Gharama za ziada na ugawaji wake; Hesabu ya gharama ya ununuzi; Upokeaji na ulinganisho`),
      d(TRADE, 'Relations clients et partenaires | Customer and partner relations | Mahusiano na wateja na washirika',
        'Une relation suivie, du premier contact à la fidélisation. | A relationship followed from first contact to loyalty. | Uhusiano unaofuatiliwa kutoka mawasiliano ya kwanza hadi uaminifu.',
        `Fiches clients, partenaires et contacts; Historique commercial et interactions; Segmentation et opportunités; Conditions contractuelles; Réclamations et communications; Satisfaction et fidélisation; Analyse de la valeur client
        | Customer, partner and contact files; Commercial history and interactions; Segmentation and opportunities; Contract terms; Complaints and communications; Satisfaction and loyalty; Customer value analysis
        | Taarifa za wateja, washirika na mawasiliano; Historia ya biashara na mawasiliano; Makundi na fursa; Masharti ya mikataba; Malalamiko na mawasiliano; Kuridhika na uaminifu; Uchambuzi wa thamani ya mteja`),
    ],
  },
  {
    id: 'logistique-et-entreposage',
    title: 'Logistique et entreposage | Logistics and warehousing | Ugavi na maghala',
    lead: 'Du quai de réception à la preuve de livraison. | From the receiving dock to proof of delivery. | Kutoka eneo la upokeaji hadi uthibitisho wa uwasilishaji.',
    groups: [
      d(LOGISTICS, 'Entrepôts et dépôts | Warehouses and depots | Maghala na bohari',
        'Chaque zone a un rôle, chaque marchandise un propriétaire, un lieu et un statut. | Every zone has a role, every item an owner, a place and a status. | Kila eneo lina jukumu, kila bidhaa ina mmiliki, mahali na hadhi.',
        `Zones de réception, stockage, préparation et expédition; Zones de quarantaine et de produits bloqués; Mise en emplacement et déplacements internes; Réapprovisionnement des emplacements; Picking, packing et contrôle des préparations; Consolidation et expédition; Inventaires et gestion des écarts; Stocks multi-propriétaires pour les dépositaires; Conditions de conservation et zones sensibles; Équipements de surveillance et historique des contrôles
        | Receiving, storage, preparation and shipping zones; Quarantine and blocked product zones; Put-away and internal moves; Location replenishment; Picking, packing and order checks; Consolidation and shipping; Stock counts and discrepancy handling; Multi-owner stock for depositaries; Storage conditions and sensitive zones; Monitoring equipment and check history
        | Maeneo ya upokeaji, uhifadhi, maandalizi na usafirishaji; Maeneo ya karantini na bidhaa zilizozuiwa; Uwekaji na uhamisho wa ndani; Kujaza tena maeneo; Uchukuaji, ufungashaji na ukaguzi wa oda; Ujumuishaji na usafirishaji; Hesabu ya hifadhi na tofauti; Hifadhi za wamiliki wengi; Hali za uhifadhi na maeneo nyeti; Vifaa vya ufuatiliaji na historia ya ukaguzi`),
      d(LOGISTICS, 'Livraison et transport | Delivery and transport | Uwasilishaji na usafiri',
        'Pour les grossistes et distributeurs qui livrent eux-mêmes. | For wholesalers and distributors who deliver themselves. | Kwa wauzaji wa jumla na wasambazaji wanaowasilisha wenyewe.',
        `Planification et affectation des commandes; Véhicules, chauffeurs et tournées; Regroupement des livraisons; Suivi des statuts, livraison complète ou partielle; Preuve de livraison et signature du destinataire; Refus, incidents et retours; Suivi adapté des marchandises sensibles; Analyse des délais et des coûts
        | Order planning and assignment; Vehicles, drivers and routes; Delivery grouping; Status tracking, full or partial delivery; Proof of delivery and recipient signature; Refusals, incidents and returns; Adapted follow-up of sensitive goods; Lead-time and cost analysis
        | Upangaji na ugawaji wa oda; Magari, madereva na ziara; Kuunganisha uwasilishaji; Ufuatiliaji wa hadhi, uwasilishaji kamili au wa sehemu; Uthibitisho wa uwasilishaji na sahihi; Kukataliwa, matukio na marejesho; Ufuatiliaji maalumu wa bidhaa nyeti; Uchambuzi wa muda na gharama`),
    ],
  },
  {
    id: 'finance-et-pilotage',
    title: 'Finance, équipes et contrôle | Finance, teams and control | Fedha, timu na udhibiti',
    lead: 'Des chiffres rattachés aux opérations et des responsabilités claires. | Figures tied to operations and clear responsibilities. | Takwimu zinazounganishwa na shughuli na majukumu yaliyo wazi.',
    groups: [
      d(CONTROL, 'Gestion financière | Financial management | Usimamizi wa fedha',
        'Des ventes aux marges, jusqu’à la trésorerie. | From sales to margins, down to cash. | Kutoka mauzo hadi faida, hadi fedha taslimu.',
        `Ventes, achats, factures et avoirs; Encaissements et décaissements autorisés; Comptes clients et fournisseurs; Créances, dettes et échéances; Rapprochements; Dépenses, coûts d’approvisionnement et logistiques; Marges et rentabilité; Trésorerie et analyse financière
        | Sales, purchases, invoices and credit notes; Receipts and authorised payments; Customer and supplier accounts; Receivables, payables and due dates; Matching; Expenses, supply and logistics costs; Margins and profitability; Cash and financial analysis
        | Mauzo, ununuzi, ankara na hati za mkopo; Mapokezi na malipo yaliyoidhinishwa; Akaunti za wateja na wasambazaji; Madai, madeni na tarehe za malipo; Ulinganisho; Matumizi, gharama za ugavi na usafirishaji; Faida na tija; Fedha taslimu na uchambuzi`),
      d(CONTROL, 'Équipes et organisation | Teams and organisation | Timu na mpangilio',
        'Qui fait quoi, où et quand. | Who does what, where and when. | Nani anafanya nini, wapi na lini.',
        `Collaborateurs, rôles métier et responsabilités; Affectations aux établissements; Horaires et planification; Tâches et activités; Passation entre équipes; Validation des opérations; Suivi des performances et des incidents
        | Staff, job roles and responsibilities; Assignment to establishments; Schedules and planning; Tasks and activities; Shift handover; Validation of operations; Performance and incident follow-up
        | Wafanyakazi, majukumu na nafasi; Ugawaji kwa taasisi; Ratiba na upangaji; Kazi na shughuli; Makabidhiano ya zamu; Uthibitisho wa shughuli; Ufuatiliaji wa utendaji na matukio`),
      d(CONTROL, 'Conformité et audit | Compliance and audit | Uzingatiaji na ukaguzi',
        'Une aide à la conformité, adaptée au cadre de votre pays ; ce n’est pas une certification. | Compliance support, adapted to your country’s framework; it is not a certification. | Msaada wa uzingatiaji unaolingana na sheria za nchi yako; si cheti rasmi.',
        `Journal des actions et opérations sensibles; Historique et justification des modifications; Validations; Contrôle des produits soumis à restrictions; Traçabilité des lots et produits bloqués; Documentation et rapports de contrôle; Suivi des anomalies; Préparation des audits
        | Log of actions and sensitive operations; History and justification of changes; Approvals; Control of restricted products; Traceability of batches and blocked products; Documentation and control reports; Anomaly follow-up; Audit preparation
        | Kumbukumbu za hatua na shughuli nyeti; Historia na sababu za mabadiliko; Idhini; Udhibiti wa bidhaa zenye vizuizi; Ufuatiliaji wa bechi na bidhaa zilizozuiwa; Nyaraka na ripoti za ukaguzi; Ufuatiliaji wa kasoro; Maandalizi ya ukaguzi`),
    ],
  },
];

export const UNIVERSES = [
  ['Référentiel pharmaceutique | Pharmaceutical catalogue | Katalogi ya dawa', 'Médicaments, présentations, DCI, équivalences | Medicines, presentations, INN, equivalents | Dawa, ufungashaji, INN, zinazolingana'],
  ['Stocks et traçabilité | Stock and traceability | Hifadhi na ufuatiliaji', 'Stocks, lots, péremptions, mouvements, inventaires | Stock, batches, expiry dates, movements, counts | Hifadhi, bechi, tarehe za kuisha, mienendo, hesabu'],
  ['Achats | Purchasing | Ununuzi', 'Fournisseurs, commandes, réceptions | Suppliers, orders, receiving | Wasambazaji, oda, upokeaji'],
  ['Vente en gros | Wholesale | Mauzo ya jumla', 'B2B, tarifs, commandes professionnelles | B2B, price lists, professional orders | B2B, bei, oda za kitaalamu'],
  ['Distribution | Distribution | Usambazaji', 'Réseau, territoires, commerciaux, clients | Network, territories, representatives, customers | Mtandao, maeneo, wawakilishi, wateja'],
  ['Entrepôts | Warehouses | Maghala', 'Dépôts, emplacements, picking, packing | Depots, locations, picking, packing | Bohari, maeneo, uchukuaji, ufungashaji'],
  ['Importation | Import | Uagizaji', 'Commandes internationales, devises, frais, documents | International orders, currencies, charges, documents | Oda za kimataifa, sarafu, gharama, nyaraka'],
  ['Livraison | Delivery | Uwasilishaji', 'Tournées, véhicules, preuves de livraison | Routes, vehicles, proof of delivery | Ziara, magari, uthibitisho'],
  ['Vente en pharmacie | Pharmacy retail | Mauzo ya famasia', 'Ventes, délivrance, prescriptions, comptoir | Sales, dispensing, prescriptions, counter | Mauzo, utoaji, maagizo, kaunta'],
  ['Assurances | Insurance | Bima', 'Conventions, prises en charge, remboursements | Agreements, cover, reimbursements | Makubaliano, malipo ya bima, marejesho'],
  ['Retours et qualité | Returns and quality | Marejesho na ubora', 'Rappels, incidents, produits bloqués | Recalls, incidents, blocked products | Urejeshwaji, matukio, bidhaa zilizozuiwa'],
  ['Relations clients | Customer relations | Mahusiano na wateja', 'Clients professionnels et partenaires | Professional customers and partners | Wateja wa kitaalamu na washirika'],
  ['Finance | Finance | Fedha', 'Facturation, paiements, créances, marges | Invoicing, payments, receivables, margins | Ankara, malipo, madai, faida'],
  ['Équipes | Teams | Timu', 'Responsabilités, tâches, activités | Responsibilities, tasks, activities | Majukumu, kazi, shughuli'],
  ['Conformité et audit | Compliance and audit | Uzingatiaji na ukaguzi', 'Traçabilité, validations, contrôles | Traceability, approvals, checks | Ufuatiliaji, idhini, ukaguzi'],
  ['Analyse | Analytics | Uchambuzi', 'Tableaux de bord, indicateurs, rapports | Dashboards, indicators, reports | Dashibodi, viashiria, ripoti'],
  ['Intelligence | Intelligence | Intelligence', 'Copilote, prévisions, recommandations | Copilot, forecasts, recommendations | Copilot, utabiri, mapendekezo'],
  ['Automatisation | Automation | Otomatiki', 'Alertes, parcours, déclencheurs, orchestration | Alerts, workflows, triggers, orchestration | Tahadhari, michakato, vichochezi, uratibu'],
];
