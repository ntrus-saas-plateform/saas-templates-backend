/**
 * Okapi General Commerce: every public page of the product, from « Dossier 04 — Okapi General Commerce ».
 * Pure data: the seed writes it to the workspace, the export gives it to the public site.
 * No price, figure, customer or certification is added.
 */
import { CONTACT, cta, DEMO, go, it, page, row, s, t, withOpenings } from '../dsl.mjs';
import { BUSINESSES, DOMAIN_FAMILIES, PROFILES } from './domains.mjs';
import * as X from './experience.mjs';
import * as O from './operations.mjs';
import * as T from './trade.mjs';

export const VERTICAL_CODE = 'GENERAL_COMMERCE';
export const SLUG = 'okapi-general-commerce';

const UNSPLASH = 'Licence Unsplash (photographie d’ambiance, voir public/media/home/README.md du site)';
const GENERATED = 'Visuel Okapi Edge généré par IA pour le site (voir docs/visuels-a-generer.md du site)';
/** [code, url, type, origin, rights, fr, en, sw] */
export const MEDIA = [
  ['entrepot', '/media/atmosphere/logistics.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Entrepôt rempli de marchandises prêtes à partir', 'Warehouse full of goods ready to leave', 'Ghala lililojaa bidhaa tayari kuondoka'],
  ['allees', '/media/home/logistics-aisles.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Cartons et bacs rangés dans les allées d’un entrepôt', 'Cartons and bins stored along warehouse aisles', 'Katoni na masanduku kwenye njia za ghala'],
  ['magasin', '/media/home/industry-retail.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Magasin avec ses rayons et sa table de présentation', 'Store with its shelves and display table', 'Duka lenye rafu na meza ya maonyesho'],
  ['rayons', '/media/home/retail-shelves.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Produits variés présentés sur les étagères d’un magasin', 'Varied products displayed on store shelves', 'Bidhaa mbalimbali kwenye rafu za duka'],
  ['boutique', '/media/atmosphere/retail.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Panneau « ouvert » sur la porte d’une boutique', '“Open” sign on a shop door', 'Kibao cha “wazi” kwenye mlango wa duka'],
  ['magasinier', '/media/people/responsable-entrepot.webp', 'image/webp', 'PHOTO', GENERATED, 'Responsable d’entrepôt avec un lecteur de codes-barres', 'Warehouse manager holding a barcode scanner', 'Msimamizi wa ghala akiwa na kisomaji cha msimbopau'],
  ['terrain', '/media/people/app-operations.webp', 'image/webp', 'PHOTO', GENERATED, 'Deux collègues consultent une tablette sur le terrain', 'Two colleagues checking a tablet in the field', 'Wafanyakazi wawili wakitazama kompyuta kibao'],
  ['comptes', '/media/home/finance-close.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Factures, stylo et calculatrice pendant une clôture', 'Invoices, pen and calculator during a closing', 'Ankara, kalamu na kikokotoo wakati wa kufunga hesabu'],
  ['caisse', '/media/people/app-pos.webp', 'image/webp', 'PHOTO', GENERATED, 'Encaissement au comptoir sur un terminal de vente', 'Taking payment at the counter on a point of sale', 'Malipo kwenye kaunta kwa mashine ya mauzo'],
  ['analyse', '/media/intelligence/intelligence-pilotage.webp', 'image/webp', 'PHOTO', GENERATED, 'Dirigeante devant ses analyses et ses prévisions', 'Business leader in front of analyses and forecasts', 'Kiongozi mbele ya uchambuzi na utabiri wake'],
  ['groupe', '/media/people/dirigeant-equipe.webp', 'image/webp', 'PHOTO', GENERATED, 'Dirigeant entouré de son équipe au bureau', 'Business leader with the team at the office', 'Kiongozi akiwa na timu yake ofisini'],
  ['commercante', '/media/people/dirigeante-boutique.webp', 'image/webp', 'PHOTO', GENERATED, 'Commerçante souriante dans sa boutique', 'Smiling shop owner in the shop', 'Mfanyabiashara mwenye tabasamu dukani'],
  ['atelier', '/media/industry/services.webp', 'image/webp', 'PHOTO', GENERATED, 'Équipe réunie autour de documents de travail', 'Team gathered around working documents', 'Timu ikijadili nyaraka za kazi'],
];

export const identity = (m) => ({
  displayName: 'Okapi General Commerce',
  tagline: t('Acheter avec précision. Stocker intelligemment. Vendre efficacement. | Buy precisely. Store wisely. Sell efficiently. | Nunua kwa usahihi. Hifadhi kwa busara. Uza kwa ufanisi.'),
  summary: t('La gestion du commerce général, du négoce, du gros et de la distribution : catalogue, achats, stocks, vente au détail et en gros, crédit client, livraisons et marges. | Management for general commerce, trading, wholesale and distribution: catalogue, purchasing, stock, retail and wholesale sales, customer credit, deliveries and margins. | Usimamizi wa biashara ya jumla na rejareja na usambazaji: orodha, ununuzi, hifadhi, mauzo, mkopo wa wateja, uwasilishaji na faida.'),
  palette: { canvas: '#ffffff', surface: '#f1f4f9', ink: '#0f1c30', primary: '#1e4072', onPrimary: '#ffffff', accent: '#f0a83c' },
  typography: 'MODERN',
  corners: 'ROUND',
  pattern: 'DOTS',
  logoMediaId: null,
  coverMediaId: m.entrepot,
});
// Markets are a commercial decision: left empty, the console shows it as missing.
export const settings = { defaultLocale: 'fr', locales: ['fr', 'en', 'sw'], markets: [], salesModes: ['QUOTE'] };

const lists = (id, title, lead, groups, look = {}) =>
  s(id, 'DETAIL_LISTS', { title: t(title), ...(lead ? { lead: t(lead) } : {}), groups }, { layout: 'CARDS', ...look });
const table = (id, title, lead, [a, b, c], rows, look = {}) =>
  s(id, 'REFERENCE_TABLE', { title: t(title), ...(lead ? { lead: t(lead) } : {}), columnA: t(a), columnB: t(b), ...(c ? { columnC: t(c) } : {}), rows }, look);
const flow = (id, title, lead, steps, look = {}) =>
  s(id, 'WORKFLOW_SHOWCASE', { title: t(title), lead: t(lead), steps }, { layout: 'STEPS', ...look });
const hero = (eyebrow, title, lead, extra = {}) =>
  s('ouverture', 'EDITORIAL_HERO', { eyebrow: t(eyebrow), title: t(title), lead: t(lead), primaryLink: DEMO, ...extra });
const SURFACE = { tone: 'SURFACE' };

/** The photograph each page opens on. */
const OPENINGS = {
  businesses: ['magasin', 'IMMERSIVE_HERO'],
  trade: ['allees', 'IMMERSIVE_HERO'],
  features: ['rayons', 'IMMERSIVE_HERO'],
  workflows: ['magasinier'],
  management: ['comptes'],
  roles: ['terrain'],
  applications: ['caisse'],
  intelligence: ['analyse'],
  'multi-site': ['groupe'],
  offers: ['commercante'],
  'getting-started': ['atelier'],
};

export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const NAME = 'Okapi General Commerce';
/** « Subject — Okapi General Commerce » in the three languages. */
const seo = (text) => text.split('|').map((x) => `${x.trim()} — ${NAME}`).join(' | ');

const sheets = (m) => ({
  home: page(
    `${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Gestion du commerce et du gros | ${NAME} — Retail and wholesale management | ${NAME} — Usimamizi wa rejareja na jumla`,
    'Détail, gros, négoce et distribution dans une même gestion : achats, stocks, tarifs, crédit client, livraisons et marges. | Retail, wholesale, trading and distribution in one system: purchasing, stock, prices, customer credit, deliveries and margins. | Rejareja, jumla na usambazaji katika mfumo mmoja: ununuzi, hifadhi, bei, mkopo wa wateja, uwasilishaji na faida.',
    m.entrepot,
    [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Magasins, grossistes, négociants, distributeurs | Stores, wholesalers, traders, distributors | Maduka, wauzaji wa jumla, wasambazaji'),
        title: t('De la palette à l’unité, rien ne se perd | From the pallet to the unit, nothing gets lost | Kutoka paleti hadi kipande, hakuna kinachopotea'),
        lead: t('Suivez chaque marchandise de l’achat à l’encaissement, au détail comme en gros, et sachez ce que vous gagnez réellement. | Follow all goods from purchase to payment, retail and wholesale alike, and know what you really earn. | Fuatilia kila bidhaa kutoka ununuzi hadi malipo, rejareja na jumla, na ujue unachopata kweli.'),
        media: m.entrepot,
        primaryLink: DEMO,
        secondaryLink: go('page:trade', 'Découvrir le gros et le négoce | Discover wholesale and trading | Gundua biashara ya jumla'),
      }, { spacing: 'SPACIOUS' }),
      s('metiers', 'AUDIENCES', {
        title: t('Un commerce de quartier et un distributeur n’ont pas la même journée | A corner shop and a distributor do not have the same day | Duka la mtaa na msambazaji hawana siku sawa'),
        lead: t('Le produit s’adapte à votre façon d’acheter, de stocker et de vendre. | The product adapts to how you buy, store and sell. | Bidhaa hufuata namna unavyonunua, kuhifadhi na kuuza.'),
        items: [
          it('Commerces de proximité | Local shops | Maduka ya jirani', 'Une caisse rapide, des rayons garnis et des achats au bon moment. | A fast till, full shelves and well-timed purchases. | Kaunta ya haraka, rafu zilizojaa na ununuzi kwa wakati.', { link: go('page:businesses', 'Proximité | Local shops | Maduka ya jirani') }),
          it('Magasins généralistes | General stores | Maduka ya bidhaa mchanganyiko', 'Un catalogue large qui reste clair, avec des marges connues. | A wide catalogue that stays clear, with known margins. | Orodha pana inayobaki wazi, yenye faida inayojulikana.', { link: go('page:features', 'Catalogue | Catalogue | Orodha') }),
          it('Grossistes et négociants | Wholesalers and traders | Wauzaji wa jumla', 'Tarifs par volume, crédit client et commandes de plusieurs palettes. | Volume prices, customer credit and multi-pallet orders. | Bei kwa kiasi, mkopo wa wateja na oda za paleti nyingi.', { link: go('page:trade', 'Gros et négoce | Wholesale | Jumla') }),
          it('Distributeurs et importateurs | Distributors and importers | Wasambazaji na waagizaji', 'Du conteneur au revendeur, avec le coût réel de chaque produit. | From container to reseller, with the actual cost of each product. | Kutoka kontena hadi muuzaji, na gharama halisi ya kila bidhaa.', { link: go('page:trade', 'Import et distribution | Import and distribution | Uagizaji na usambazaji') }),
          it('Groupes et réseaux | Groups and networks | Vikundi na mitandao', 'Plusieurs magasins et dépôts, une politique commerciale. | Several stores and depots, one commercial policy. | Maduka na depo nyingi, sera moja ya biashara.', { link: go('page:multi-site', 'Multisite | Multi-site | Matawi mengi') }),
        ],
      }, { layout: 'ROWS' }),
      s('defis', 'INDUSTRY_CHALLENGES', {
        title: t('Vendre beaucoup ne suffit pas | Selling a lot is not enough | Kuuza sana hakutoshi'),
        items: [
          ['Le même produit existe trois fois dans les fichiers | The same product appears three times in the files | Bidhaa ileile ipo mara tatu kwenye faili', 'Une fiche unique, avec ses variantes, ses unités et ses codes-barres. | A single sheet, with its variants, units and barcodes. | Maelezo mamoja, na aina, vizio na misimbopau yake.'],
          ['Le stock affiché n’est pas celui de l’étagère | The stock shown is not the stock on the shelf | Hifadhi inayoonyeshwa si ile ya rafu', 'Disponible, réservé, en transit ou bloqué : chaque quantité a un lieu et un état. | Available, reserved, in transit or blocked: every quantity has a place and a status. | Inayopatikana, iliyohifadhiwa, njiani au iliyozuiwa: kila kiasi kina mahali na hali.'],
          ['Le chiffre d’affaires monte, l’argent manque | Revenue rises, cash is short | Mapato yanaongezeka, fedha hazitoshi', 'La marge tient compte du coût réel, des remises, des pertes et des livraisons. | Margin takes in actual cost, discounts, losses and deliveries. | Faida huzingatia gharama halisi, punguzo, upotevu na uwasilishaji.'],
          ['Chaque client professionnel a son prix, dans la tête du vendeur | Every business customer has a price, in the seller’s head | Kila mteja wa biashara ana bei, kichwani mwa muuzaji', 'Tarifs, remises et échéances sont rattachés au compte client. | Prices, discounts and due dates are attached to the customer account. | Bei, punguzo na tarehe huambatishwa kwenye akaunti ya mteja.'],
          ['Le crédit s’accorde vite et se récupère lentement | Credit is given quickly and recovered slowly | Mkopo hutolewa haraka na hurudi polepole', 'Plafond, retard et relance sont visibles avant la prochaine vente. | Limit, delay and reminder are visible before the next sale. | Kikomo, ucheleweshaji na kikumbusho huonekana kabla ya mauzo yanayofuata.'],
          ['Achats, caisse et livraisons ne se parlent pas | Purchasing, till and deliveries do not talk | Ununuzi, kaunta na uwasilishaji havizungumzi', 'Une transaction se suit d’une étape à l’autre, avec son historique. | A transaction is followed from step to step, with its history. | Muamala hufuatiliwa hatua kwa hatua, na historia yake.'],
        ].map(([c, a]) => ({ challenge: t(c), answer: t(a) })),
      }, { ...SURFACE, layout: 'PAIRS' }),
      s('valeur', 'FEATURE_SHOWCASE', {
        title: t('Un seul stock pour toutes vos façons de vendre | One stock for every way you sell | Hifadhi moja kwa kila namna unavyouza'),
        items: [
          it('Au détail | Retail | Rejareja', 'Scanner, encaisser, remettre le reçu. Le stock baisse au même instant. | Scan, take payment, give the receipt. Stock drops at the same moment. | Skani, pokea malipo, toa risiti. Hifadhi hupungua papo hapo.', { media: m.boutique }),
          it('En gros | Wholesale | Jumla', 'Le tarif du client, son plafond et le stock du dépôt sont réunis avant la validation. | The customer’s price, limit and depot stock come together before approval. | Bei ya mteja, kikomo na hifadhi ya depo hukutana kabla ya idhini.', { media: m.allees }),
          it('Sur commande | On order | Kwa oda', 'Ce qui n’est pas en rayon se propose, se réserve et se livre. | What is not on the shelf is offered, reserved and delivered. | Kisicho rafuni hupendekezwa, huhifadhiwa na huwasilishwa.', { media: m.magasin }),
        ],
      }, { layout: 'ALTERNATING' }),
      table('perimetre', `Tout le périmètre d’${NAME} | The full scope of ${NAME} | Wigo kamili wa ${NAME}`, null, ['Domaine | Domain | Eneo', 'Ce qui est couvert | What is covered | Kinachojumuishwa'], [
        row('Catalogue | Catalogue | Orodha ya bidhaa', 'Fiches, variantes, codes-barres, unités et conditionnements | Sheets, variants, barcodes, units and packaging | Maelezo, aina, misimbopau, vizio na vifungashio'),
        row('Achats et fournisseurs | Purchasing and suppliers | Ununuzi na wasambazaji', 'Demandes, devis, commandes, réceptions, factures et accords | Requests, quotes, orders, receipts, invoices and agreements | Maombi, nukuu, oda, mapokezi, ankara na makubaliano'),
        row('Stocks et entrepôts | Stock and warehouses | Hifadhi na maghala', 'Emplacements, états, mouvements, inventaires et réapprovisionnement | Locations, statuses, movements, counts and replenishment | Maeneo, hali, mienendo, hesabu na ujazaji'),
        row('Ventes | Sales | Mauzo', 'Détail, demi-gros, gros, commande et tous les canaux | Retail, semi-wholesale, wholesale, on order and every channel | Rejareja, nusu jumla, jumla, oda na njia zote'),
        row('Prix et promotions | Prices and promotions | Bei na promosheni', 'Tarifs clients, volumes, contrats, remises et marge minimale | Customer prices, volumes, contracts, discounts and minimum margin | Bei za wateja, kiasi, mikataba, punguzo na faida ya chini'),
        row('Clients et crédit | Customers and credit | Wateja na mkopo', 'Particuliers, professionnels, plafonds, échéances et relances | Individuals, businesses, limits, due dates and reminders | Binafsi, biashara, vikomo, tarehe na vikumbusho'),
        row('Préparation et livraison | Preparation and delivery | Maandalizi na uwasilishaji', 'Prélèvement, colis, tournées, preuves et retours | Picking, parcels, rounds, proofs and returns | Kukusanya, vifurushi, safari, uthibitisho na marejesho'),
        row('Caisse et finance | Till and finance | Kaunta na fedha', 'Paiements, clôtures, créances, dettes, trésorerie et marges | Payments, closings, receivables, payables, cash and margins | Malipo, ufungaji, madai, madeni, fedha na faida'),
        row('Équipes et sites | Teams and sites | Timu na matawi', 'Responsabilités, objectifs, magasins, dépôts et transferts | Responsibilities, targets, stores, depots and transfers | Majukumu, malengo, maduka, depo na uhamisho'),
        row('Intelligence et automatisation | Intelligence and automation | Intelligence na otomatiki', 'Prévisions, copilote, anomalies, relances et alertes | Forecasts, copilot, anomalies, reminders and alerts | Utabiri, copilot, kasoro, vikumbusho na tahadhari'),
      ], SURFACE),
      cta('Maîtrisez chaque marchandise, chaque transaction, chaque opportunité | Master all goods, every transaction, every opportunity | Simamia kila bidhaa, kila muamala, kila fursa'),
    ],
  ),

  businesses: page(
    'Commerces | Businesses | Biashara', 10,
    seo('Commerces accompagnés | Businesses we serve | Biashara tunazohudumia'),
    'Commerces de proximité, magasins généralistes, grossistes, négociants, distributeurs, importateurs et groupes. | Local shops, general stores, wholesalers, traders, distributors, importers and groups. | Maduka ya jirani, ya bidhaa mchanganyiko, wauzaji wa jumla, wasambazaji, waagizaji na vikundi.',
    m.magasin,
    [
      hero('Six façons de faire du commerce | Six ways to trade | Namna sita za kufanya biashara', 'Votre commerce a sa logique. Okapi la suit. | Your business has its own logic. Okapi follows it. | Biashara yako ina mantiki yake. Okapi huifuata.', 'Acheter et vendre de tout ne se gère pas partout de la même manière. | Buying and selling a bit of everything is not managed the same way everywhere. | Kununua na kuuza kila kitu hakusimamiwi sawa kila mahali.'),
      lists('modeles', 'Les entreprises accompagnées | The businesses we serve | Biashara tunazohudumia', null, BUSINESSES),
      table('profils', 'Votre priorité, selon votre profil | Your priority, by profile | Kipaumbele chako, kwa wasifu', null, ['Vous êtes | You are | Wewe ni', 'Votre besoin principal | Your main need | Hitaji lako kuu'], PROFILES, SURFACE),
      cta('Racontez-nous votre commerce | Tell us about your business | Tuambie kuhusu biashara yako'),
    ],
  ),

  trade: page(
    'Gros et négoce | Wholesale | Jumla', 15,
    seo('Gros, négoce et distribution | Wholesale, trading and distribution | Jumla na usambazaji'),
    'Conditionnements, tarifs par volume, crédit client, coût réel d’importation, préparation de commandes et tournées. | Packaging units, volume prices, customer credit, actual import cost, order preparation and rounds. | Vifungashio, bei kwa kiasi, mkopo wa wateja, gharama halisi ya uagizaji, maandalizi ya oda na safari.',
    m.allees,
    [
      hero('Volumes, tarifs, crédit, import | Volumes, prices, credit, import | Kiasi, bei, mkopo, uagizaji', 'Achetez en palettes, vendez en cartons, comptez à l’unité | Buy in pallets, sell in cartons, count in units | Nunua kwa paleti, uza kwa katoni, hesabu kwa kipande', 'Le gros a ses prix, ses clients et ses risques. Okapi les traite comme un métier à part entière. | Wholesale has its prices, customers and risks. Okapi treats it as a trade in its own right. | Jumla ina bei, wateja na hatari zake. Okapi huichukulia kama kazi kamili.'),
      table('unites', 'Un produit, quatre conditionnements | One product, four packagings | Bidhaa moja, vifungashio vinne', 'Exemple de conversion : quel que soit le format vendu, le stock reste le même. | Conversion example: whatever format is sold, stock stays the same. | Mfano wa ubadilishaji: kwa ukubwa wowote unaouzwa, hifadhi ni ileile.', ['Format | Format | Ukubwa', 'Contenu | Contents | Yaliyomo', 'Usage courant | Common use | Matumizi ya kawaida'], T.UNITS),
      lists('domaines', 'Ce que le gros exige | What wholesale demands | Kinachohitajika kwa jumla', null, T.TRADE_DOMAINS, SURFACE),
      flow('vente', 'Une vente en gros, du client au solde | A wholesale sale, from customer to balance | Mauzo ya jumla, kutoka mteja hadi salio', 'Quatorze étapes, et le crédit vérifié avant que la marchandise ne parte. | Fourteen steps, with credit checked before the goods leave. | Hatua kumi na nne, mkopo hukaguliwa kabla ya bidhaa kuondoka.', T.WHOLESALE),
      table('import', 'Le vrai coût d’un produit importé | The real cost of an imported product | Gharama halisi ya bidhaa iliyoagizwa', 'Le prix du fournisseur n’est que le début. | The supplier’s price is only the beginning. | Bei ya msambazaji ni mwanzo tu.', ['Élément | Item | Kipengele', 'Ce qu’il représente | What it covers | Kinachowakilisha'], T.LANDED_COST, SURFACE),
      flow('commande', 'La vente sur commande | Selling on order | Kuuza kwa oda', 'Pour ce qui n’est pas disponible tout de suite. | For what is not available right away. | Kwa kisichopatikana mara moja.', T.ON_ORDER),
      cta('Testez une vraie commande de gros avec nous | Test a real wholesale order with us | Jaribu oda halisi ya jumla nasi'),
    ],
  ),

  features: page(
    'Fonctionnalités | Features | Vipengele', 20,
    seo('Fonctionnalités | Features | Vipengele'),
    'Catalogue, achats, fournisseurs, stocks, entrepôts, ventes, clients, retours, caisse, finance, équipes et établissements. | Catalogue, purchasing, suppliers, stock, warehouses, sales, customers, returns, till, finance, teams and locations. | Orodha, ununuzi, wasambazaji, hifadhi, maghala, mauzo, wateja, marejesho, kaunta, fedha, timu na matawi.',
    m.rayons,
    [
      hero('Du fournisseur au client | From supplier to customer | Kutoka msambazaji hadi mteja', 'Chaque domaine connaît le travail du précédent | Each area knows the work of the one before | Kila eneo linajua kazi ya lililotangulia', 'Ce qui est acheté se retrouve en stock, ce qui est vendu en sort, et la finance suit. | What is bought appears in stock, what is sold leaves it, and finance follows. | Kinachonunuliwa huingia hifadhini, kinachouzwa hutoka, na fedha hufuata.', { secondaryLink: go('page:trade', 'Le gros et le négoce en détail | Wholesale in detail | Jumla kwa undani') }),
      ...DOMAIN_FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { layout: 'ACCORDION', tone: i % 2 ? 'SURFACE' : 'CANVAS' })),
      cta('Choisissez ce qui sert votre commerce | Choose what serves your business | Chagua kinachofaa biashara yako'),
    ],
  ),

  workflows: page(
    'Parcours métier | Workflows | Michakato', 30,
    seo('Parcours métier | Workflows | Michakato'),
    'Approvisionnement, vente au détail, transfert entre sites, livraison, retours et gestion des exceptions. | Supply, retail sale, transfer between sites, delivery, returns and exception handling. | Ugavi, mauzo ya rejareja, uhamisho kati ya matawi, uwasilishaji, marejesho na hali za kipekee.',
    m.magasinier,
    [
      hero('Du besoin à l’encaissement | From need to payment | Kutoka hitaji hadi malipo', 'On sait toujours qui fait la suite | You always know who does what next | Daima unajua nani anafuata', 'Chaque opération avance par étapes, avec un statut et un responsable. | Every operation moves in steps, with a status and an owner. | Kila shughuli huenda kwa hatua, na hali na mhusika.', { secondaryLink: go('page:trade', 'La vente en gros | The wholesale sale | Mauzo ya jumla') }),
      flow('approvisionnement', 'S’approvisionner | Getting supplies | Kupata bidhaa', 'Quatorze étapes, des retards aux réceptions partielles. | Fourteen steps, including delays and partial receipts. | Hatua kumi na nne, pamoja na ucheleweshaji na mapokezi ya sehemu.', O.SUPPLY),
      flow('detail', 'Vendre au détail | Selling retail | Kuuza rejareja', 'Dix étapes que le client ne remarque pas. | Ten steps the customer never notices. | Hatua kumi ambazo mteja hazioni.', O.RETAIL_SALE, SURFACE),
      flow('transfert', 'Transférer entre deux sites | Transferring between two sites | Kuhamisha kati ya matawi', 'La marchandise ne disparaît pas pendant le trajet. | Goods do not vanish on the way. | Bidhaa hazipotei njiani.', O.TRANSFER),
      flow('livraison', 'Livrer | Delivering | Kuwasilisha', 'Du quai de l’entrepôt à la confirmation du client. | From the warehouse dock to the customer’s confirmation. | Kutoka ghalani hadi uthibitisho wa mteja.', O.DELIVERY, SURFACE),
      flow('retour', 'Traiter un retour | Handling a return | Kushughulikia rejesho', 'Une décision sur le produit, une autre sur l’argent. | One decision on the product, another on the money. | Uamuzi mmoja kwa bidhaa, mwingine kwa fedha.', O.RETURNS),
      table('exceptions', 'Quand ça ne se passe pas comme prévu | When things do not go as planned | Mambo yanapokwenda tofauti', 'Une alerte, une justification, puis un accord ou un refus. | An alert, a justification, then approval or refusal. | Tahadhari, maelezo, kisha idhini au kukataa.', ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], O.EXCEPTIONS, SURFACE),
      cta('Suivons ensemble une de vos commandes | Let’s follow one of your orders together | Tufuatilie pamoja moja ya oda zako'),
    ],
  ),

  management: page(
    'Pilotage | Management | Usimamizi', 40,
    seo('Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria'),
    'Sept tableaux de bord, quatorze indicateurs, des rapports par domaine et le contrôle interne. | Seven dashboards, fourteen indicators, reports by area and internal control. | Dashibodi saba, viashiria kumi na vinne, ripoti kwa eneo na udhibiti wa ndani.',
    m.comptes,
    [
      hero('Des chiffres qui se tiennent | Figures that hold together | Takwimu zinazolingana', 'Vendu, encaissé, gagné : trois chiffres différents | Sold, collected, earned: three different figures | Kilichouzwa, kilichopokelewa, faida: takwimu tatu tofauti', 'Le pilotage part des opérations réelles, pas d’un tableau refait en fin de mois. | Management starts from actual operations, not from a sheet redone at month end. | Usimamizi huanza na shughuli halisi, si jedwali la mwisho wa mwezi.'),
      lists('tableaux', 'Sept tableaux de bord | Seven dashboards | Dashibodi saba', null, O.DASHBOARDS),
      table('indicateurs', 'Quatorze indicateurs, et leur raison d’être | Fourteen indicators, and why they matter | Viashiria kumi na vinne, na sababu yake', null, ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], O.KPIS, SURFACE),
      lists('rapports', 'Les rapports | Reports | Ripoti', null, O.REPORTS, { layout: 'COLUMNS' }),
      lists('controle', 'Ce que vous gardez sous contrôle | What you keep under control | Unachodhibiti', null, O.CONTROLS, SURFACE),
      cta('Regardons vos marges de près | Let’s look closely at your margins | Tuangalie faida yako kwa karibu'),
    ],
  ),

  roles: page(
    'Par métier | By role | Kwa kazi', 50,
    seo('Une interface par métier | An interface per role | Skrini kwa kila kazi'),
    'Direction, commercial, acheteur, entrepôt, caisse, grossiste et finance : chacun son écran. | Management, sales, buyer, warehouse, till, wholesaler and finance: a screen for each. | Uongozi, mauzo, mnunuzi, ghala, kaunta, jumla na fedha: kila mmoja na skrini yake.',
    m.terrain,
    [
      hero('Sept métiers, sept écrans | Seven roles, seven screens | Kazi saba, skrini saba', 'La caisse va vite. L’acheteur compare. Le dirigeant tranche. | The till moves fast. The buyer compares. The manager decides. | Kaunta huenda haraka. Mnunuzi hulinganisha. Kiongozi huamua.', 'Personne ne parcourt les menus des autres pour faire son travail. | No one goes through other people’s menus to do their job. | Hakuna anayepitia menyu za wengine ili kufanya kazi yake.'),
      lists('metiers', 'Ce que chacun retrouve | What each person finds | Kile kila mmoja anachopata', null, O.ROLES),
      s('ergonomie', 'VERTICAL_BENEFITS', {
        title: t('La même logique sur chaque écran | The same logic on every screen | Mantiki ileile kwenye kila skrini'),
        items: [
          it('Vite compris | Quickly understood | Inaeleweka haraka', 'Des gestes simples et peu de saisie, surtout à l’entrepôt. | Simple gestures and little typing, above all in the warehouse. | Hatua rahisi na uandishi mdogo, hasa ghalani.'),
          it('Le code-barres partout | Barcodes everywhere | Msimbopau kila mahali', 'En réception, en inventaire, en préparation et en caisse. | When receiving, counting, picking and at the till. | Kupokea, kuhesabu, kukusanya na kwenye kaunta.'),
          it('Cohérent sur tous les postes | Consistent on every device | Sawa kwenye vifaa vyote', 'Web, Desktop, POS et mobile gardent les mêmes repères. | Web, Desktop, POS and mobile keep the same landmarks. | Web, Desktop, POS na simu zina alama zilezile.'),
          it('Seul ou à plusieurs | Alone or as a team | Peke yako au timu', 'Le commerçant qui fait tout et le groupe organisé y trouvent leur place. | The shopkeeper who does everything and the organised group both fit in. | Mfanyabiashara anayefanya yote na kikundi vyote vinafaa.'),
        ],
      }, SURFACE),
      cta('Faites essayer l’écran à vos équipes | Let your teams try the screen | Waache timu zako wajaribu skrini'),
    ],
  ),

  applications: page(
    'Applications | Applications | Programu', 60,
    seo('Applications et mobilité | Applications and mobility | Programu na simu'),
    'Web, POS, Operations, Desktop, portail clients et partenaires, et sept applications mobiles, de l’entrepôt à la livraison. | Web, POS, Operations, Desktop, customer and partner portal, and seven mobile apps, from warehouse to delivery. | Web, POS, Operations, Desktop, lango la wateja na washirika, na programu saba za simu.',
    m.caisse,
    [
      hero('Web, POS, Desktop, mobile | Web, POS, Desktop, mobile | Web, POS, Desktop, simu', 'Au comptoir, au dépôt, sur la route | At the counter, in the depot, on the road | Kaunta, depo, barabarani', 'Chaque application a un rôle précis et partage les mêmes données. | Each application has a precise role and shares the same data. | Kila programu ina jukumu lake na hushiriki data ileile.'),
      lists('applications', 'Les applications de l’entreprise | The business applications | Programu za biashara', null, X.APPLICATIONS),
      lists('mobile', 'Les applications mobiles | Mobile applications | Programu za simu', 'Pour ceux qui ne travaillent pas assis. | For people who do not work sitting down. | Kwa wasiofanya kazi wakiwa wamekaa.', X.MOBILE, SURFACE),
      cta('Voyez la caisse et l’entrepôt ensemble | See the till and the warehouse together | Ona kaunta na ghala pamoja'),
    ],
  ),

  intelligence: page(
    'Intelligence | Intelligence | Intelligence', 70,
    seo('Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki'),
    'Prévision de la demande, réapprovisionnement, marges, clients, fournisseurs, anomalies, copilote et automatisations. | Demand forecasting, replenishment, margins, customers, suppliers, anomalies, copilot and automations. | Utabiri wa mahitaji, ujazaji, faida, wateja, wasambazaji, kasoro, copilot na otomatiki.',
    m.analyse,
    [
      hero('Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Commandez avant que le rayon ne soit vide | Order before the shelf is empty | Agiza kabla rafu haijawa tupu', 'Vos ventes passées éclairent vos prochains achats, vos prix et vos relances. | Past sales shed light on your next purchases, prices and reminders. | Mauzo yaliyopita huangazia ununuzi, bei na vikumbusho vijavyo.'),
      lists('copilote', 'Demandez-le au copilote | Ask the copilot | Muulize Copilot', 'Des réponses fondées sur vos informations disponibles et sur vos droits d’accès. | Answers based on your available information and your access rights. | Majibu kutokana na taarifa zilizopo na haki zako za kufikia.', X.COPILOT, { layout: 'COLUMNS' }),
      lists('analyses', 'Sept domaines d’analyse | Seven areas of analysis | Maeneo saba ya uchambuzi', null, X.INTELLIGENCE, SURFACE),
      lists('automatisations', 'Ce qui se fait tout seul | What runs by itself | Kinachojiendesha', 'Moins de rappels à faire, moins d’oublis. | Fewer reminders to send, fewer things forgotten. | Vikumbusho vichache, kusahau kuchache.', X.AUTOMATIONS),
      s('limites', 'LEGAL_NOTICE', {
        title: t('Vous gardez la décision | You keep the decision | Uamuzi ni wako'),
        body: t('Les prévisions et les alertes aident à décider, sans remplacer le jugement des responsables. Leur qualité dépend des informations enregistrées. Les achats, les remises et les autorisations de crédit suivent les validations définies par votre entreprise. | Forecasts and alerts help you decide without replacing managers’ judgement. Their quality depends on the information recorded. Purchases, discounts and credit authorisations follow the approvals set by your company. | Utabiri na tahadhari husaidia kuamua bila kuchukua nafasi ya wasimamizi. Ubora wake hutegemea taarifa zilizosajiliwa. Ununuzi, punguzo na idhini za mkopo hufuata taratibu za kampuni yako.'),
      }, { spacing: 'COMPACT' }),
      cta('Posez votre première question | Ask your first question | Uliza swali lako la kwanza'),
    ],
  ),

  'multi-site': page(
    'Multisite | Multi-site | Matawi mengi', 80,
    seo('Multisite et réseaux | Multi-site and networks | Matawi na mitandao'),
    'Du commerce indépendant au distributeur national : dépôts, réseaux de magasins, enseignes et gouvernance. | From the independent shop to the national distributor: depots, store networks, brands and governance. | Kutoka duka huru hadi msambazaji wa kitaifa: depo, mitandao ya maduka, chapa na utawala.',
    m.groupe,
    [
      hero('D’un magasin à un réseau | From one store to a network | Kutoka duka moja hadi mtandao', 'Le deuxième magasin ne doit pas doubler le travail | The second store should not double the work | Duka la pili lisizidishe kazi mara mbili', 'Catalogue, prix et règles existent déjà : il reste à ouvrir. | Catalogue, prices and rules already exist: all that is left is to open. | Orodha, bei na kanuni tayari zipo: kilichobaki ni kufungua.'),
      lists('niveaux', 'Chaque étape de votre croissance | Every stage of your growth | Kila hatua ya ukuaji wako', null, X.GROWTH),
      cta('Parlons de votre prochain site | Let’s talk about your next site | Tuzungumzie tawi lako lijalo'),
    ],
  ),

  offers: page(
    'Offres | Offers | Ofa', 90,
    seo('Offres | Offers | Ofa'),
    'Lite, Professional, Business / Advanced et Enterprise, selon vos sites, vos caisses, vos entrepôts et vos volumes. | Lite, Professional, Business / Advanced and Enterprise, based on your sites, tills, warehouses and volumes. | Lite, Professional, Business / Advanced na Enterprise, kulingana na matawi, kaunta, maghala na kiasi.',
    m.commercante,
    [
      hero('Quatre niveaux | Four levels | Viwango vinne', 'Un petit commerce ne paie pas pour un réseau de distribution | A small shop does not pay for a distribution network | Duka dogo halilipii mtandao wa usambazaji', 'Prenez le niveau qui correspond à votre activité d’aujourd’hui. | Take the level that matches your business today. | Chagua kiwango kinacholingana na biashara yako ya leo.', { secondaryLink: CONTACT }),
      lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, X.OFFERS),
      table('segments', 'Par où commencer | Where to start | Pa kuanzia', null, ['Votre entreprise | Your business | Biashara yako', 'Ce que nous proposons | What we propose | Tunachopendekeza'], X.SEGMENTS, SURFACE),
      s('tarif', 'VERTICAL_BENEFITS', { title: t('Ce qui détermine votre tarif | What determines your price | Kinachoamua bei yako'), lead: t('Votre tarif est confirmé dans une proposition. | Your price is confirmed in a proposal. | Bei yako huthibitishwa katika pendekezo.'), items: X.PRICE_DRIVERS }),
      cta('Composons votre offre | Let’s build your offer | Tutengeneze ofa yako'),
    ],
  ),

  'getting-started': page(
    'Mise en place | Getting started | Kuanza', 100,
    seo('Mise en place | Getting started | Kuanza'),
    'Analyse, configuration, reprise des données, stock de départ, formation, tests et accompagnement. | Analysis, set-up, data migration, opening stock, training, tests and support. | Uchambuzi, usanidi, kuhamisha data, hifadhi ya kuanzia, mafunzo, majaribio na msaada.',
    m.atelier,
    [
      hero('Mise en place | Getting started | Kuanza', 'Un bon départ commence par un stock juste | A good start begins with accurate stock | Mwanzo mzuri huanza na hifadhi sahihi', 'Vos produits, vos prix et vos quantités sont vérifiés avant la première vente. | Your products, prices and quantities are checked before the first sale. | Bidhaa, bei na kiasi hukaguliwa kabla ya mauzo ya kwanza.', { primaryLink: CONTACT }),
      flow('etapes', 'Sept étapes | Seven steps | Hatua saba', 'De la première visite au suivi dans la durée. | From the first visit to long-term follow-up. | Kutoka ziara ya kwanza hadi ufuatiliaji wa muda mrefu.', X.ONBOARDING),
      cta('Préparons votre démarrage | Let’s prepare your launch | Tuandae kuanza kwako'),
    ],
  ),
});
