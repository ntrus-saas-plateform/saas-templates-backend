/**
 * Okapi Restaurant & Bar: every public page of the product, from « Dossier 03 — Okapi Restaurant & Bar ».
 * Pure data: the seed writes it to the workspace, the export gives it to the public site.
 * No price, figure, customer or certification is added.
 */
import { CONTACT, cta, DEMO, go, it, page, row, s, t, withOpenings } from '../dsl.mjs';
import * as B from './bar.mjs';
import { DOMAIN_FAMILIES, ESTABLISHMENTS } from './domains.mjs';
import * as X from './experience.mjs';
import * as O from './operations.mjs';

export const VERTICAL_CODE = 'RESTAURANT_BAR';
export const SLUG = 'okapi-restaurant-bar';

const UNSPLASH = 'Licence Unsplash (photographie d’ambiance, voir public/media/home/README.md du site)';
const GENERATED = 'Visuel Okapi Edge généré par IA pour le site (voir docs/visuels-a-generer.md du site)';
/** [code, url, type, origin, rights, fr, en, sw] */
export const MEDIA = [
  ['terrasse', '/media/atmosphere/restaurant.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Terrasse dressée au bord de l’eau en fin de journée', 'Terrace set by the water at the end of the day', 'Baraza kando ya maji jioni'],
  ['salle', '/media/home/industry-restaurant.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Salle de restaurant prête pour le service', 'Restaurant dining room ready for service', 'Ukumbi wa mgahawa ulio tayari kwa huduma'],
  ['comptoir', '/media/atmosphere/Image_anpwceanpwceanpw.jpeg', 'image/jpeg', 'PHOTO', GENERATED, 'Commande prise au comptoir pendant que la salle est pleine', 'Order taken at the counter while the room is full', 'Oda ikipokelewa kaunta huku ukumbi ukiwa umejaa'],
  ['cuisine', '/media/atmosphere/Image_8slw498slw498slw.jpeg', 'image/jpeg', 'PHOTO', GENERATED, 'Cuisine en plein service avec un écran de commandes', 'Kitchen in full service with an order screen', 'Jikoni wakati wa huduma na skrini ya oda'],
  ['paiement', '/media/home/story-03.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Paiement sur un terminal posé sur un comptoir', 'Payment on a terminal placed on a counter', 'Malipo kwenye kifaa kilicho kaunta'],
  ['assiette', '/media/products/restaurant/atmosphere.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Assiette dressée servie à une table de restaurant', 'Plated dish served at a restaurant table', 'Sahani ya chakula ikihudumiwa mezani'],
  ['responsable', '/media/people/restauratrice-salle.webp', 'image/webp', 'PHOTO', GENERATED, 'Responsable en tablier dans sa salle', 'Manager in an apron in the dining room', 'Msimamizi mwenye aproni ukumbini'],
  ['gerant', '/media/people/commercant-cafe.webp', 'image/webp', 'PHOTO', GENERATED, 'Gérant à son bureau, équipe au comptoir', 'Manager at the desk, team at the counter', 'Meneja mezani, timu kwenye kaunta'],
  ['caisse', '/media/people/app-pos.webp', 'image/webp', 'PHOTO', GENERATED, 'Encaissement au comptoir sur un terminal de vente', 'Taking payment at the counter on a point of sale', 'Malipo kwenye kaunta kwa mashine ya mauzo'],
  ['analyse', '/media/intelligence/intelligence-equipe.webp', 'image/webp', 'PHOTO', GENERATED, 'Équipe qui lit ses analyses sur un écran', 'Team reading its analyses on a screen', 'Timu ikisoma uchambuzi kwenye skrini'],
  ['accueil', '/media/industry/hospitality.webp', 'image/webp', 'PHOTO', GENERATED, 'Accueil de clients dans un établissement', 'Guests being welcomed in an establishment', 'Wageni wakikaribishwa'],
  ['offre', '/media/people/dirigeante-vision.webp', 'image/webp', 'PHOTO', GENERATED, 'Dirigeante qui réfléchit à son projet', 'Business leader thinking about a project', 'Kiongozi akifikiria mradi wake'],
  ['equipe', '/media/people/equipe-solutions.webp', 'image/webp', 'PHOTO', GENERATED, 'Trois collègues autour d’un ordinateur', 'Three colleagues around a laptop', 'Wafanyakazi watatu mbele ya kompyuta'],
];

export const identity = (m) => ({
  displayName: 'Okapi Restaurant & Bar',
  tagline: t('Une seule vision de l’établissement. Une maîtrise précise de chaque activité. | One view of the establishment. Precise control of every activity. | Mtazamo mmoja wa biashara. Udhibiti makini wa kila shughuli.'),
  summary: t('La gestion des restaurants-bars, pubs, lounges, brasseries et bars à cocktails : salle, cuisine, comptoirs, bouteilles, cocktails, fûts, soirées et marges par activité. | Management for restaurant-bars, pubs, lounges, brasseries and cocktail bars: floor, kitchen, counters, bottles, cocktails, kegs, events and margins by activity. | Usimamizi wa migahawa yenye baa, pub, lounge, brasserie na baa za kokteli: ukumbi, jikoni, kaunta, chupa, kokteli, mapipa, matukio na faida kwa shughuli.'),
  palette: { canvas: '#ffffff', surface: '#f8f0f2', ink: '#210f1a', primary: '#7d1f42', onPrimary: '#ffffff', accent: '#e5a33b' },
  typography: 'MODERN',
  corners: 'ROUND',
  pattern: 'DOTS',
  logoMediaId: null,
  coverMediaId: m.terrasse,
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
  establishments: ['salle', 'IMMERSIVE_HERO'],
  bar: ['comptoir', 'IMMERSIVE_HERO'],
  features: ['assiette', 'IMMERSIVE_HERO'],
  workflows: ['cuisine', 'IMMERSIVE_HERO'],
  management: ['gerant'],
  roles: ['responsable'],
  applications: ['caisse'],
  intelligence: ['analyse'],
  'multi-site': ['accueil'],
  offers: ['offre'],
  'getting-started': ['equipe'],
};

export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(
    'Okapi Restaurant & Bar | Okapi Restaurant & Bar | Okapi Restaurant & Bar', 0,
    'Okapi Restaurant & Bar — Gestion de restaurants-bars | Okapi Restaurant & Bar — Restaurant and bar management | Okapi Restaurant & Bar — Usimamizi wa mgahawa na baa',
    'Restaurant et bar dans une même gestion : commandes mixtes, bouteilles ouvertes, cocktails, fûts, soirées et marges par activité. | Restaurant and bar in one system: mixed orders, open bottles, cocktails, kegs, events and margins by activity. | Mgahawa na baa katika mfumo mmoja: oda mchanganyiko, chupa zilizofunguliwa, kokteli, mapipa, matukio na faida.',
    m.terrasse,
    [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Restaurants-bars, pubs, lounges, brasseries | Restaurant-bars, pubs, lounges, brasseries | Migahawa yenye baa, pub, lounge, brasserie'),
        title: t('La salle, la cuisine, le bar. Une seule soirée. | The floor, the kitchen, the bar. One evening. | Ukumbi, jikoni, baa. Jioni moja.'),
        lead: t('Suivez chaque plat, chaque verre et chaque bouteille, et sachez ce que chaque activité rapporte vraiment. | Follow every dish, every glass and every bottle, and know what each activity really earns. | Fuatilia kila chakula, kila glasi na kila chupa, na ujue kila shughuli inaingiza nini hasa.'),
        media: m.terrasse,
        primaryLink: DEMO,
        secondaryLink: go('page:bar', 'Découvrir la gestion du bar | Discover bar management | Gundua usimamizi wa baa'),
      }, { spacing: 'SPACIOUS' }),
      s('metiers', 'AUDIENCES', {
        title: t('À chaque lieu son ambiance, et ses règles | Every place has its mood, and its rules | Kila sehemu ina mandhari yake, na kanuni zake'),
        lead: t('Un pub compte ses fûts, un lounge soigne ses tables, un bar à cocktails surveille ses doses. | A pub counts its kegs, a lounge cares for its tables, a cocktail bar watches its measures. | Pub huhesabu mapipa, lounge hujali meza, baa ya kokteli hufuatilia vipimo.'),
        items: [
          it('Restaurants-bars et brasseries | Restaurant-bars and brasseries | Migahawa yenye baa na brasserie', 'Plats et boissons sur une même commande, de la salle à la terrasse. | Food and drinks on one order, from the dining room to the terrace. | Chakula na vinywaji kwenye oda moja, kutoka ukumbi hadi baraza.', { link: go('page:establishments', 'Restaurants-bars | Restaurant-bars | Migahawa yenye baa') }),
          it('Bars à cocktails | Cocktail bars | Baa za kokteli', 'Des recettes dosées, un coût connu et une marge par création. | Measured recipes, a known cost and a margin per creation. | Mapishi yenye vipimo, gharama inayojulikana na faida kwa kila kokteli.', { link: go('page:bar', 'Mixologie | Mixology | Kokteli') }),
          it('Pubs et sports bars | Pubs and sports bars | Pub na baa za michezo', 'Fûts, comptoirs et soirées de forte affluence. | Kegs, counters and crowded evenings. | Mapipa, kaunta na jioni zenye wateja wengi.', { link: go('page:bar', 'Fûts et pression | Kegs and draught | Mapipa') }),
          it('Lounges et clubs | Lounges and clubs | Lounge na klabu', 'Espaces VIP, bouteilles et réservations suivis table par table. | VIP areas, bottles and reservations followed table by table. | VIP, chupa na uhifadhi hufuatiliwa meza kwa meza.', { link: go('page:establishments', 'Lounges | Lounges | Lounge') }),
          it('Hôtels et groupes | Hotels and groups | Hoteli na vikundi', 'Plusieurs bars, plusieurs lieux, un résultat consolidé. | Several bars, several places, one consolidated result. | Baa kadhaa, sehemu kadhaa, matokeo ya pamoja.', { link: go('page:multi-site', 'Multisite | Multi-site | Matawi mengi') }),
        ],
      }, { layout: 'ROWS' }),
      s('defis', 'INDUSTRY_CHALLENGES', {
        title: t('Ce qui s’évapore sans qu’on le voie | What slips away unseen | Kinachopotea bila kuonekana'),
        items: [
          ['La table commande, puis tout se disperse | The table orders, then everything scatters | Meza huagiza, kisha kila kitu hutawanyika', 'Une seule commande, distribuée à la cuisine et au bar, suivie jusqu’à l’addition. | One order, sent to the kitchen and the bar, followed through to the bill. | Oda moja, hugawiwa jikoni na baa, hufuatiliwa hadi bili.'],
          ['Verre, dose, pichet, fût : plus personne ne compte pareil | Glass, measure, pitcher, keg: nobody counts the same way | Glasi, kipimo, jagi, pipa: hakuna anayehesabu sawa', 'Chaque format servi est ramené à la quantité réellement utilisée. | Each format served is converted into the quantity actually used. | Kila ukubwa hubadilishwa kuwa kiasi halisi kilichotumika.'],
          ['Le stock du bar ne correspond jamais aux ventes | Bar stock never matches sales | Hifadhi ya baa hailingani na mauzo', 'Casse, offerts, dosages et erreurs sont documentés, puis rapprochés. | Breakage, complimentary drinks, measures and errors are documented, then compared. | Kuvunjika, vya bure, vipimo na makosa huandikwa, kisha hulinganishwa.'],
          ['Le cocktail change selon le barman | The cocktail changes with the bartender | Kokteli hubadilika kwa mhudumu', 'Une fiche fixe les proportions, le rendement et le coût. | A sheet sets proportions, yield and cost. | Maelezo huweka uwiano, mavuno na gharama.'],
          ['Une bouteille ouverte devient invisible | An open bottle becomes invisible | Chupa iliyofunguliwa haionekani tena', 'Ouverture, verres vendus et volume restant sont suivis. | Opening, glasses sold and volume left are followed. | Ufunguzi, glasi zilizouzwa na kiasi kilichobaki hufuatiliwa.'],
          ['Le chiffre d’affaires cache la vraie marge | Revenue hides the real margin | Mapato huficha faida halisi', 'Restaurant, bar et soirées ont chacun leurs résultats. | Restaurant, bar and events each have their results. | Mgahawa, baa na matukio kila kimoja na matokeo yake.'],
          ['Happy hours et invitations s’accumulent | Happy hours and complimentary drinks add up | Happy hour na mialiko hujilimbikiza', 'Des règles, des autorisations et leur effet sur la marge. | Rules, authorisations and their effect on margin. | Kanuni, idhini na athari zake kwa faida.'],
          ['La soirée était pleine, mais a-t-elle payé ? | The evening was full, but did it pay? | Jioni ilijaa, lakini ililipa?', 'Chaque événement a ses ventes, ses coûts et son bilan. | Each event has its sales, costs and review. | Kila tukio lina mauzo, gharama na tathmini.'],
        ].map(([c, a]) => ({ challenge: t(c), answer: t(a) })),
      }, { ...SURFACE, layout: 'PAIRS' }),
      s('valeur', 'FEATURE_SHOWCASE', {
        title: t('Le bar est un métier, pas une ligne de la carte | The bar is a trade, not a line on the menu | Baa ni kazi kamili, si mstari kwenye menyu'),
        items: [
          it('Le comptoir a ses propres comptes | The counter has its own accounts | Kaunta ina hesabu zake', 'Son stock, son équipe, sa carte, sa caisse et sa clôture. | Its stock, team, menu, till and closing. | Hifadhi, timu, menyu, fedha na ufungaji wake.', { media: m.comptoir }),
          it('La cuisine avance avec lui | The kitchen moves with it | Jikoni huenda nayo', 'Un plat, un cocktail et un verre de vin partent ensemble et arrivent au bon moment. | A dish, a cocktail and a glass of wine leave together and arrive at the right time. | Chakula, kokteli na glasi ya mvinyo huanza pamoja na kufika kwa wakati.', { media: m.cuisine }),
          it('L’addition ne perd rien | The bill misses nothing | Bili haipotezi kitu', 'Tournées, bouteilles, plats et promotions se retrouvent sur la même note, partagée si besoin. | Rounds, bottles, dishes and promotions end up on the same bill, split if needed. | Raundi, chupa, vyakula na promosheni huwa kwenye bili moja, hugawanywa ikihitajika.', { media: m.paiement }),
        ],
      }, { layout: 'ALTERNATING' }),
      table('perimetre', 'Tout le périmètre d’Okapi Restaurant & Bar | The full scope of Okapi Restaurant & Bar | Wigo kamili wa Okapi Restaurant & Bar', null, ['Domaine | Domain | Eneo', 'Ce qui est couvert | What is covered | Kinachojumuishwa'], [
        row('Restaurant | Restaurant | Mgahawa', 'Menus, commandes, tables, réservations, cuisine et service | Menus, orders, tables, reservations, kitchen and service | Menyu, oda, meza, uhifadhi, jikoni na huduma'),
        row('Bar | Bar | Baa', 'Comptoirs, boissons, bouteilles, ventes au verre et consommations | Counters, drinks, bottles, sales by the glass and consumption | Kaunta, vinywaji, chupa, mauzo kwa glasi na matumizi'),
        row('Mixologie | Mixology | Kokteli', 'Recettes, dosages, ingrédients, préparations et coûts | Recipes, measures, ingredients, preparations and costs | Mapishi, vipimo, viambato, maandalizi na gharama'),
        row('Stocks et achats | Stock and purchasing | Hifadhi na ununuzi', 'Aliments, bouteilles, fûts, inventaires, fournisseurs et réceptions | Food, bottles, kegs, counts, suppliers and receipts | Chakula, chupa, mapipa, hesabu, wasambazaji na mapokezi'),
        row('Événements | Events | Matukio', 'Soirées, groupes, réservations, prestations et résultats | Evenings, groups, reservations, services and results | Jioni, vikundi, uhifadhi, huduma na matokeo'),
        row('Clients | Guests | Wateja', 'Profils, préférences, fidélité et relation commerciale | Profiles, preferences, loyalty and relationship | Wasifu, mapendeleo, uaminifu na uhusiano'),
        row('Équipes | Teams | Timu', 'Serveurs, barmans, cuisiniers, responsables et polyvalents | Servers, bartenders, cooks, managers and versatile staff | Wahudumu, wa baa, wapishi, wasimamizi na wa kazi nyingi'),
        row('Finance et pilotage | Finance and management | Fedha na usimamizi', 'Ventes, coûts, marges et indicateurs par activité | Sales, costs, margins and indicators by activity | Mauzo, gharama, faida na viashiria kwa shughuli'),
        row('Intelligence et automatisation | Intelligence and automation | Intelligence na otomatiki', 'Prévisions, copilote, anomalies, stocks, promotions et tâches | Forecasts, copilot, anomalies, stock, promotions and tasks | Utabiri, copilot, kasoro, hifadhi, promosheni na kazi'),
        row('Mobilité et multisite | Mobility and multi-site | Simu na matawi mengi', 'Applications par métier, bars multiples, marques, franchises et groupes | Apps per role, multiple bars, brands, franchises and groups | Programu kwa kazi, baa nyingi, chapa, franchise na vikundi'),
      ], SURFACE),
      cta('Maîtriser la restauration, contrôler chaque consommation, piloter tout l’établissement | Master food service, control every drink, steer the whole establishment | Simamia chakula, dhibiti kila kinywaji, ongoza biashara nzima'),
    ],
  ),

  establishments: page(
    'Établissements | Establishments | Aina za biashara', 10,
    'Établissements — Okapi Restaurant & Bar | Establishments — Okapi Restaurant & Bar | Biashara — Okapi Restaurant & Bar',
    'Restaurants-bars, bars à cocktails, pubs, brasseries, lounges, sports bars, clubs, hôtels et groupes. | Restaurant-bars, cocktail bars, pubs, brasseries, lounges, sports bars, clubs, hotels and groups. | Migahawa yenye baa, baa za kokteli, pub, brasserie, lounge, baa za michezo, klabu, hoteli na vikundi.',
    m.salle,
    [
      hero('Dix façons de recevoir | Ten ways to host | Namna kumi za kupokea', 'Du petit comptoir au complexe à plusieurs bars | From the small counter to the multi-bar venue | Kutoka kaunta ndogo hadi kituo chenye baa nyingi', 'Le produit prend la forme de votre lieu : ses espaces, ses horaires et sa clientèle. | The product takes the shape of your place: its areas, hours and guests. | Bidhaa hufuata umbo la sehemu yako: maeneo, saa na wateja.'),
      lists('modeles', 'Les établissements accompagnés | The establishments we serve | Biashara tunazohudumia', null, ESTABLISHMENTS),
      cta('Parlez-nous de votre lieu | Tell us about your place | Tuambie kuhusu sehemu yako'),
    ],
  ),

  bar: page(
    'Le bar | The bar | Baa', 15,
    'Gestion du bar — Okapi Restaurant & Bar | Bar management — Okapi Restaurant & Bar | Usimamizi wa baa — Okapi Restaurant & Bar',
    'Bouteilles ouvertes, doses, ventes au verre, cocktails, fûts, comptoirs et écarts de stock. | Open bottles, measures, sales by the glass, cocktails, kegs, counters and stock differences. | Chupa zilizofunguliwa, vipimo, mauzo kwa glasi, kokteli, mapipa, kaunta na tofauti za hifadhi.',
    m.comptoir,
    [
      hero('Comptoirs, bouteilles, cocktails, fûts | Counters, bottles, cocktails, kegs | Kaunta, chupa, kokteli, mapipa', 'Vous savez ce qu’il reste dans chaque bouteille | You know what is left in every bottle | Unajua kilichobaki kwenye kila chupa', 'Le bar a ses recettes, ses doses, ses stocks et ses responsabilités. Okapi les suit jusqu’au dernier verre. | The bar has its recipes, measures, stock and responsibilities. Okapi follows them to the last glass. | Baa ina mapishi, vipimo, hifadhi na majukumu yake. Okapi hufuatilia hadi glasi ya mwisho.'),
      table('modes', 'Une même bouteille, plusieurs destins | One bottle, several destinies | Chupa moja, njia nyingi', 'Vendue, servie, mélangée ou offerte : le stock ne bouge pas de la même façon. | Sold, served, mixed or offered: stock does not move the same way. | Kuuzwa, kuhudumiwa, kuchanganywa au kutolewa: hifadhi haibadiliki sawa.', ['Ce qui se passe | What happens | Kinachotokea', 'Ce que fait le stock | What stock does | Hifadhi inafanya nini', 'Ce que vous suivez | What you follow | Unachofuatilia'], B.SALE_MODES),
      lists('domaines', 'Quatre métiers derrière le comptoir | Four trades behind the counter | Kazi nne nyuma ya kaunta', null, B.BAR_DOMAINS, { ...SURFACE, layout: 'CARDS' }),
      flow('bouteille', 'La vie d’une bouteille ouverte | The life of an open bottle | Maisha ya chupa iliyofunguliwa', 'Dix étapes, de l’ouverture à l’explication de l’écart. | Ten steps, from opening to explaining the difference. | Hatua kumi, kutoka kufungua hadi kueleza tofauti.', B.OPEN_BOTTLE),
      flow('cocktail', 'Un cocktail, du ticket au verre | A cocktail, from ticket to glass | Kokteli, kutoka tiketi hadi glasi', 'La recette guide le geste et met le stock à jour. | The recipe guides the hand and updates stock. | Pishi huongoza mkono na kusasisha hifadhi.', B.COCKTAIL, SURFACE),
      lists('cycles', 'Les autres gestes du bar | The bar’s other routines | Taratibu nyingine za baa', null, B.OTHER_BAR_CYCLES, { layout: 'COLUMNS' }),
      cta('Faites l’inventaire de votre bar avec nous | Count your bar with us | Hesabu baa yako pamoja nasi'),
    ],
  ),

  features: page(
    'Fonctionnalités | Features | Vipengele', 20,
    'Fonctionnalités — Okapi Restaurant & Bar | Features — Okapi Restaurant & Bar | Vipengele — Okapi Restaurant & Bar',
    'Cartes, commandes mixtes, tables, cuisine, soirées, happy hours, fidélité, stocks, achats, finance et maintenance. | Menus, mixed orders, tables, kitchen, events, happy hours, loyalty, stock, purchasing, finance and maintenance. | Menyu, oda mchanganyiko, meza, jikoni, matukio, happy hour, uaminifu, hifadhi, ununuzi, fedha na matengenezo.',
    m.assiette,
    [
      hero('Autour du bar, tout l’établissement | Around the bar, the whole establishment | Kuzunguka baa, biashara nzima', 'De la première réservation à la dernière tournée | From the first reservation to the last round | Kutoka uhifadhi wa kwanza hadi raundi ya mwisho', 'Le service, la cuisine, les soirées et la gestion partagent les mêmes informations. | Service, kitchen, events and management share the same information. | Huduma, jikoni, matukio na usimamizi hushiriki taarifa zilezile.', { secondaryLink: go('page:bar', 'La gestion du bar en détail | Bar management in detail | Usimamizi wa baa kwa undani') }),
      ...DOMAIN_FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { layout: 'ACCORDION', tone: i % 2 ? 'SURFACE' : 'CANVAS' })),
      cta('Choisissez ce qui sert votre établissement | Choose what serves your establishment | Chagua kinachofaa biashara yako'),
    ],
  ),

  workflows: page(
    'Parcours métier | Workflows | Michakato', 30,
    'Parcours métier — Okapi Restaurant & Bar | Workflows — Okapi Restaurant & Bar | Michakato — Okapi Restaurant & Bar',
    'La commande mixte, la soirée événement, le contrôle des stocks et les opérations sensibles. | The mixed order, the event evening, stock control and sensitive operations. | Oda mchanganyiko, jioni ya tukio, udhibiti wa hifadhi na shughuli nyeti.',
    m.cuisine,
    [
      hero('Du premier verre à la clôture | From the first glass to closing | Kutoka glasi ya kwanza hadi kufunga', 'Deux postes préparent, une seule table attend | Two stations prepare, one table waits | Vituo viwili huandaa, meza moja husubiri', 'Des étapes claires pour servir ensemble ce qui se prépare séparément. | Clear steps to serve together what is prepared apart. | Hatua wazi za kuhudumia pamoja kinachoandaliwa kando.', { secondaryLink: go('page:bar', 'Les parcours du bar | Bar workflows | Michakato ya baa') }),
      flow('commande', 'La commande mixte | The mixed order | Oda mchanganyiko', 'Quatorze étapes et une vision qui ne se coupe jamais. | Fourteen steps and a view that never breaks. | Hatua kumi na nne na mtazamo usiokatika.', O.MIXED_ORDER),
      flow('evenement', 'La soirée événement | The event evening | Jioni ya tukio', 'Préparée comme un projet, analysée comme une activité. | Prepared like a project, analysed like an activity. | Huandaliwa kama mradi, huchambuliwa kama shughuli.', O.EVENT, SURFACE),
      table('stocks', 'Le contrôle des stocks | Stock control | Udhibiti wa hifadhi', 'Cinq familles, cinq façons de compter. | Five families, five ways to count. | Makundi matano, namna tano za kuhesabu.', ['Famille | Family | Kundi', 'Ce qui est vérifié | What is checked | Kinachokaguliwa'], O.STOCK_CONTROL),
      table('sensibles', 'Les opérations sensibles | Sensitive operations | Shughuli nyeti', 'Une autorisation ou une justification, et toujours une trace. | An authorisation or a justification, and always a trace. | Idhini au sababu, na daima kumbukumbu.', ['Opération | Operation | Shughuli', 'Traitement | Handling | Hatua'], O.SENSITIVE, SURFACE),
      cta('Rejouons ensemble votre dernier samedi soir | Let’s replay your last Saturday night | Turudie pamoja Jumamosi yako iliyopita'),
    ],
  ),

  management: page(
    'Pilotage | Management | Usimamizi', 40,
    'Pilotage et indicateurs — Okapi Restaurant & Bar | Management and indicators — Okapi Restaurant & Bar | Usimamizi na viashiria — Okapi Restaurant & Bar',
    'Sept tableaux de bord, douze familles d’indicateurs et des résultats séparés pour le restaurant, le bar et les soirées. | Seven dashboards, twelve indicator families and separate results for restaurant, bar and events. | Dashibodi saba, makundi kumi na mawili ya viashiria na matokeo tofauti ya mgahawa, baa na matukio.',
    m.gerant,
    [
      hero('Une marge par activité | A margin per activity | Faida kwa kila shughuli', 'Qui gagne de l’argent : la salle, le bar ou la soirée ? | What makes money: the floor, the bar or the event? | Nini kinaleta faida: ukumbi, baa au tukio?', 'Des résultats séparés pour comprendre, réunis pour décider. | Separate results to understand, brought together to decide. | Matokeo tofauti ya kuelewa, pamoja ya kuamua.'),
      lists('tableaux', 'Sept tableaux de bord | Seven dashboards | Dashibodi saba', null, O.DASHBOARDS),
      table('produits', 'Garder, revoir ou retirer | Keep, review or remove | Bakiza, pitia au ondoa', 'Plats, boissons, cocktails, bouteilles et formules comparés sur leur contribution. | Dishes, drinks, cocktails, bottles and combos compared on contribution. | Vyakula, vinywaji, kokteli, chupa na vifurushi hulinganishwa kwa mchango.', ['Le produit | The product | Bidhaa', 'La décision à étudier | The decision to consider | Uamuzi wa kuzingatia'], O.PRODUCT_DECISIONS, SURFACE),
      table('indicateurs', 'Les indicateurs suivis | Indicators tracked | Viashiria vinavyofuatiliwa', 'Comparables entre jours, saisons, événements et établissements. | Comparable across days, seasons, events and establishments. | Hulinganishwa kwa siku, misimu, matukio na matawi.', ['Domaine | Domain | Eneo', 'Indicateurs | Indicators | Viashiria'], O.KPIS),
      lists('gestion', 'La gestion de l’établissement | Running the establishment | Kuendesha biashara', null, O.MANAGEMENT, SURFACE),
      cta('Séparez vos marges, clarifiez vos choix | Separate your margins, clarify your choices | Tenganisha faida, fafanua maamuzi'),
    ],
  ),

  roles: page(
    'Par métier | By role | Kwa kazi', 50,
    'Une interface par métier — Okapi Restaurant & Bar | An interface per role — Okapi Restaurant & Bar | Skrini kwa kila kazi — Okapi Restaurant & Bar',
    'Dirigeant, directeur, responsable de bar, barman, salle, serveur, chef, magasinier, événementiel et finance. | Owner, manager, bar manager, bartender, floor, server, chef, storekeeper, events and finance. | Mmiliki, meneja, msimamizi wa baa, mhudumu wa baa, ukumbi, mhudumu, mpishi, ghala, matukio na fedha.',
    m.responsable,
    [
      hero('Dix métiers, dix écrans | Ten roles, ten screens | Kazi kumi, skrini kumi', 'Le barman voit ses doses. La direction voit ses marges. | The bartender sees measures. Management sees margins. | Mhudumu wa baa huona vipimo. Uongozi huona faida.', 'Chacun ouvre directement ce dont il a besoin pour son service. | Each person opens straight onto what their shift needs. | Kila mmoja hufungua moja kwa moja anachohitaji kwa zamu yake.'),
      lists('metiers', 'Ce que chacun retrouve | What each person finds | Kile kila mmoja anachopata', null, O.ROLES),
      s('ergonomie', 'VERTICAL_BENEFITS', {
        title: t('Conçu pour un service rapide | Designed for fast service | Imeundwa kwa huduma ya haraka'),
        items: [
          it('Cuisine et bar séparés | Kitchen and bar apart | Jikoni na baa kando', 'Deux vues distinctes, une navigation par activité. | Two distinct views, navigation by activity. | Mitazamo miwili tofauti, urambazaji kwa shughuli.'),
          it('Des états visibles de loin | Statuses visible from afar | Hali zinazoonekana kwa mbali', 'À préparer, en cours, prêt : la réponse est à l’écran. | To prepare, in progress, ready: the answer is on screen. | Kuandaa, inaendelea, tayari: jibu liko kwenye skrini.'),
          it('Le tactile d’abord | Touch first | Mguso kwanza', 'Pensé pour les postes de vente et de préparation, cohérent sur Web, Desktop et mobile. | Made for sales and preparation stations, consistent on Web, Desktop and mobile. | Kwa vituo vya mauzo na maandalizi, sawa kwenye Web, Desktop na simu.'),
          it('Des contrôles au bon moment | Checks at the right moment | Ukaguzi kwa wakati sahihi', 'Les opérations sensibles demandent leur validation dans le geste même. | Sensitive operations ask for approval within the action itself. | Shughuli nyeti huomba idhini ndani ya kitendo chenyewe.'),
        ],
      }, SURFACE),
      cta('Mettez l’écran entre les mains de vos équipes | Put the screen in your teams’ hands | Wape timu zako skrini hii'),
    ],
  ),

  applications: page(
    'Applications | Applications | Programu', 60,
    'Applications et mobilité — Okapi Restaurant & Bar | Applications and mobility — Okapi Restaurant & Bar | Programu na simu — Okapi Restaurant & Bar',
    'Web, POS, KDS cuisine et bar, Operations, Desktop, portail client et applications mobiles, dont Okapi Bar Mobile. | Web, POS, kitchen and bar KDS, Operations, Desktop, customer portal and mobile apps, including Okapi Bar Mobile. | Web, POS, KDS ya jikoni na baa, Operations, Desktop, lango la wateja na programu za simu, ikiwemo Okapi Bar Mobile.',
    m.caisse,
    [
      hero('Web, POS, KDS, mobile | Web, POS, KDS, mobile | Web, POS, KDS, simu', 'Une application pour chaque côté du comptoir | An app for each side of the counter | Programu kwa kila upande wa kaunta', 'En salle, au bar, en cuisine ou à distance, les données restent les mêmes. | On the floor, at the bar, in the kitchen or remotely, the data stays the same. | Ukumbini, baa, jikoni au kwa mbali, data ni ileile.'),
      lists('applications', 'Les applications de l’établissement | The establishment’s applications | Programu za biashara', null, X.APPLICATIONS),
      lists('mobile', 'Les applications mobiles | Mobile applications | Programu za simu', 'De la terrasse à la réserve. | From the terrace to the storeroom. | Kutoka baraza hadi stoo.', X.MOBILE, SURFACE),
      cta('Essayez une commande mixte avec nous | Try a mixed order with us | Jaribu oda mchanganyiko nasi'),
    ],
  ),

  intelligence: page(
    'Intelligence | Intelligence | Intelligence', 70,
    'Intelligence et automatisations — Okapi Restaurant & Bar | Intelligence and automations — Okapi Restaurant & Bar | Intelligence na otomatiki — Okapi Restaurant & Bar',
    'Prévisions pour la cuisine et le bar, analyse des cocktails et des bouteilles, copilote, anomalies et automatisations. | Kitchen and bar forecasts, cocktail and bottle analysis, copilot, anomalies and automations. | Utabiri wa jikoni na baa, uchambuzi wa kokteli na chupa, copilot, kasoro na otomatiki.',
    m.analyse,
    [
      hero('Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Samedi se prépare dès mardi | Saturday is prepared on Tuesday | Jumamosi huandaliwa Jumanne', 'Prévoir l’affluence, repérer l’écart qui revient, comprendre la soirée qui a payé. | Forecast the crowd, spot the recurring difference, understand the evening that paid. | Tabiri wateja, gundua tofauti inayojirudia, elewa jioni iliyolipa.'),
      lists('copilote', 'Demandez-le au copilote | Ask the copilot | Muulize Copilot', 'Des réponses fondées sur les informations disponibles. | Answers based on the information available. | Majibu kutokana na taarifa zilizopo.', X.COPILOT, { layout: 'COLUMNS' }),
      lists('analyses', 'Huit domaines d’analyse | Eight areas of analysis | Maeneo manane ya uchambuzi', null, X.INTELLIGENCE, SURFACE),
      lists('automatisations', 'Ce qui se fait tout seul | What runs by itself | Kinachojiendesha', 'Pendant que vos équipes s’occupent des clients. | While your teams look after guests. | Wakati timu zako zikihudumia wateja.', X.AUTOMATIONS),
      s('limites', 'LEGAL_NOTICE', {
        title: t('Vous gardez la décision | You keep the decision | Uamuzi ni wako'),
        body: t('Les alertes orientent le contrôle sans remplacer la validation des responsables. Les opérations commerciales sensibles, les remboursements et les ajustements importants peuvent demander une validation humaine avant leur exécution. | Alerts guide checks without replacing managers’ approval. Sensitive commercial operations, refunds and major adjustments can require human approval before they run. | Tahadhari huongoza ukaguzi bila kuchukua nafasi ya idhini ya wasimamizi. Shughuli nyeti, marejesho na marekebisho makubwa vinaweza kuhitaji idhini ya binadamu kabla ya kutekelezwa.'),
      }, { spacing: 'COMPACT' }),
      cta('Posez votre première question | Ask your first question | Uliza swali lako la kwanza'),
    ],
  ),

  'multi-site': page(
    'Multisite | Multi-site | Matawi mengi', 80,
    'Multisite et franchises — Okapi Restaurant & Bar | Multi-site and franchises — Okapi Restaurant & Bar | Matawi na franchise — Okapi Restaurant & Bar',
    'Plusieurs bars, plusieurs marques, achats centralisés, recettes communes, franchises et gouvernance. | Several bars, several brands, central purchasing, shared recipes, franchises and governance. | Baa kadhaa, chapa kadhaa, ununuzi wa kati, mapishi ya pamoja, franchise na utawala.',
    m.accueil,
    [
      hero('Un bar de plus, un lieu de plus | One more bar, one more place | Baa moja zaidi, sehemu moja zaidi', 'Grandir sans diluer la recette | Grow without diluting the recipe | Kua bila kupunguza ladha', 'Vos cocktails, vos standards et vos contrôles suivent chaque ouverture. | Your cocktails, standards and checks follow every opening. | Kokteli, viwango na ukaguzi wako hufuata kila ufunguzi.'),
      lists('niveaux', 'Chaque étape de votre croissance | Every stage of your growth | Kila hatua ya ukuaji wako', null, X.MULTISITE),
      cta('Parlons de votre prochaine ouverture | Let’s talk about your next opening | Tuzungumzie ufunguzi wako ujao'),
    ],
  ),

  offers: page(
    'Offres | Offers | Ofa', 90,
    'Offres — Okapi Restaurant & Bar | Offers — Okapi Restaurant & Bar | Ofa — Okapi Restaurant & Bar',
    'Lite, Professional, Business / Advanced et Enterprise, selon vos comptoirs, vos espaces et vos capacités. | Lite, Professional, Business / Advanced and Enterprise, based on your counters, areas and capabilities. | Lite, Professional, Business / Advanced na Enterprise, kulingana na kaunta, maeneo na uwezo wako.',
    m.offre,
    [
      hero('Quatre niveaux | Four levels | Viwango vinne', 'Un comptoir aujourd’hui, trois bars demain | One counter today, three bars tomorrow | Kaunta moja leo, baa tatu kesho', 'Partez du niveau qui correspond à votre lieu, puis ajoutez ce qu’il réclame. | Start at the level that fits your place, then add what it calls for. | Anza na kiwango kinachofaa sehemu yako, kisha ongeza inachohitaji.', { secondaryLink: CONTACT }),
      lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, X.OFFERS),
      table('segments', 'Par où commencer | Where to start | Pa kuanzia', null, ['Votre établissement | Your establishment | Biashara yako', 'Vos besoins principaux | Your main needs | Mahitaji yako makuu'], X.SEGMENTS, SURFACE),
      lists('options', 'À ajouter selon vos besoins | Add as you need | Ongeza unavyohitaji', null, X.OPTIONS, { layout: 'COLUMNS' }),
      s('tarif', 'VERTICAL_BENEFITS', { title: t('Ce qui détermine votre tarif | What determines your price | Kinachoamua bei yako'), lead: t('Votre tarif est confirmé dans une proposition. | Your price is confirmed in a proposal. | Bei yako huthibitishwa katika pendekezo.'), items: X.PRICE_DRIVERS }, SURFACE),
      cta('Composons votre offre | Let’s build your offer | Tutengeneze ofa yako'),
    ],
  ),

  'getting-started': page(
    'Mise en place | Getting started | Kuanza', 100,
    'Mise en place — Okapi Restaurant & Bar | Getting started — Okapi Restaurant & Bar | Kuanza — Okapi Restaurant & Bar',
    'Espaces, cartes, recettes, bouteilles, fûts, équipements, formation et premiers services. | Areas, menus, recipes, bottles, kegs, equipment, training and first services. | Maeneo, menyu, mapishi, chupa, mapipa, vifaa, mafunzo na huduma za kwanza.',
    m.equipe,
    [
      hero('Mise en place | Getting started | Kuanza', 'Tout est compté avant la première tournée | Everything is counted before the first round | Kila kitu huhesabiwa kabla ya raundi ya kwanza', 'Vos cartes, vos doses et vos postes sont vérifiés avant l’ouverture. | Your menus, measures and stations are checked before opening. | Menyu, vipimo na vituo vyako hukaguliwa kabla ya kufungua.', { primaryLink: CONTACT }),
      flow('etapes', 'Neuf étapes | Nine steps | Hatua tisa', 'De l’observation de votre lieu au suivi dans la durée. | From observing your place to long-term follow-up. | Kutoka kuangalia sehemu yako hadi ufuatiliaji wa muda mrefu.', X.ONBOARDING),
      cta('Préparons votre démarrage | Let’s prepare your launch | Tuandae kuanza kwako'),
    ],
  ),
});
