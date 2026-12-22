/**
 * Okapi Pharmacy: every public page of the product, from « Dossier produit 01 — Okapi Pharmacy ».
 * Pure data: the seed writes it to the workspace, the export gives it to the public site.
 * No price, figure, customer or certification is added.
 */
import { CONTACT, cta, DEMO, go, it, page, row, s, t, withOpenings } from '../dsl.mjs';
import { DOMAIN_FAMILIES, UNIVERSES } from './domains.mjs';
import * as X from './experience.mjs';
import * as O from './operations.mjs';
import { PROFILES, SIZES } from './profiles.mjs';

export { PROFILES };
export const VERTICAL_CODE = 'PHARMACY';
export const SLUG = 'okapi-pharmacy';

const UNSPLASH = 'Licence Unsplash (photographie d’ambiance, voir public/media/home/README.md du site)';
const GENERATED = 'Visuel Okapi Edge généré par IA pour le site (voir docs/visuels-a-generer.md du site)';
/** [code, url, type, origin, rights, fr, en, sw] */
export const MEDIA = [
  ['officine', '/media/home/industry-pharma.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Intérieur d’une pharmacie, rayons et comptoir', 'Pharmacy interior with shelves and counter', 'Ndani ya duka la dawa, rafu na kaunta'],
  ['entrepot', '/media/home/logistics-aisles.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Rayonnages d’un entrepôt de distribution', 'Shelving of a distribution warehouse', 'Rafu za ghala la usambazaji'],
  ['comptabilite', '/media/home/finance-close.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Documents comptables et calculatrice sur un bureau', 'Accounting documents and calculator on a desk', 'Nyaraka za uhasibu na kikokotoo mezani'],
  ['pharmacienne', '/media/people/pharmacienne-officine.webp', 'image/webp', 'PHOTO', GENERATED, 'Pharmacienne en blouse, tablette en main, devant les rayons', 'Pharmacist in a white coat holding a tablet in front of the shelves', 'Mfamasia mwenye koti jeupe akishika tableti mbele ya rafu'],
  ['conseil', '/media/industry/pharmacy-wellness.webp', 'image/webp', 'PHOTO', GENERATED, 'Pharmacien qui conseille deux personnes au comptoir', 'Pharmacist advising two people at the counter', 'Mfamasia akishauri watu wawili kaunta'],
  ['magasinier', '/media/people/responsable-entrepot.webp', 'image/webp', 'PHOTO', GENERATED, 'Responsable d’entrepôt avec un lecteur de codes-barres', 'Warehouse manager with a barcode reader', 'Msimamizi wa ghala mwenye kisoma misimbo pau'],
  ['terrain', '/media/people/app-operations.webp', 'image/webp', 'PHOTO', GENERATED, 'Deux membres d’une équipe terrain consultent une tablette', 'Two field team members looking at a tablet', 'Washiriki wawili wa timu wakitazama tableti'],
  ['pilotage', '/media/people/dirigeant-equipe.webp', 'image/webp', 'PHOTO', GENERATED, 'Dirigeant devant son équipe et un écran de suivi', 'Manager in front of the team and a tracking screen', 'Kiongozi mbele ya timu na skrini ya ufuatiliaji'],
  ['intelligence', '/media/intelligence/intelligence-pilotage.webp', 'image/webp', 'PHOTO', GENERATED, 'Responsable devant des analyses affichées à l’écran', 'Manager in front of on-screen analyses', 'Msimamizi mbele ya uchambuzi kwenye skrini'],
  ['equipe', '/media/people/equipe-solutions.webp', 'image/webp', 'PHOTO', GENERATED, 'Trois collègues autour d’un ordinateur', 'Three colleagues around a laptop', 'Wafanyakazi watatu mbele ya kompyuta'],
  ['demarrage', '/media/people/dirigeante-equipe.webp', 'image/webp', 'PHOTO', GENERATED, 'Dirigeante et son équipe préparent un lancement', 'Manager and team preparing a launch', 'Kiongozi na timu wakiandaa uzinduzi'],
];

export const identity = (m) => ({
  displayName: 'Okapi Pharmacy',
  tagline: t('Toute la chaîne pharmaceutique. Une maîtrise complète. | The whole pharmaceutical chain. Complete control. | Mnyororo wote wa dawa. Udhibiti kamili.'),
  summary: t('La gestion des pharmacies, grossistes, distributeurs, importateurs et centrales d’achat : produits, lots, stocks, commandes, livraisons, assurances et finances dans un même environnement. | Management for pharmacies, wholesalers, distributors, importers and purchasing groups: products, batches, stock, orders, deliveries, insurance and finance in one environment. | Usimamizi wa maduka ya dawa, wauzaji wa jumla, wasambazaji, waagizaji na vyama vya ununuzi: bidhaa, bechi, hifadhi, oda, uwasilishaji, bima na fedha mahali pamoja.'),
  palette: { canvas: '#ffffff', surface: '#edf6f1', ink: '#0c2b22', primary: '#0a7050', onPrimary: '#ffffff', accent: '#ff8a3d' },
  typography: 'MODERN',
  corners: 'ROUND',
  pattern: 'DOTS',
  logoMediaId: null,
  coverMediaId: m.pharmacienne,
});
// Markets are a commercial decision: left empty, the console shows it as missing.
export const settings = { defaultLocale: 'fr', locales: ['fr', 'en', 'sw'], markets: [], salesModes: ['QUOTE'] };

const WHO = t('Profils concernés | Companies concerned | Biashara zinazohusika');
const STAKES = t('Vos enjeux | What is at stake for you | Changamoto zako');
/** Profiles of one page: who they are, then what matters to them. */
const profileGroups = (key) =>
  PROFILES.filter((p) => p.page === key).map((p) => ({
    title: p.name,
    text: p.text,
    lines: Object.fromEntries(
      ['fr', 'en', 'sw'].map((l) => [
        l,
        (p.who ? `${WHO[l]}${l === 'fr' ? ' :' : ':'} ${p.who[l].split('\n').join(', ').toLowerCase()}\n` : '') + p.stakes[l],
      ]),
    ),
  }));
const lists = (id, title, lead, groups, look = {}) =>
  s(id, 'DETAIL_LISTS', { title: t(title), ...(lead ? { lead: t(lead) } : {}), groups }, { layout: 'CARDS', ...look });
const table = (id, title, lead, columns, rows, look = {}) => {
  const [columnA, columnB, columnC] = columns.map(t);
  return s(id, 'REFERENCE_TABLE', { title: t(title), ...(lead ? { lead: t(lead) } : {}), columnA, columnB, ...(columnC ? { columnC } : {}), rows }, look);
};
const flow = (id, title, lead, steps, look = {}) =>
  s(id, 'WORKFLOW_SHOWCASE', { title: t(title), lead: t(lead), steps }, { layout: 'STEPS', ...look });
const hero = (eyebrow, title, lead, extra = {}) => {
  const fields = { eyebrow: t(eyebrow), title: t(title), lead: t(lead), primaryLink: DEMO, ...extra };
  return s('ouverture', extra.media ? 'SPLIT_HERO' : 'EDITORIAL_HERO', fields, extra.media ? { layout: 'MEDIA_RIGHT' } : {});
};
const EVENT = ['Événement | Event | Tukio', 'Action | Action | Hatua'];
const SURFACE = { tone: 'SURFACE' };

/** The photograph each page opens on. */
const OPENINGS = {
  features: ['officine', 'IMMERSIVE_HERO'],
  workflows: ['entrepot', 'IMMERSIVE_HERO'],
  management: ['pilotage'],
  intelligence: ['intelligence'],
  offers: ['equipe'],
  'getting-started': ['demarrage'],
};

export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(
    'Okapi Pharmacy | Okapi Pharmacy | Okapi Pharmacy', 0,
    'Okapi Pharmacy — Gestion de la chaîne pharmaceutique | Okapi Pharmacy — Pharmaceutical chain management | Okapi Pharmacy — Usimamizi wa mnyororo wa dawa',
    'Pharmacies, grossistes, distributeurs, importateurs : produits, lots, stocks, commandes, livraisons, assurances et finances. | Pharmacies, wholesalers, distributors, importers: products, batches, stock, orders, deliveries, insurance and finance. | Maduka ya dawa, jumla, wasambazaji, waagizaji: bidhaa, bechi, hifadhi, oda, uwasilishaji, bima na fedha.',
    m.pharmacienne,
    [
      s('ouverture', 'SPLIT_HERO', {
        eyebrow: t('Pharmacies, gros, distribution, importation | Pharmacies, wholesale, distribution, import | Famasia, jumla, usambazaji, uagizaji'),
        title: t('Toute la chaîne pharmaceutique. Une maîtrise complète. | The whole pharmaceutical chain. Complete control. | Mnyororo wote wa dawa. Udhibiti kamili.'),
        lead: t('De l’approvisionnement à la délivrance, maîtrisez chaque étape de votre activité pharmaceutique. | From supply to dispensing, control every step of your pharmaceutical business. | Kutoka ugavi hadi utoaji wa dawa, dhibiti kila hatua ya shughuli yako ya dawa.'),
        media: m.pharmacienne,
        primaryLink: DEMO,
        secondaryLink: go('page:features', 'Voir les fonctionnalités | See the features | Tazama vipengele'),
      }, { layout: 'MEDIA_RIGHT', spacing: 'SPACIOUS' }),
      s('metiers', 'AUDIENCES', {
        title: t('Une réponse pour chaque métier de la chaîne | An answer for every trade in the chain | Jibu kwa kila shughuli katika mnyororo'),
        lead: t('Une pharmacie, un grossiste et un distributeur ne font pas les mêmes opérations. Chacun a son espace de travail. | A pharmacy, a wholesaler and a distributor do not run the same operations. Each has its own workspace. | Duka la dawa, muuzaji wa jumla na msambazaji hawafanyi shughuli zilezile. Kila mmoja ana eneo lake la kazi.'),
        items: [
          it('Votre pharmacie, parfaitement maîtrisée | Your pharmacy, fully under control | Duka lako la dawa, chini ya udhibiti', 'Médicaments, stocks, ventes, assurances et finances gérés avec précision. | Medicines, stock, sales, insurance and finance managed with precision. | Dawa, hifadhi, mauzo, bima na fedha kwa usahihi.', { link: go('page:pharmacies', 'Pharmacies et groupes | Pharmacies and groups | Maduka na vikundi') }),
          it('Votre activité de gros, sous contrôle | Your wholesale business, under control | Biashara yako ya jumla, chini ya udhibiti', 'Achats, stocks, clients professionnels, commandes et marges. | Purchasing, stock, professional customers, orders and margins. | Ununuzi, hifadhi, wateja wa kitaalamu, oda na faida.', { link: go('page:wholesale-distribution', 'Grossistes | Wholesalers | Wauzaji wa jumla') }),
          it('Votre réseau de distribution, plus performant | Your distribution network, performing better | Mtandao wako wa usambazaji, wenye tija zaidi', 'Dépôts, équipes commerciales, livraisons et clients coordonnés. | Depots, sales teams, deliveries and customers coordinated. | Maghala, timu za mauzo, uwasilishaji na wateja vinaratibiwa.', { link: go('page:wholesale-distribution', 'Distributeurs | Distributors | Wasambazaji') }),
          it('De l’import à la distribution | From import to distribution | Kutoka uagizaji hadi usambazaji', 'Fournisseurs internationaux, importations, coûts et marchandises suivis. | International suppliers, imports, costs and goods followed. | Wasambazaji wa kimataifa, uagizaji, gharama na bidhaa hufuatiliwa.', { link: go('page:wholesale-distribution', 'Importateurs | Importers | Waagizaji') }),
          it('Des achats mutualisés, mieux maîtrisés | Pooled purchasing, better controlled | Ununuzi wa pamoja, udhibiti bora', 'Besoins centralisés, approvisionnements optimisés, établissements coordonnés. | Needs centralised, supply optimised, establishments coordinated. | Mahitaji ya pamoja, ugavi bora, taasisi zinaratibiwa.', { link: go('page:wholesale-distribution', 'Centrales d’achat | Purchasing groups | Vyama vya ununuzi') }),
          it('Dépositaires et pharmacies hospitalières | Depositaries and hospital pharmacies | Watunza ghala na famasia za hospitali', 'Stocks de plusieurs propriétaires, distribution interne, lots et péremptions. | Multi-owner stock, internal distribution, batches and expiry dates. | Hifadhi za wamiliki wengi, usambazaji wa ndani, bechi na tarehe.', { link: go('page:pharmacies', 'Établissements de santé | Health establishments | Taasisi za afya') }),
        ],
      }, { layout: 'ROWS' }),
      s('defis', 'INDUSTRY_CHALLENGES', {
        title: t('Les difficultés que vous connaissez | The difficulties you know | Changamoto unazozijua'),
        items: [
          ['Ruptures, stocks dormants et péremptions découvertes trop tard | Shortages, dormant stock and expiries found too late | Upungufu, hifadhi iliyolala na kuisha muda kugunduliwa kwa kuchelewa', 'Niveaux, rotation et échéances suivis par lot, dépôt et établissement, avec alertes et transferts proposés. | Levels, turnover and due dates followed per batch, depot and establishment, with alerts and suggested transfers. | Viwango, mzunguko na tarehe hufuatiliwa kwa bechi, ghala na taasisi, pamoja na tahadhari na mapendekezo ya uhamisho.'],
          ['Commandes mal planifiées et prix difficiles à comparer | Poorly planned orders and prices hard to compare | Oda zisizopangwa vizuri na bei ngumu kulinganisha', 'Besoins calculés, offres comparées, engagements fournisseurs visibles et frais d’importation répartis. | Needs calculated, offers compared, supplier commitments visible and import charges allocated. | Mahitaji hukokotolewa, ofa hulinganishwa, ahadi za wasambazaji huonekana na gharama za uagizaji hugawanywa.'],
          ['Erreurs de préparation, livraisons incomplètes ou en retard | Picking errors, incomplete or late deliveries | Makosa ya maandalizi, uwasilishaji pungufu au uliochelewa', 'Préparation contrôlée par lot, tournées suivies et preuve de livraison conservée. | Preparation checked by batch, routes followed and proof of delivery kept. | Maandalizi hukaguliwa kwa bechi, ziara hufuatiliwa na uthibitisho huhifadhiwa.'],
          ['Marges floues, crédits clients et assurances mal suivis | Unclear margins, poorly followed credit and insurance | Faida isiyo wazi, mikopo na bima zisizofuatiliwa', 'Prix, plafonds, créances, rejets et écarts de caisse rattachés à chaque opération. | Prices, limits, receivables, rejections and till differences attached to each operation. | Bei, vikomo, madai, kukataliwa na tofauti za fedha huunganishwa na kila shughuli.'],
          ['Origine d’un lot introuvable, corrections sans justification | Batch origin lost, corrections without justification | Asili ya bechi haipatikani, marekebisho bila sababu', 'Historique complet des mouvements, motif obligatoire et validation des opérations sensibles. | Full movement history, mandatory reason and approval of sensitive operations. | Historia kamili ya mienendo, sababu ya lazima na idhini ya shughuli nyeti.'],
          ['Décisions prises sur des rapports manuels | Decisions made on manual reports | Maamuzi kwa ripoti za mkono', 'Tableaux de bord par responsabilité, indicateurs définis de la même façon partout. | Dashboards per responsibility, indicators defined the same way everywhere. | Dashibodi kwa kila jukumu, viashiria vyenye maana moja kila mahali.'],
        ].map(([c, a]) => ({ challenge: t(c), answer: t(a) })),
      }, { ...SURFACE, layout: 'PAIRS' }),
      s('piliers', 'VERTICAL_BENEFITS', {
        title: t('Cinq piliers de valeur | Five pillars of value | Nguzo tano za thamani'),
        items: [
          it('Disponibilité | Availability | Upatikanaji', 'Anticiper les besoins et garder des stocks cohérents avec la demande. | Anticipate needs and keep stock in line with demand. | Tarajia mahitaji na weka hifadhi inayolingana nayo.'),
          it('Maîtrise | Control | Udhibiti', 'Contrôler les opérations commerciales, financières, logistiques et pharmaceutiques. | Control commercial, financial, logistics and pharmaceutical operations. | Dhibiti shughuli za biashara, fedha, ugavi na dawa.'),
          it('Traçabilité | Traceability | Ufuatiliaji', 'Suivre les produits, les lots, les mouvements et les responsabilités. | Follow products, batches, movements and responsibilities. | Fuatilia bidhaa, bechi, mienendo na majukumu.'),
          it('Performance | Performance | Utendaji', 'Comprendre les coûts, les marges, les ventes et les résultats. | Understand costs, margins, sales and results. | Elewa gharama, faida, mauzo na matokeo.'),
          it('Intelligence | Intelligence | Intelligence', 'Transformer les informations en analyses, prévisions et recommandations utiles. | Turn information into useful analyses, forecasts and recommendations. | Geuza taarifa kuwa uchambuzi, utabiri na mapendekezo.'),
        ],
      }),
      table('univers', 'Tout le périmètre d’Okapi Pharmacy | The full scope of Okapi Pharmacy | Wigo kamili wa Okapi Pharmacy', 'Dix-huit univers métier dans un même produit. | Eighteen business areas in one product. | Maeneo kumi na manane ya biashara katika bidhaa moja.', ['Univers | Area | Eneo', 'Ce qui est couvert | What is covered | Kinachojumuishwa'], UNIVERSES.map(([a, b]) => row(a, b)), SURFACE),
      s('intelligence', 'FEATURE_SHOWCASE', {
        title: t('Voir, comprendre, agir | See, understand, act | Ona, elewa, tenda'),
        items: [
          it('Sur le terrain comme au siège | In the field as at head office | Uwanjani na makao makuu', 'Web, POS, Desktop et applications mobiles pour la pharmacie, l’entrepôt, la vente, la livraison et la direction. | Web, POS, Desktop and mobile apps for the pharmacy, warehouse, sales, delivery and management. | Web, POS, Desktop na programu za simu kwa famasia, ghala, mauzo, uwasilishaji na uongozi.', { media: m.terrain }),
          it('Un copilote qui connaît votre activité | A copilot that knows your activity | Copilot anayejua shughuli yako', 'Demandez quels lots expirent, quels clients dépassent leur crédit ou quels dépôts risquent la rupture. | Ask which batches expire, which customers exceed their credit or which depots risk a shortage. | Uliza bechi zipi zinaisha, wateja gani wamezidi mkopo au maghala yapi yako hatarini.', { media: m.conseil }),
        ],
      }, { layout: 'ALTERNATING' }),
      s('perimetre', 'FAQ', {
        title: t('Okapi Pharmacy et les autres produits Okapi | Okapi Pharmacy and the other Okapi products | Okapi Pharmacy na bidhaa nyingine za Okapi'),
        items: [
          ['Est-ce seulement un logiciel pour les pharmacies de détail ? | Is it only software for retail pharmacies? | Je, ni programu ya maduka ya rejareja pekee?', 'Non. Okapi Pharmacy couvre toute la chaîne : vente au détail et en gros, distribution, importation et gestion des produits de santé. | No. Okapi Pharmacy covers the whole chain: retail and wholesale, distribution, import and management of health products. | Hapana. Okapi Pharmacy inashughulikia mnyororo wote: rejareja na jumla, usambazaji, uagizaji na bidhaa za afya.'],
          ['Quelle différence avec Okapi Distribution ? | How does it differ from Okapi Distribution? | Inatofautianaje na Okapi Distribution?', 'Okapi Distribution sert la distribution généraliste et multi-catégories, hors du secteur pharmaceutique. | Okapi Distribution serves general, multi-category distribution outside the pharmaceutical sector. | Okapi Distribution inahudumia usambazaji wa jumla wa bidhaa mbalimbali nje ya sekta ya dawa.'],
          ['Et avec Okapi Cold Chain Distribution ? | And from Okapi Cold Chain Distribution? | Na Okapi Cold Chain Distribution?', 'Ce produit est spécialisé dans la distribution et le transport sous température contrôlée. | That product specialises in temperature-controlled distribution and transport. | Bidhaa hiyo ni maalumu kwa usambazaji na usafiri wa joto lililodhibitiwa.'],
          ['Quel rôle jouent Okapi POS, Operations et Consumer ? | What role do Okapi POS, Operations and Consumer play? | Okapi POS, Operations na Consumer zina jukumu gani?', 'POS sert à vendre et encaisser, Operations accompagne les équipes au quotidien. Okapi Consumer répond à un autre besoin : la découverte des entreprises par le public. | POS is for selling and taking payment, Operations supports teams day to day. Okapi Consumer meets another need: the discovery of businesses by the public. | POS ni ya kuuza na kupokea malipo, Operations husaidia timu kila siku. Okapi Consumer ina lengo lingine: umma kugundua biashara.'],
        ].map(([q, a]) => ({ question: t(q), answer: t(a) })),
      }),
      cta('Donnez une nouvelle dimension à votre activité pharmaceutique | Give your pharmaceutical business a new dimension | Ipe shughuli yako ya dawa sura mpya', 'Vos produits. Vos stocks. Vos clients. Vos opérations. Vos performances. | Your products. Your stock. Your customers. Your operations. Your performance. | Bidhaa zako. Hifadhi yako. Wateja wako. Shughuli zako. Utendaji wako.'),
    ],
  ),

  pharmacies: page(
    'Pharmacies | Pharmacies | Maduka ya dawa', 10,
    'Pharmacies et groupes — Okapi Pharmacy | Pharmacies and groups — Okapi Pharmacy | Maduka na vikundi — Okapi Pharmacy',
    'Délivrance, stocks, péremptions, assurances et caisse pour les pharmacies, les groupes et les pharmacies hospitalières. | Dispensing, stock, expiry dates, insurance and tills for pharmacies, groups and hospital pharmacies. | Utoaji, hifadhi, tarehe za kuisha, bima na fedha kwa maduka, vikundi na famasia za hospitali.',
    m.conseil,
    [
      hero('Pharmacies, groupes, établissements de santé | Pharmacies, groups, health establishments | Maduka, vikundi, taasisi za afya', 'Votre pharmacie, parfaitement maîtrisée | Your pharmacy, fully under control | Duka lako la dawa, chini ya udhibiti kamili', 'Gérez vos médicaments, vos stocks, vos ventes, vos assurances et vos finances avec précision. | Manage your medicines, stock, sales, insurance and finances with precision. | Simamia dawa, hifadhi, mauzo, bima na fedha zako kwa usahihi.', { media: m.conseil }),
      lists('profils', 'Les établissements accompagnés | The establishments we serve | Taasisi tunazohudumia', null, profileGroups('pharmacies')),
      flow('delivrance', 'Du besoin du patient à la vente enregistrée | From the patient’s need to the recorded sale | Kutoka hitaji la mgonjwa hadi mauzo yaliyosajiliwa', 'Chaque délivrance garde ses contrôles et sa trace. | Every dispensing keeps its checks and its trace. | Kila utoaji huhifadhi ukaguzi na kumbukumbu zake.', [
        it('Rechercher | Search | Tafuta', 'Par nom, DCI, code-barres ou référence. | By name, INN, barcode or reference. | Kwa jina, INN, msimbo pau au rejeo.'),
        it('Vérifier | Check | Hakiki', 'Présentation, disponibilité, lot et contrôles associés. | Presentation, availability, batch and related checks. | Ufungashaji, upatikanaji, bechi na ukaguzi husika.'),
        it('Prescription et assurance | Prescription and insurance | Agizo na bima', 'Ordonnance lorsqu’elle est requise, droits et reste à charge. | Prescription when required, entitlement and patient share. | Agizo linapohitajika, haki na sehemu ya mgonjwa.'),
        it('Encaisser et remettre | Take payment and hand over | Pokea malipo na kabidhi', 'Paiements multiples et justificatif. | Multiple payments and receipt. | Malipo ya njia nyingi na risiti.'),
        it('Enregistrer | Record | Sajili', 'Stock, opérateur et historique mis à jour. | Stock, operator and history updated. | Hifadhi, mwendeshaji na historia husasishwa.'),
      ], SURFACE),
      lists('groupes', 'Plusieurs établissements, une même vision | Several establishments, one view | Taasisi nyingi, mtazamo mmoja', null, X.MULTISITE, { layout: 'COLUMNS' }),
      cta('Voyez votre comptoir dans Okapi Pharmacy | See your counter in Okapi Pharmacy | Ona kaunta yako ndani ya Okapi Pharmacy'),
    ],
  ),

  'wholesale-distribution': page(
    'Gros et distribution | Wholesale and distribution | Jumla na usambazaji', 20,
    'Grossistes et distributeurs — Okapi Pharmacy | Wholesalers and distributors — Okapi Pharmacy | Jumla na wasambazaji — Okapi Pharmacy',
    'Vente B2B, entrepôts, tournées, crédit client, importation et achats groupés pour la distribution pharmaceutique. | B2B sales, warehouses, routes, customer credit, import and group purchasing for pharmaceutical distribution. | Mauzo ya B2B, maghala, ziara, mikopo, uagizaji na ununuzi wa pamoja kwa usambazaji wa dawa.',
    m.magasinier,
    [
      hero('Grossistes, distributeurs, importateurs | Wholesalers, distributors, importers | Jumla, wasambazaji, waagizaji', 'Votre activité de gros, sous contrôle | Your wholesale business, under control | Biashara yako ya jumla, chini ya udhibiti', 'Maîtrisez vos achats, vos stocks, vos clients professionnels, vos commandes, vos tournées et vos marges. | Control your purchasing, stock, professional customers, orders, routes and margins. | Dhibiti ununuzi, hifadhi, wateja wa kitaalamu, oda, ziara na faida zako.', { media: m.magasinier }),
      lists('profils', 'Les entreprises accompagnées | The companies we serve | Biashara tunazohudumia', null, profileGroups('wholesale-distribution')),
      flow('vente-en-gros', 'De la commande au règlement | From order to payment | Kutoka oda hadi malipo', 'Le cycle complet d’une vente en gros. | The full cycle of a wholesale sale. | Mzunguko kamili wa mauzo ya jumla.', O.WHOLESALE, SURFACE),
      table('tailles', 'De la petite structure au grand groupe | From small structure to large group | Kutoka biashara ndogo hadi kikundi kikubwa', null, ['Taille | Size | Ukubwa', 'Entreprise | Company | Biashara', 'Besoins dominants | Main needs | Mahitaji makuu'], SIZES.map(([a, b, c]) => row(a, b, c))),
      cta('Déroulons ensemble votre cycle B2B | Let’s walk through your B2B cycle together | Tupitie pamoja mzunguko wako wa B2B'),
    ],
  ),

  features: page(
    'Fonctionnalités | Features | Vipengele', 30,
    'Fonctionnalités — Okapi Pharmacy | Features — Okapi Pharmacy | Vipengele — Okapi Pharmacy',
    'Quinze domaines : référentiel, lots, achats, gros, distribution, entrepôts, livraison, import, délivrance, assurances, finance. | Fifteen domains: catalogue, batches, purchasing, wholesale, distribution, warehouses, delivery, import, dispensing, insurance, finance. | Maeneo kumi na matano: katalogi, bechi, ununuzi, jumla, usambazaji, maghala, uwasilishaji, uagizaji, bima, fedha.',
    m.officine,
    [
      hero('Quinze domaines métier | Fifteen business domains | Maeneo kumi na matano', 'Chaque étape de la chaîne a ses outils | Every step in the chain has its tools | Kila hatua ya mnyororo ina zana zake', 'Quatre univers complémentaires, organisés autour du produit, du lot et du client. | Four complementary areas, organised around the product, the batch and the customer. | Maeneo manne yanayokamilishana, kuzunguka bidhaa, bechi na mteja.'),
      ...DOMAIN_FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { layout: 'ACCORDION', tone: i % 2 ? 'SURFACE' : 'CANVAS' })),
      cta('Choisissez les domaines utiles à votre activité | Choose the domains your activity needs | Chagua maeneo yanayofaa shughuli yako'),
    ],
  ),

  workflows: page(
    'Parcours métier | Workflows | Michakato', 40,
    'Parcours métier — Okapi Pharmacy | Workflows — Okapi Pharmacy | Michakato — Okapi Pharmacy',
    'Approvisionnement, vente en gros, livraison, péremption, délivrance et clôture de caisse, avec validations et historique. | Procurement, wholesale, delivery, expiry, dispensing and till closing, with approvals and history. | Ugavi, jumla, uwasilishaji, kuisha muda, utoaji na kufunga fedha, pamoja na idhini na historia.',
    m.entrepot,
    [
      hero('Étapes, validations, historique | Steps, approvals, history | Hatua, idhini, historia', 'Des cycles complets, du besoin à la clôture | Complete cycles, from need to closing | Mizunguko kamili, kutoka hitaji hadi kufunga', 'Chaque opération a ses étapes, ses statuts et ses responsables. | Every operation has its steps, statuses and people in charge. | Kila shughuli ina hatua, hadhi na wahusika wake.'),
      flow('approvisionnement', 'Approvisionnement | Procurement | Ugavi', 'Du besoin constaté au rapprochement de la facture. | From the need to the matched invoice. | Kutoka hitaji hadi ulinganisho wa ankara.', O.PROCUREMENT),
      flow('vente-en-gros', 'Vente en gros | Wholesale | Mauzo ya jumla', 'De la commande du professionnel au suivi de son règlement. | From the professional’s order to payment follow-up. | Kutoka oda ya mteja hadi ufuatiliaji wa malipo.', O.WHOLESALE, SURFACE),
      lists('quotidien', 'Les parcours du quotidien | Everyday workflows | Michakato ya kila siku', null, O.DAILY_FLOWS, { layout: 'COLUMNS' }),
      table('exceptions', 'Quand tout ne se passe pas comme prévu | When things do not go as planned | Mambo yasipoenda kama ilivyopangwa', 'Une opération sensible n’est jamais exécutée ni corrigée en silence : elle est identifiée, documentée et orientée. | A sensitive operation is never run or corrected silently: it is identified, documented and routed. | Shughuli nyeti haitekelezwi wala kurekebishwa kimyakimya: hutambuliwa, huandikwa na kuelekezwa.', ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], O.EXCEPTIONS, SURFACE),
      cta('Suivez une commande de bout en bout | Follow an order from end to end | Fuatilia oda kutoka mwanzo hadi mwisho'),
    ],
  ),

  management: page(
    'Pilotage | Management | Usimamizi', 50,
    'Pilotage et indicateurs — Okapi Pharmacy | Management and indicators — Okapi Pharmacy | Usimamizi na viashiria — Okapi Pharmacy',
    'Six tableaux de bord, quatorze indicateurs et huit espaces de travail adaptés à chaque responsabilité. | Six dashboards, fourteen indicators and eight workspaces adapted to each responsibility. | Dashibodi sita, viashiria kumi na vinne na maeneo manane ya kazi kwa kila jukumu.',
    m.comptabilite,
    [
      hero('Tableaux de bord et espaces de travail | Dashboards and workspaces | Dashibodi na maeneo ya kazi', 'Chacun voit ce qui relève de sa responsabilité | Everyone sees what falls under their responsibility | Kila mmoja anaona kinachohusu jukumu lake', 'Un pharmacien, un acheteur et un directeur de groupe n’ont pas besoin des mêmes écrans. | A pharmacist, a buyer and a group director do not need the same screens. | Mfamasia, mnunuzi na mkurugenzi hawahitaji skrini zilezile.'),
      lists('espaces', 'Huit espaces de travail | Eight workspaces | Maeneo manane ya kazi', null, O.WORKSPACES),
      lists('tableaux', 'Six tableaux de bord | Six dashboards | Dashibodi sita', null, O.DASHBOARDS, { ...SURFACE, layout: 'COLUMNS' }),
      table('indicateurs', 'Des indicateurs définis une fois pour toutes | Indicators defined once and for all | Viashiria vilivyofafanuliwa mara moja', 'Règles de calcul identifiables, périodes comparables. | Identifiable calculation rules, comparable periods. | Kanuni za hesabu zinazojulikana, vipindi vinavyolinganishika.', ['Indicateur | Indicator | Kiashiria', 'Ce qu’il mesure | What it measures | Kinachopimwa'], O.KPIS),
      lists('gestion', 'Vos ressources, au même endroit | Your resources, in one place | Rasilimali zako, mahali pamoja', null, O.MANAGEMENT, SURFACE),
      cta('Regardez vos chiffres autrement | Look at your figures differently | Tazama takwimu zako kwa namna mpya'),
    ],
  ),

  applications: page(
    'Applications | Applications | Programu', 60,
    'Applications et mobilité — Okapi Pharmacy | Applications and mobility — Okapi Pharmacy | Programu na simu — Okapi Pharmacy',
    'Web, POS, Operations, Desktop, portail clients et six applications mobiles pour les équipes pharmaceutiques. | Web, POS, Operations, Desktop, customer portal and six mobile apps for pharmaceutical teams. | Web, POS, Operations, Desktop, lango la wateja na programu sita za simu kwa timu za dawa.',
    m.terrain,
    [
      hero('Web, POS, Desktop, mobile | Web, POS, Desktop, mobile | Web, POS, Desktop, simu', 'Le bon outil pour chaque poste | The right tool for every role | Zana sahihi kwa kila kazi', 'Des expériences complémentaires qui partagent les mêmes données. | Complementary experiences that share the same data. | Programu zinazokamilishana na kushiriki data zilezile.', { media: m.terrain }),
      lists('applications', 'Au bureau, au comptoir, à l’entrepôt | In the office, at the counter, in the warehouse | Ofisini, kaunta, ghalani', null, X.APPLICATIONS),
      lists('mobile', 'Six expériences mobiles | Six mobile experiences | Programu sita za simu', 'Pas une version réduite du Web : chaque application suit un métier. | Not a reduced web version: each app follows a trade. | Si toleo dogo la Web: kila programu inafuata kazi yake.', X.MOBILE, SURFACE),
      s('technique', 'VERTICAL_BENEFITS', {
        title: t('Des applications natives | Native applications | Programu asilia'),
        items: [
          it('Android | Android | Android', 'Kotlin et Jetpack Compose. | Kotlin and Jetpack Compose. | Kotlin na Jetpack Compose.'),
          it('iOS | iOS | iOS', 'Swift et SwiftUI, avec des mécanismes partagés en Kotlin Multiplatform. | Swift and SwiftUI, with shared mechanisms in Kotlin Multiplatform. | Swift na SwiftUI, pamoja na sehemu za pamoja za Kotlin Multiplatform.'),
          it('Le matériel utile | Useful hardware | Vifaa muhimu', 'Caméra, lecture de codes-barres, notifications, biométrie et sécurisation locale. | Camera, barcode reading, notifications, biometrics and local security. | Kamera, kusoma misimbo pau, arifa, bayometriki na usalama wa ndani.'),
          it('Hors connexion, avec prudence | Offline, with care | Bila mtandao, kwa uangalifu', 'Consulter des données synchronisées n’a pas les exigences d’une délivrance, d’un encaissement ou d’une validation de stock. | Viewing synchronised data does not carry the requirements of dispensing, taking payment or approving stock. | Kutazama data zilizosawazishwa hakuna masharti ya utoaji wa dawa, malipo au idhini ya hifadhi.'),
        ],
      }),
      cta('Essayez les applications avec nous | Try the applications with us | Jaribu programu pamoja nasi'),
    ],
  ),

  intelligence: page(
    'Intelligence | Intelligence | Intelligence', 70,
    'Intelligence et automatisations — Okapi Pharmacy | Intelligence and automations — Okapi Pharmacy | Intelligence na otomatiki — Okapi Pharmacy',
    'Prévisions, copilote, alertes et automatisations pour les pharmacies, grossistes, distributeurs et importateurs. | Forecasts, copilot, alerts and automations for pharmacies, wholesalers, distributors and importers. | Utabiri, copilot, tahadhari na otomatiki kwa maduka, jumla, wasambazaji na waagizaji.',
    null,
    [
      hero('Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Anticiper les besoins, repérer ce qui demande une intervention | Anticipate needs, spot what needs attention | Tarajia mahitaji, tambua kinachohitaji hatua', 'L’intelligence couvre la pharmacie de détail comme le gros, la distribution et l’importation. | Intelligence covers retail pharmacy as well as wholesale, distribution and import. | Intelligence inahudumia rejareja, jumla, usambazaji na uagizaji.'),
      lists('analyses', 'Sept domaines d’analyse | Seven areas of analysis | Maeneo saba ya uchambuzi', null, X.INTELLIGENCE),
      lists('copilote', 'Posez la question comme vous la pensez | Ask the question as you think it | Uliza swali kama unavyolifikiria', 'Okapi Copilot répond avec le contexte, les indicateurs et les explications. | Okapi Copilot answers with context, indicators and explanations. | Okapi Copilot hujibu pamoja na muktadha, viashiria na maelezo.', X.COPILOT, { ...SURFACE, layout: 'COLUMNS' }),
      ...X.AUTOMATION_TABLES.map((a, i) => s(a.id, 'REFERENCE_TABLE', { ...(i ? {} : { eyebrow: t('Automatisations | Automations | Otomatiki') }), title: t(a.title), columnA: t(EVENT[0]), columnB: t(EVENT[1]), rows: a.rows }, { spacing: 'COMPACT' })),
      lists('auto-autres', 'Logistique, finance et gouvernance | Logistics, finance and governance | Ugavi, fedha na utawala', null, X.AUTOMATION_LISTS, SURFACE),
      s('limites', 'LEGAL_NOTICE', {
        title: t('La décision reste humaine | The decision stays human | Uamuzi hubaki kwa binadamu'),
        body: t('Ces analyses aident à prioriser les vérifications. Elles ne remplacent pas la décision du pharmacien, du professionnel habilité ou des autorités compétentes.\n\nUne recommandation peut être exécutée automatiquement lorsqu’elle est autorisée et sans risque disproportionné. Une opération sensible conserve ses étapes de validation. | These analyses help prioritise checks. They do not replace the decision of the pharmacist, the authorised professional or the competent authorities.\n\nA recommendation can run automatically when it is authorised and carries no disproportionate risk. A sensitive operation keeps its approval steps. | Uchambuzi huu husaidia kupanga ukaguzi. Hauchukui nafasi ya uamuzi wa mfamasia, mtaalamu aliyeidhinishwa au mamlaka husika.\n\nPendekezo linaweza kutekelezwa kiotomatiki linapoidhinishwa na bila hatari kubwa. Shughuli nyeti huhifadhi hatua zake za idhini.'),
      }, { spacing: 'COMPACT' }),
      cta('Posez vos questions au copilote | Put your questions to the copilot | Muulize Copilot maswali yako'),
    ],
  ),

  offers: page(
    'Offres | Offers | Ofa', 80,
    'Offres — Okapi Pharmacy | Offers — Okapi Pharmacy | Ofa — Okapi Pharmacy',
    'Lite, Professional, Business et Enterprise : des niveaux adaptés à votre métier, à vos volumes et à vos établissements. | Lite, Professional, Business and Enterprise: levels adapted to your trade, volumes and establishments. | Lite, Professional, Business na Enterprise: viwango vinavyolingana na kazi, wingi na taasisi zako.',
    null,
    [
      hero('Lite, Professional, Business, Enterprise | Lite, Professional, Business, Enterprise | Lite, Professional, Business, Enterprise', 'Une offre à la mesure de votre organisation | An offer that fits your organisation | Ofa inayolingana na shirika lako', 'Les niveaux suivent vos besoins, sans séparer les métiers : une pharmacie et un grossiste d’un même niveau n’ont pas les mêmes capacités. | Levels follow your needs without separating trades: a pharmacy and a wholesaler at the same level do not have the same capabilities. | Viwango hufuata mahitaji yako bila kutenganisha kazi: duka la dawa na muuzaji wa jumla wa kiwango kimoja hawana uwezo uleule.', { secondaryLink: CONTACT }),
      lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, X.OFFERS),
      s('tarif', 'VERTICAL_BENEFITS', { title: t('Ce qui détermine votre tarif | What determines your price | Kinachoamua bei yako'), lead: t('Votre tarif est confirmé dans une proposition. Les grands groupes peuvent bénéficier d’un accord adapté à leur périmètre. | Your price is confirmed in a proposal. Large groups can have an agreement adapted to their scope. | Bei yako huthibitishwa katika pendekezo. Vikundi vikubwa vinaweza kupata makubaliano yanayolingana na wigo wao.'), items: X.PRICE_DRIVERS }, SURFACE),
      table('demonstrations', 'Une démonstration sur votre métier | A demonstration on your trade | Onyesho kwa kazi yako', null, ['Vous êtes | You are | Wewe ni', 'Nous vous montrons | We show you | Tunakuonyesha'], X.DEMOS),
      cta('Parlons de votre organisation | Let’s talk about your organisation | Tuzungumzie shirika lako'),
    ],
  ),

  'getting-started': page(
    'Mise en place | Getting started | Kuanza', 90,
    'Mise en place — Okapi Pharmacy | Getting started — Okapi Pharmacy | Kuanza — Okapi Pharmacy',
    'Découverte, configuration, reprise des données, formation et accompagnement pour démarrer avec Okapi Pharmacy. | Discovery, configuration, data migration, training and support to start with Okapi Pharmacy. | Ugunduzi, usanidi, uhamishaji wa data, mafunzo na msaada kuanza na Okapi Pharmacy.',
    null,
    [
      hero('Mise en place | Getting started | Kuanza', 'Démarrer sur des données fiables, avec des équipes prêtes | Start on reliable data, with teams ready | Anza na data sahihi na timu zilizo tayari', 'Le déploiement suit votre activité, votre maturité et la complexité de vos opérations. | Deployment follows your activity, maturity and the complexity of your operations. | Uwekaji hufuata shughuli, ukomavu na ugumu wa kazi zako.', { primaryLink: CONTACT }),
      flow('etapes', 'Cinq étapes | Five steps | Hatua tano', 'De la première rencontre au suivi des premières opérations. | From the first meeting to follow-up of the first operations. | Kutoka mkutano wa kwanza hadi ufuatiliaji wa shughuli za kwanza.', X.ONBOARDING),
      lists('evolution', 'Une pharmacie aujourd’hui, un réseau demain | One pharmacy today, a network tomorrow | Duka moja leo, mtandao kesho', null, X.MULTISITE, SURFACE),
      s('responsabilite', 'LEGAL_NOTICE', {
        title: t('Responsabilité professionnelle | Professional responsibility | Wajibu wa kitaalamu'),
        body: t('Okapi Pharmacy est un logiciel de gestion. Il ne délivre pas de conseil médical et ne remplace pas le jugement professionnel du pharmacien.\n\nLes obligations réglementaires dépendent des pays, des licences et des activités exercées. L’aide à la conformité apportée par le produit n’est pas une certification réglementaire. | Okapi Pharmacy is management software. It does not give medical advice and does not replace the pharmacist’s professional judgement.\n\nRegulatory obligations depend on the country, the licences and the activities carried out. The compliance support provided by the product is not a regulatory certification. | Okapi Pharmacy ni programu ya usimamizi. Haitoi ushauri wa kitabibu wala haichukui nafasi ya uamuzi wa kitaalamu wa mfamasia.\n\nWajibu wa kisheria hutegemea nchi, leseni na shughuli zinazofanywa. Msaada wa uzingatiaji unaotolewa na bidhaa si cheti cha kisheria.'),
      }, { spacing: 'COMPACT' }),
      cta('Préparons votre démarrage | Let’s prepare your start | Tuandae mwanzo wako'),
    ],
  ),
});
