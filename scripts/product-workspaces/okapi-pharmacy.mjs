/**
 * Reference content of the Okapi Pharma workspace (vertical PHARMACY).
 *
 *   node scripts/product-workspaces/okapi-pharma.mjs
 *
 * Writes the working content through the real service and submits it for review. It never
 * approves nor publishes: that stays a human decision in the console. Texts come from the copy
 * already validated for Syntix Pharma; no price, figure, customer or certification is added.
 */
import { bootContext, LAB_ACTOR } from '../p7-lab/context.mjs';
import { CONTACT, cta, DEMO, item, L, link, section, seedWorkspace, workspaceService } from './seed.mjs';

const VERTICAL_CODE = 'PHARMACY';
const PRODUCT = 'Okapi Pharma';

const UNSPLASH = 'Licence Unsplash (photographie d’ambiance, voir public/media/home/README.md du site)';
const OWNER = 'Illustration du produit, reprise du site syntixpharma.com (propriété du produit)';
const MEDIA = [
  ['officine', '/media/home/industry-pharma.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Intérieur d’une pharmacie, rayons et comptoir', 'Pharmacy interior with shelves and counter'],
  ['capsules', '/media/atmosphere/pharmacy.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Gélules orange et blanches sorties de leur flacon', 'Orange and white capsules out of their bottle'],
  ['entrepot', '/media/home/logistics-aisles.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Rayonnages d’un entrepôt de distribution', 'Shelving of a distribution warehouse'],
  ['comptabilite', '/media/home/finance-close.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Documents comptables et calculatrice sur un bureau', 'Accounting documents and calculator on a desk'],
  ['stock', '/media/products/syntix-pharma/modules/inventory.webp', 'image/webp', 'ILLUSTRATION', OWNER, 'Illustration : boîtes et flacons contrôlés en stock', 'Illustration: boxes and bottles checked in stock'],
  ['comptoir', '/media/products/syntix-pharma/modules/point-of-sale.webp', 'image/webp', 'ILLUSTRATION', OWNER, 'Illustration : terminal de vente et croix de pharmacie', 'Illustration: sales terminal and pharmacy cross'],
  ['patients', '/media/products/syntix-pharma/modules/patients.webp', 'image/webp', 'ILLUSTRATION', OWNER, 'Illustration : fiche patient', 'Illustration: patient record'],
  ['approvisionnement', '/media/products/syntix-pharma/modules/supply-chain.webp', 'image/webp', 'ILLUSTRATION', OWNER, 'Illustration : circuit d’approvisionnement', 'Illustration: supply circuit'],
  ['analyse', '/media/products/syntix-pharma/modules/analytics.webp', 'image/webp', 'ILLUSTRATION', OWNER, 'Illustration : tableau d’analyse', 'Illustration: analytics board'],
];

const identity = (m) => ({
  displayName: PRODUCT,
  tagline: L(
    'La précision, du comptoir à la comptabilité',
    'Precision, from the counter to the accounts',
    'Usahihi, kutoka kaunta hadi hesabu',
  ),
  summary: L(
    'La plateforme de gestion des pharmacies, grossistes et distributeurs pharmaceutiques : produits, lots, achats, ventes et finance au même endroit.',
    'The management platform for pharmacies, pharmaceutical wholesalers and distributors: products, batches, purchasing, sales and finance in one place.',
    'Jukwaa la usimamizi kwa maduka ya dawa, wauzaji wa jumla na wasambazaji wa dawa — bidhaa, hifadhi, ununuzi, mauzo na fedha mahali pamoja.',
  ),
  palette: {
    canvas: '#ffffff',
    surface: '#edf6f1',
    ink: '#0c2b22',
    primary: '#0a7050',
    onPrimary: '#ffffff',
    accent: '#ff8a3d',
  },
  typography: 'EDITORIAL',
  corners: 'SOFT',
  pattern: 'GRID',
  logoMediaId: null,
  coverMediaId: m.officine,
});

// Markets are a commercial decision: left empty, the console shows it as missing.
const settings = { defaultLocale: 'fr', locales: ['fr', 'en', 'sw'], markets: [], salesModes: ['QUOTE'] };

const pages = (m) => ({
  home: {
    title: L('Okapi Pharma', 'Okapi Pharma', 'Okapi Pharma'),
    showInNav: true,
    navOrder: 0,
    seo: {
      title: L('Okapi Pharma — Logiciel de gestion pharmaceutique', 'Okapi Pharma — Pharmacy management software'),
      description: L(
        'Produits, lots, péremptions, achats, ventes et finance pour les pharmacies, grossistes et distributeurs pharmaceutiques.',
        'Products, batches, expiry dates, purchasing, sales and finance for pharmacies, wholesalers and pharmaceutical distributors.',
      ),
      noindex: false,
      imageMediaId: m.officine,
    },
    sections: [
      section(
        'ouverture',
        'SPLIT_HERO',
        {
          eyebrow: L('Pharmacie et distribution', 'Pharmacy and distribution', 'Famasia na usambazaji'),
          title: L(
            'Sachez ce que vous avez, ce qui périme et ce que vous gagnez',
            'Know what you have, what is expiring and what you earn',
            'Jua ulicho nacho, kinachoisha muda na unachopata',
          ),
          lead: L(
            'Du comptoir à la comptabilité, Okapi Pharma relie chaque lot, chaque commande et chaque vente.',
            'From the counter to the accounts, Okapi Pharma connects every batch, every order and every sale.',
            'Kutoka kaunta hadi hesabu, Okapi Pharma inaunganisha kila bechi, kila oda na kila mauzo.',
          ),
          media: m.officine,
          primaryLink: DEMO,
          secondaryLink: link('page:features', 'Voir les fonctionnalités', 'See the features'),
        },
        { layout: 'MEDIA_RIGHT', spacing: 'SPACIOUS' },
      ),
      section(
        'defis',
        'INDUSTRY_CHALLENGES',
        {
          title: L('Les pertes commencent là où le suivi s’arrête', 'Losses start where tracking stops'),
          items: [
            {
              challenge: L('Un stock compté à la main s’éloigne de la réalité', 'Stock counted by hand drifts from reality'),
              answer: L(
                'Le stock est suivi en temps réel par emplacement, avec la trace des lots et des mouvements.',
                'Stock is tracked in real time by location, with a trace of batches and movements.',
              ),
            },
            {
              challenge: L('Des péremptions repérées trop tard', 'Expiry dates noticed too late'),
              answer: L(
                'Les dates sont suivies à l’avance, pour vendre ou retourner les produits avant la perte.',
                'Dates are followed ahead of time, so products are sold or returned before they are lost.',
              ),
            },
            {
              challenge: L('Des achats décidés à l’intuition', 'Purchasing decided on intuition'),
              answer: L(
                'Commandes, réceptions et règlements fournisseurs partent du besoin réel en stock.',
                'Orders, receptions and supplier payments start from the real stock need.',
              ),
            },
            {
              challenge: L('Ventes et comptabilité séparées', 'Sales and accounting kept apart'),
              answer: L(
                'Chaque vente, achat et mouvement se retrouve dans vos écritures, jusqu’à la clôture.',
                'Every sale, purchase and movement is reflected in your records, up to period close.',
              ),
            },
          ],
        },
        { layout: 'PAIRS', tone: 'SURFACE' },
      ),
      section(
        'metiers',
        'AUDIENCES',
        {
          title: L('Un même socle, deux métiers bien distincts', 'One foundation, two distinct trades'),
          lead: L(
            'Une officine et un grossiste n’ont ni les mêmes gestes, ni les mêmes clients.',
            'A pharmacy and a wholesaler share neither the same daily work nor the same customers.',
          ),
          items: [
            item(
              'Officines et groupements',
              'Pharmacies and groups',
              'Vente au comptoir, tiers payant, péremptions, et vision consolidée lorsque vous avez plusieurs sites.',
              'Counter sales, third-party coverage, expiry dates, and a consolidated view when you run several sites.',
              { media: m.capsules, link: link('page:pharmacies', 'Espace officine', 'For pharmacies') },
            ),
            item(
              'Grossistes et distributeurs',
              'Wholesalers and distributors',
              'Larges assortiments, clients professionnels, entrepôts, préparation et livraison.',
              'Large assortments, professional customers, warehouses, preparation and delivery.',
              {
                media: m.entrepot,
                link: link('page:wholesale-distribution', 'Espace distribution', 'For distribution'),
              },
            ),
          ],
        },
        { layout: 'CARDS' },
      ),
      section(
        'domaines',
        'CAPABILITY_GRID',
        {
          title: L('Huit domaines qui se parlent', 'Eight domains that work together'),
          items: [
            item('Catalogue produits', 'Product catalogue', 'Produits, présentations, prix et fournisseurs dans un référentiel unique.', 'Products, presentations, prices and suppliers in one reference catalogue.'),
            item('Stocks et lots', 'Stock and batches', 'Stock par emplacement, avec traçabilité des lots et des mouvements.', 'Stock by location, with batch and movement traceability.'),
            item('Péremptions', 'Expiry dates', 'Des échéances suivies à l’avance plutôt que constatées.', 'Dates followed ahead of time rather than discovered.'),
            item('Achats et fournisseurs', 'Purchasing and suppliers', 'Du besoin à la réception, puis au règlement.', 'From need to reception, then payment.'),
            item('Vente au comptoir', 'Counter sales', 'Le point de vente pharmacie, assurances et tiers payant compris.', 'The pharmacy point of sale, including insurance and third-party coverage.'),
            item('Vente aux professionnels', 'Professional sales', 'Commandes, livraisons et facturation des clients professionnels.', 'Orders, deliveries and invoicing for professional customers.'),
            item('Comptabilité et finance', 'Accounting and finance', 'Les opérations reflétées dans les écritures, jusqu’à la clôture.', 'Operations reflected in the records, up to period close.'),
            item('Pilotage', 'Reporting', 'Marges, rotation, valeur du stock et performance par site.', 'Margins, rotation, stock value and performance by site.'),
          ],
        },
        { layout: 'INDEX', tone: 'SURFACE' },
      ),
      section('applications', 'APPLICATION_SHOWCASE', {
        title: L('Les applications du produit', 'The applications of the product'),
      }),
      section('tarifs', 'PRICING_TABLE', {
        title: L('Une offre établie sur votre activité', 'An offer built on your activity'),
        emptyText: L(
          'Votre offre et votre tarif sont confirmés dans une proposition établie selon votre activité, vos sites et vos équipes.',
          'Your offer and price are confirmed in a proposal based on your activity, your sites and your teams.',
        ),
        primaryLink: CONTACT,
      }),
      section(
        'faq',
        'FAQ',
        {
          title: L('Questions fréquentes', 'Frequently asked questions', 'Maswali ya mara kwa mara'),
          items: [
            {
              question: L('Okapi Pharma est-il une pharmacie ?', 'Is Okapi Pharma a pharmacy?', 'Je, Okapi Pharma ni duka la dawa?'),
              answer: L(
                'Non. C’est une plateforme logicielle. Elle ne vend pas de médicaments et ne remplace pas le jugement professionnel des pharmaciens.',
                'No. It is a software platform. It does not sell medicines and does not replace the professional judgement of pharmacists.',
                'Hapana. Ni jukwaa la programu. Haiuzi dawa na haichukui nafasi ya uamuzi wa kitaalamu wa wafamasia.',
              ),
            },
            {
              question: L('Quel lien avec Syntix Pharma ?', 'How does it relate to Syntix Pharma?'),
              answer: L(
                'Okapi Pharma est le nom du produit pharmaceutique d’Okapi Edge, auparavant présenté sous le nom Syntix Pharma.',
                'Okapi Pharma is the name of the pharmaceutical product of Okapi Edge, previously presented as Syntix Pharma.',
              ),
            },
            {
              question: L('Peut-on gérer plusieurs officines ou entrepôts ?', 'Can it handle several pharmacies or warehouses?'),
              answer: L(
                'Oui. Les organisations multi-sites disposent d’une vision consolidée et de pratiques cohérentes entre les sites.',
                'Yes. Multi-site organizations get a consolidated view and consistent practices across locations.',
              ),
            },
            {
              question: L('Peut-on reprendre nos données existantes ?', 'Can we bring our existing data?'),
              answer: L(
                'Oui. Lors de la mise en place, notre équipe planifie avec vous la reprise de vos produits, stocks et fournisseurs.',
                'Yes. During onboarding, our team plans with you the migration of your products, stock and suppliers.',
              ),
            },
          ],
        },
        { tone: 'SURFACE' },
      ),
      cta('Voyez Okapi Pharma sur vos propres cas', 'See Okapi Pharma on your own cases'),
    ],
  },

  pharmacies: {
    title: L('Officines', 'Pharmacies', 'Maduka ya dawa'),
    showInNav: true,
    navOrder: 10,
    seo: {
      title: L('Logiciel pour officines et groupements — Okapi Pharma', 'Software for pharmacies and groups — Okapi Pharma'),
      description: L(
        'Vente au comptoir, lots, péremptions et réapprovisionnement pour les officines indépendantes et les groupements.',
        'Counter sales, batches, expiry dates and replenishment for independent pharmacies and groups.',
      ),
      noindex: false,
      imageMediaId: m.capsules,
    },
    sections: [
      section(
        'ouverture',
        'IMMERSIVE_HERO',
        {
          eyebrow: L('Officines et groupements', 'Pharmacies and groups'),
          title: L('Le comptoir va vite. Le stock doit suivre.', 'The counter moves fast. Stock must keep up.'),
          lead: L(
            'Chaque vente met le stock à jour, chaque lot garde son identité, chaque échéance se voit venir.',
            'Every sale updates stock, every batch keeps its identity, every expiry date is seen coming.',
          ),
          media: m.officine,
          primaryLink: DEMO,
        },
        { layout: 'LEFT' },
      ),
      section('organisations', 'AUDIENCES', {
        title: L('Selon votre organisation', 'Depending on your organization'),
        items: [
          item('Officine indépendante', 'Independent pharmacy', 'Maîtriser le stock, les péremptions et les ventes du quotidien depuis un seul endroit.', 'Control stock, expiry dates and daily sales from one place.'),
          item('Officine multi-sites', 'Multi-site pharmacy', 'Comparer les stocks entre sites et transférer avec un responsable identifié.', 'Compare stock across sites and transfer with an identified owner.'),
          item('Groupement', 'Pharmacy group', 'Partager des pratiques cohérentes et suivre une activité consolidée, sans nier la réalité locale.', 'Share consistent practices and follow consolidated activity, without erasing local reality.'),
        ],
      }, { layout: 'ROWS' }),
      section(
        'parcours',
        'WORKFLOW_SHOWCASE',
        {
          title: L('Le parcours d’un lot, de la réception à la vente', 'The journey of a batch, from reception to sale'),
          steps: [
            item('Réception', 'Reception', 'Le lot et sa date de péremption sont enregistrés face à la commande.', 'The batch and its expiry date are recorded against the order.', { actor: L('Réception', 'Receiving') }),
            item('Mise en stock', 'Storage', 'Le disponible est suivi par établissement et par emplacement.', 'Availability is tracked by establishment and location.', { actor: L('Préparateur', 'Technician') }),
            item('Vente au comptoir', 'Counter sale', 'Les lots les plus proches de leur échéance passent en priorité.', 'Batches closest to their expiry date go first.', { actor: L('Pharmacien', 'Pharmacist') }),
            item('Traçabilité', 'Traceability', 'L’historique d’un lot se retrouve à la demande.', 'The history of a batch can be found on demand.', { actor: L('Responsable', 'Manager') }),
          ],
        },
        { layout: 'TIMELINE', tone: 'SURFACE' },
      ),
      section('benefices', 'PRODUCT_BENEFITS', {
        title: L('Ce que cela change au quotidien', 'What changes day to day'),
        items: [
          item('Moins de ruptures subies', 'Fewer unexpected shortages', 'Le besoin de réapprovisionnement part du stock réel.', 'Replenishment needs start from real stock.'),
          item('Moins de produits perdus', 'Fewer lost products', 'Les échéances proches sont visibles assez tôt pour agir.', 'Close dates are visible early enough to act.'),
          item('Une journée qui se clôture', 'A day that closes', 'Les ventes du comptoir rejoignent vos enregistrements financiers.', 'Counter sales join your financial records.'),
        ],
      }, { layout: 'GRID' }),
      cta('Parlons de votre officine', 'Let’s talk about your pharmacy'),
    ],
  },

  'wholesale-distribution': {
    title: L('Grossistes et distributeurs', 'Wholesale and distribution', 'Wauzaji wa jumla na wasambazaji'),
    showInNav: true,
    navOrder: 20,
    seo: {
      title: L('Logiciel pour grossistes pharmaceutiques — Okapi Pharma', 'Software for pharmaceutical wholesalers — Okapi Pharma'),
      description: L(
        'Assortiments, achats, entrepôts, clients professionnels et livraisons pour la distribution pharmaceutique.',
        'Assortments, purchasing, warehouses, professional customers and deliveries for pharmaceutical distribution.',
      ),
      noindex: false,
      imageMediaId: m.entrepot,
    },
    sections: [
      section(
        'ouverture',
        'SPLIT_HERO',
        {
          eyebrow: L('Gros et distribution', 'Wholesale and distribution'),
          title: L('De la commande fournisseur à la livraison client', 'From supplier order to customer delivery'),
          lead: L(
            'Un large assortiment, des clients professionnels, plusieurs entrepôts : une seule chaîne à tenir.',
            'A large assortment, professional customers, several warehouses: a single chain to hold together.',
          ),
          media: m.entrepot,
          primaryLink: DEMO,
        },
        { layout: 'MEDIA_LEFT', tone: 'INVERSE' },
      ),
      section('roles', 'CAPABILITY_GRID', {
        title: L('Au rythme de l’entrepôt', 'At the pace of the warehouse'),
        items: [
          item('Assortiment et prix', 'Assortment and prices', 'Produits, présentations, fournisseurs et prix tenus dans un seul catalogue.', 'Products, presentations, suppliers and prices held in one catalogue.'),
          item('Approvisionnement', 'Supply', 'Besoins, commandes, réceptions et rapprochement des documents fournisseurs.', 'Needs, orders, receptions and reconciliation of supplier documents.'),
          item('Commandes professionnelles', 'Professional orders', 'Prise de commande, livraison et facturation des clients professionnels.', 'Order taking, delivery and invoicing for professional customers.'),
          item('Lots par entrepôt', 'Batches by warehouse', 'L’identité du lot reste attachée aux réceptions, ventes et transferts.', 'Batch identity stays attached to receptions, sales and transfers.'),
        ],
      }, { layout: 'GRID' }),
      section(
        'parcours',
        'WORKFLOW_SHOWCASE',
        {
          title: L('Une commande, quatre responsabilités', 'One order, four responsibilities'),
          steps: [
            item('Commande client', 'Customer order', 'La commande est saisie avec les conditions du client.', 'The order is entered with the terms of the customer.', { actor: L('Commercial', 'Sales') }),
            item('Préparation', 'Preparation', 'Les lots sont affectés depuis l’entrepôt concerné.', 'Batches are allocated from the relevant warehouse.', { actor: L('Magasinier', 'Warehouse') }),
            item('Livraison', 'Delivery', 'La livraison est suivie jusqu’au client.', 'The delivery is followed up to the customer.', { actor: L('Livraison', 'Delivery') }),
            item('Facturation', 'Invoicing', 'La facture rejoint la comptabilité.', 'The invoice joins the accounts.', { actor: L('Comptabilité', 'Accounting') }),
          ],
        },
        { layout: 'STEPS', tone: 'SURFACE' },
      ),
      cta('Parlons de votre distribution', 'Let’s talk about your distribution'),
    ],
  },

  features: {
    title: L('Fonctionnalités', 'Features', 'Vipengele'),
    showInNav: true,
    navOrder: 30,
    seo: {
      title: L('Fonctionnalités — Okapi Pharma', 'Features — Okapi Pharma'),
      description: L(
        'Stocks et lots, comptoir, achats, suivi des patients et pilotage : le détail des fonctionnalités d’Okapi Pharma.',
        'Stock and batches, counter, purchasing, patient records and reporting: Okapi Pharma features in detail.',
      ),
      noindex: false,
      imageMediaId: null,
    },
    sections: [
      section('ouverture', 'EDITORIAL_HERO', {
        eyebrow: L('Fonctionnalités', 'Features'),
        title: L('Chaque geste laisse une trace utile', 'Every action leaves a useful trace'),
        lead: L(
          'Ce que vous enregistrez une fois sert au stock, aux achats, au comptoir et à la finance.',
          'What you record once serves stock, purchasing, the counter and finance.',
        ),
      }),
      section('detail', 'FEATURE_SHOWCASE', {
        title: L('Dans le détail', 'In detail'),
        items: [
          item('Stocks et lots', 'Stock and batches', 'Réception face aux documents d’achat, disponible par établissement, ajustements et recomptages attribués à un responsable.', 'Reception against purchase documents, availability by establishment, adjustments and recounts assigned to an owner.', { eyebrow: L('Maîtrise', 'Control'), media: m.stock }),
          item('Vente au comptoir', 'Counter sales', 'Une vente rapide, adaptée à la pharmacie, avec assurances et tiers payant.', 'A fast sale adapted to pharmacies, with insurance and third-party coverage.', { eyebrow: L('Service', 'Service'), media: m.comptoir }),
          item('Achats et fournisseurs', 'Purchasing and suppliers', 'Les besoins naissent du stock, les réceptions se font face aux commandes, les documents fournisseurs sont rapprochés.', 'Needs arise from stock, receptions are made against orders, supplier documents are reconciled.', { eyebrow: L('Approvisionnement', 'Supply'), media: m.approvisionnement }),
          item('Fichier patients', 'Patient records', 'L’historique utile au service est disponible au comptoir, pour les personnes autorisées.', 'The history useful to service is available at the counter, for authorized people.', { eyebrow: L('Relation', 'Relationship'), media: m.patients }),
          item('Pilotage', 'Reporting', 'Marges, rotation, valeur du stock et performance par site, produit et équipe.', 'Margins, rotation, stock value and performance by site, product and team.', { eyebrow: L('Décision', 'Decision'), media: m.analyse }),
        ],
      }, { layout: 'ALTERNATING' }),
      section(
        'finance',
        'PRODUCT_OVERVIEW',
        {
          title: L('La finance n’est pas un export de fin de mois', 'Finance is not a month-end export'),
          body: L(
            'Les ventes, achats et mouvements de stock se reflètent dans les enregistrements financiers au fil de l’activité. La clôture devient une vérification, pas une reconstitution.',
            'Sales, purchases and stock movements are reflected in the financial records as work happens. Closing becomes a check, not a reconstruction.',
          ),
          media: m.comptabilite,
        },
        { layout: 'COLUMNS', tone: 'SURFACE' },
      ),
      cta('Voir ces fonctionnalités en situation', 'See these features in context'),
    ],
  },

  'getting-started': {
    title: L('Mise en place', 'Getting started', 'Kuanza'),
    showInNav: true,
    navOrder: 40,
    seo: {
      title: L('Mise en place — Okapi Pharma', 'Getting started — Okapi Pharma'),
      description: L(
        'Cadrage, reprise des données, paramétrage et formation : les étapes pour démarrer avec Okapi Pharma.',
        'Scoping, data migration, configuration and training: the steps to start with Okapi Pharma.',
      ),
      noindex: false,
      imageMediaId: null,
    },
    sections: [
      section('ouverture', 'EDITORIAL_HERO', {
        eyebrow: L('Mise en place', 'Getting started'),
        title: L('Démarrer sur des données fiables', 'Start on reliable data'),
        primaryLink: CONTACT,
      }),
      section('etapes', 'WORKFLOW_SHOWCASE', {
        title: L('Les étapes', 'The steps'),
        steps: [
          item('Cadrage', 'Scoping', 'Votre activité, vos sites et vos équipes déterminent la configuration et la proposition.', 'Your activity, sites and teams determine the configuration and the proposal.'),
          item('Reprise des données', 'Data migration', 'Produits, stocks et fournisseurs sont préparés avec vous avant le démarrage.', 'Products, stock and suppliers are prepared with you before starting.'),
          item('Paramétrage', 'Configuration', 'Établissements, rôles et accès sont ouverts selon votre organisation.', 'Establishments, roles and access are opened according to your organization.'),
          item('Formation', 'Training', 'Les équipes sont formées sur leurs propres gestes métier.', 'Teams are trained on their own daily work.'),
        ],
      }, { layout: 'STEPS' }),
      section(
        'responsabilite',
        'LEGAL_NOTICE',
        {
          title: L('Responsabilité professionnelle', 'Professional responsibility'),
          body: L(
            'Okapi Pharma est un logiciel de gestion. Il ne délivre pas de conseil médical et ne remplace pas le jugement professionnel du pharmacien.\n\nL’établissement reste responsable du respect de la réglementation pharmaceutique et de la protection des données applicables dans son pays.',
            'Okapi Pharma is management software. It does not provide medical advice and does not replace the professional judgement of the pharmacist.\n\nThe establishment remains responsible for complying with the pharmaceutical and data protection regulations that apply in its country.',
          ),
        },
        { tone: 'SURFACE', spacing: 'COMPACT' },
      ),
    ],
  },
});

const app = await bootContext();
try {
  const service = await workspaceService(app);
  const { id, state } = await seedWorkspace(service, {
    verticalCode: VERTICAL_CODE,
    slug: 'okapi-pharma',
    media: MEDIA,
    content: (m) => ({ identity: identity(m), settings, pages: pages(m) }),
  });
  for (const r of state.readiness) console.log(`  ${r.status.padEnd(8)} ${r.label}: ${r.reasons.join(' ; ')}`);
  if (process.argv.includes('--preview')) {
    const { token } = await service.createPreview(id, 24, LAB_ACTOR);
    console.log(`PREVIEW ${token}`);
  }
} finally {
  await app.close();
}
