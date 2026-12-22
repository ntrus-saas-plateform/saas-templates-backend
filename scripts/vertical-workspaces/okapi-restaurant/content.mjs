/**
 * Okapi Restaurant: every public page of the product, from « Dossier 02 — Okapi Restaurant ».
 * Pure data: the seed writes it to the workspace, the export gives it to the public site.
 * No price, figure, customer or certification is added.
 */
import { CONTACT, cta, DEMO, go, it, page, row, s, t, withOpenings } from '../dsl.mjs';
import { DOMAIN_FAMILIES, ESTABLISHMENTS } from './domains.mjs';
import * as X from './experience.mjs';
import * as O from './operations.mjs';

export const VERTICAL_CODE = 'RESTAURANT';
export const SLUG = 'okapi-restaurant';

const UNSPLASH = 'Licence Unsplash (photographie d’ambiance, voir public/media/home/README.md du site)';
const GENERATED = 'Visuel Okapi Edge généré par IA pour le site (voir docs/visuels-a-generer.md du site)';
/** [code, url, type, origin, rights, fr, en, sw] */
export const MEDIA = [
  ['ouverture', '/media/home/industry-restaurant.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Salle de restaurant prête pour le service', 'Restaurant dining room ready for service', 'Ukumbi wa mgahawa ulio tayari kwa huduma'],
  ['assiette', '/media/products/restaurant/atmosphere.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Assiette dressée servie à une table de restaurant', 'Plated dish served at a restaurant table', 'Sahani ya chakula ikihudumiwa mezani'],
  ['terrasse', '/media/atmosphere/restaurant.jpg', 'image/jpeg', 'PHOTO', UNSPLASH, 'Terrasse de restaurant dressée au bord de l’eau', 'Restaurant terrace set by the water', 'Baraza la mgahawa kando ya maji'],
  ['cuisine', '/media/industry/food.jpg', 'image/jpeg', 'PHOTO', GENERATED, 'Équipe de cuisine devant un écran de commandes', 'Kitchen team in front of an order screen', 'Timu ya jikoni mbele ya skrini ya oda'],
  ['restauratrice', '/media/people/restauratrice-salle.webp', 'image/webp', 'PHOTO', GENERATED, 'Restauratrice en tablier dans sa salle', 'Restaurant owner in an apron in her dining room', 'Mmiliki wa mgahawa mwenye aproni ukumbini'],
  ['cafe', '/media/people/commercant-cafe.webp', 'image/webp', 'PHOTO', GENERATED, 'Gérant de café à son bureau, équipe au comptoir', 'Café manager at the desk, team at the counter', 'Meneja wa mkahawa mezani, timu kwenye kaunta'],
  ['caisse', '/media/people/app-pos.webp', 'image/webp', 'PHOTO', GENERATED, 'Encaissement au comptoir sur un terminal de vente', 'Taking payment at the counter on a point of sale', 'Malipo kwenye kaunta kwa mashine ya mauzo'],
  ['analyse', '/media/intelligence/intelligence-equipe.webp', 'image/webp', 'PHOTO', GENERATED, 'Équipe qui lit ses analyses sur un écran', 'Team reading its analyses on a screen', 'Timu ikisoma uchambuzi kwenye skrini'],
  ['accueil', '/media/industry/hospitality.webp', 'image/webp', 'PHOTO', GENERATED, 'Accueil de clients dans un établissement', 'Guests being welcomed in an establishment', 'Wageni wakikaribishwa'],
  ['offre', '/media/people/entrepreneur-lancement.webp', 'image/webp', 'PHOTO', GENERATED, 'Entrepreneur qui prépare son projet', 'Entrepreneur preparing a project', 'Mjasiriamali akiandaa mradi'],
  ['equipe', '/media/people/equipe-solutions.webp', 'image/webp', 'PHOTO', GENERATED, 'Trois collègues autour d’un ordinateur', 'Three colleagues around a laptop', 'Wafanyakazi watatu mbele ya kompyuta'],
];

export const identity = (m) => ({
  displayName: 'Okapi Restaurant',
  tagline: t('Chaque service sous contrôle. Chaque décision éclairée. | Every service under control. Every decision informed. | Kila huduma chini ya udhibiti. Kila uamuzi wenye taarifa.'),
  summary: t('La gestion des restaurants, bars, cafés, traiteurs et groupes : salle, cuisine, recettes, stocks, achats, équipes et finances dans un même environnement. | Management for restaurants, bars, cafés, caterers and groups: floor, kitchen, recipes, stock, purchasing, teams and finance in one environment. | Usimamizi wa migahawa, baa, mikahawa, wahudumu wa matukio na vikundi: ukumbi, jikoni, mapishi, hifadhi, ununuzi, timu na fedha mahali pamoja.'),
  palette: { canvas: '#ffffff', surface: '#fbf1ea', ink: '#2b1410', primary: '#a8321c', onPrimary: '#ffffff', accent: '#f0a53a' },
  typography: 'MODERN',
  corners: 'ROUND',
  pattern: 'DOTS',
  logoMediaId: null,
  coverMediaId: m.ouverture,
});
// Markets are a commercial decision: left empty, the console shows it as missing.
export const settings = { defaultLocale: 'fr', locales: ['fr', 'en', 'sw'], markets: [], salesModes: ['QUOTE'] };

const lists = (id, title, lead, groups, look = {}) =>
  s(id, 'DETAIL_LISTS', { title: t(title), ...(lead ? { lead: t(lead) } : {}), groups }, { layout: 'CARDS', ...look });
const table = (id, title, lead, [a, b], rows, look = {}) =>
  s(id, 'REFERENCE_TABLE', { title: t(title), ...(lead ? { lead: t(lead) } : {}), columnA: t(a), columnB: t(b), rows }, look);
const flow = (id, title, lead, steps, look = {}) =>
  s(id, 'WORKFLOW_SHOWCASE', { title: t(title), lead: t(lead), steps }, { layout: 'STEPS', ...look });
const hero = (eyebrow, title, lead, extra = {}) => {
  const fields = { eyebrow: t(eyebrow), title: t(title), lead: t(lead), primaryLink: DEMO, ...extra };
  return s('ouverture', extra.media ? 'SPLIT_HERO' : 'EDITORIAL_HERO', fields, extra.media ? { layout: 'MEDIA_RIGHT' } : {});
};
const SURFACE = { tone: 'SURFACE' };

/** The photograph each page opens on. */
const OPENINGS = {
  establishments: ['terrasse', 'IMMERSIVE_HERO'],
  features: ['assiette', 'IMMERSIVE_HERO'],
  workflows: ['cuisine', 'IMMERSIVE_HERO'],
  management: ['cafe'],
  roles: ['restauratrice'],
  applications: ['caisse'],
  intelligence: ['analyse'],
  'multi-site': ['accueil'],
  offers: ['offre'],
  'getting-started': ['equipe'],
};

export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(
    'Okapi Restaurant | Okapi Restaurant | Okapi Restaurant', 0,
    'Okapi Restaurant — Gestion de restaurants et de bars | Okapi Restaurant — Restaurant and bar management | Okapi Restaurant — Usimamizi wa migahawa na baa',
    'Salle, cuisine, bar, recettes, stocks, achats, équipes et finances pour les restaurants, cafés, traiteurs et groupes. | Floor, kitchen, bar, recipes, stock, purchasing, teams and finance for restaurants, cafés, caterers and groups. | Ukumbi, jikoni, baa, mapishi, hifadhi, ununuzi, timu na fedha kwa migahawa, mikahawa na vikundi.',
    m.ouverture,
    [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Restaurants, bars, cafés, traiteurs, groupes | Restaurants, bars, cafés, caterers, groups | Migahawa, baa, mikahawa, matukio, vikundi'),
        title: t('Chaque service sous contrôle | Every service under control | Kila huduma chini ya udhibiti'),
        lead: t('Reliez la salle, la cuisine, le bar, les stocks et la gestion, du premier couvert à la clôture de caisse. | Connect the floor, kitchen, bar, stock and management, from the first cover to till closing. | Unganisha ukumbi, jikoni, baa, hifadhi na usimamizi, kutoka mteja wa kwanza hadi kufunga kaunta.'),
        media: m.ouverture,
        primaryLink: DEMO,
        secondaryLink: go('page:features', 'Voir les fonctionnalités | See the features | Tazama vipengele'),
      }, { spacing: 'SPACIOUS' }),
      s('metiers', 'AUDIENCES', {
        title: t('Pensé pour votre façon de servir | Designed for the way you serve | Imeundwa kwa namna unavyohudumia'),
        lead: t('Un bar, un fast-food et un traiteur n’ont ni le même rythme ni les mêmes contraintes. | A bar, a fast-food restaurant and a caterer have neither the same pace nor the same constraints. | Baa, mgahawa wa haraka na mhudumu wa matukio hawana kasi wala changamoto sawa.'),
        items: [
          it('Service à table | Table service | Huduma mezani', 'Restaurants traditionnels, gastronomiques et brasseries : tables, réservations, menus et additions. | Traditional and fine-dining restaurants, brasseries: tables, reservations, menus and bills. | Migahawa ya kawaida, ya kifahari na brasserie: meza, uhifadhi, menyu na bili.', { link: go('page:establishments', 'Restaurants | Restaurants | Migahawa') }),
          it('Service rapide et café | Quick service and café | Huduma ya haraka na mkahawa', 'Fast-foods, cafés, boulangeries et pizzerias : comptoir, formules et file de préparation. | Fast food, cafés, bakeries and pizzerias: counter, combos and preparation queue. | Chakula cha haraka, mikahawa, mikate na pizza: kaunta, vifurushi na foleni ya maandalizi.', { link: go('page:establishments', 'Restauration rapide | Quick service | Huduma ya haraka') }),
          it('Bars et lounges | Bars and lounges | Baa na lounge', 'Verres, bouteilles, cocktails et happy hours, avec les écarts de stock sous les yeux. | Glasses, bottles, cocktails and happy hours, with stock differences in view. | Glasi, chupa, kokteli na happy hour, huku tofauti za hifadhi zikionekana.', { link: go('page:establishments', 'Bars | Bars | Baa') }),
          it('Traiteurs et hôtels | Caterers and hotels | Matukio na hoteli', 'Devis, banquets, room service et rentabilité par événement. | Quotes, banquets, room service and profitability per event. | Makadirio, karamu, huduma ya chumbani na faida kwa tukio.', { link: go('page:establishments', 'Événementiel | Events | Matukio') }),
          it('Chaînes et franchises | Chains and franchises | Minyororo na franchise', 'Des recettes et des standards communs, chaque site comparé. | Shared recipes and standards, every site compared. | Mapishi na viwango vya pamoja, kila tawi hulinganishwa.', { link: go('page:multi-site', 'Multisite | Multi-site | Matawi mengi') }),
        ],
      }, { layout: 'ROWS' }),
      s('defis', 'INDUSTRY_CHALLENGES', {
        title: t('Ce qui fait perdre du temps et de la marge | What costs you time and margin | Kinachopoteza muda na faida'),
        items: [
          ['La salle, la cuisine et le bar se coordonnent à la voix | Floor, kitchen and bar coordinate by voice | Ukumbi, jikoni na baa huratibu kwa sauti', 'Chaque poste reçoit ses articles, les modifications et l’état réel des préparations. | Each station receives its items, changes and the real preparation status. | Kila kituo hupokea vitu vyake, mabadiliko na hali halisi ya maandalizi.'],
          ['Le coût réel d’un plat reste inconnu | The real cost of a dish is unknown | Gharama halisi ya chakula haijulikani', 'Les recettes sont reliées aux achats et aux stocks : coût théorique, coût observé, écart. | Recipes are linked to purchases and stock: theoretical cost, observed cost, difference. | Mapishi huunganishwa na ununuzi na hifadhi: gharama ya nadharia, halisi na tofauti.'],
          ['Les pertes se constatent trop tard | Losses are found too late | Upotevu hugunduliwa kwa kuchelewa', 'Origine, quantité, valeur et responsabilité suivies pour chaque perte. | Origin, quantity, value and responsibility followed for each loss. | Chanzo, kiasi, thamani na jukumu hufuatiliwa kwa kila upotevu.'],
          ['Les achats se font au jugé | Purchases are made by guesswork | Ununuzi hufanywa kwa kukisia', 'Stocks, réservations, ventes passées et besoins de production rapprochés avant de commander. | Stock, reservations, past sales and production needs compared before ordering. | Hifadhi, uhifadhi, mauzo ya awali na mahitaji hulinganishwa kabla ya kuagiza.'],
          ['Un bon chiffre d’affaires, une rentabilité floue | Good revenue, unclear profitability | Mapato mazuri, faida isiyo wazi', 'Ventes, consommations, personnel, commissions et remises lus ensemble. | Sales, consumption, staff, commissions and discounts read together. | Mauzo, matumizi, wafanyakazi, kamisheni na punguzo husomwa pamoja.'],
          ['Des équipes difficiles à planifier | Teams that are hard to schedule | Timu ngumu kupanga', 'Plannings, présences, remplacements et tâches suivis par service. | Schedules, attendance, replacements and tasks followed per service. | Ratiba, mahudhurio, mbadala na kazi hufuatiliwa kwa huduma.'],
          ['La qualité varie d’un jour ou d’un site à l’autre | Quality varies from day to day or site to site | Ubora hubadilika kwa siku au tawi', 'Fiches techniques, portions et standards partagés par tous. | Technical sheets, portions and standards shared by everyone. | Maelezo ya mapishi, sehemu na viwango hushirikiwa na wote.'],
          ['Des résultats dispersés entre établissements | Results scattered across establishments | Matokeo yaliyotawanyika kwenye matawi', 'Une vue consolidée, comparable par site, période, équipe et concept. | A consolidated view, comparable by site, period, team and concept. | Mtazamo wa pamoja, unaolinganishwa kwa tawi, kipindi, timu na dhana.'],
        ].map(([c, a]) => ({ challenge: t(c), answer: t(a) })),
      }, { ...SURFACE, layout: 'PAIRS' }),
      s('valeur', 'FEATURE_SHOWCASE', {
        title: t('Un même fil, de la table à la cuisine | One thread, from table to kitchen | Uzi mmoja, kutoka meza hadi jikoni'),
        items: [
          it('La cuisine voit tout, dans l’ordre | The kitchen sees everything, in order | Jikoni huona yote, kwa mpangilio', 'L’écran cuisine sépare les postes, affiche les modifications et signale les retards. | The kitchen display separates stations, shows changes and flags delays. | Skrini ya jikoni hutenganisha vituo, huonyesha mabadiliko na kuonya ucheleweshaji.', { media: m.cuisine }),
          it('Chaque assiette a son coût | Every plate has its cost | Kila sahani ina gharama yake', 'Ingrédients, rendements et prix d’achat donnent le coût par portion et la marge du plat. | Ingredients, yields and purchase prices give the cost per portion and the dish margin. | Viambato, mavuno na bei za ununuzi hutoa gharama kwa sehemu na faida ya chakula.', { media: m.assiette }),
          it('Le restaurateur garde la main | The owner stays in control | Mmiliki hubaki na udhibiti', 'Ventes, pertes, équipes et alertes, sur place comme à distance. | Sales, losses, teams and alerts, on site or remotely. | Mauzo, upotevu, timu na tahadhari, hapo au kwa mbali.', { media: m.restauratrice }),
        ],
      }, { layout: 'ALTERNATING' }),
      table('perimetre', 'Tout le périmètre d’Okapi Restaurant | The full scope of Okapi Restaurant | Wigo kamili wa Okapi Restaurant', null, ['Dimension | Dimension | Eneo', 'Ce qui est couvert | What is covered | Kinachojumuishwa'], [
        row('Commercial | Sales | Biashara', 'Menus, cartes, commandes, tables, réservations, ventes et encaissements | Menus, orders, tables, reservations, sales and payments | Menyu, oda, meza, uhifadhi, mauzo na malipo'),
        row('Service | Service | Huduma', 'Salle, comptoir, terrasse, bar, à emporter et livraison | Floor, counter, terrace, bar, takeaway and delivery | Ukumbi, kaunta, baraza, baa, kuchukua na uwasilishaji'),
        row('Production | Production | Uzalishaji', 'Cuisine, KDS, recettes, fiches techniques et rendements | Kitchen, KDS, recipes, technical sheets and yields | Jikoni, KDS, mapishi, maelezo na mavuno'),
        row('Approvisionnement | Supply | Ugavi', 'Fournisseurs, achats, réceptions, entrepôts, stocks et inventaires | Suppliers, purchasing, receiving, warehouses, stock and counts | Wasambazaji, ununuzi, upokeaji, maghala, hifadhi na hesabu'),
        row('Qualité | Quality | Ubora', 'Hygiène, températures, traçabilité et actions correctives | Hygiene, temperatures, traceability and corrective actions | Usafi, joto, ufuatiliaji na hatua za kurekebisha'),
        row('Équipes | Teams | Timu', 'Plannings, affectations, présences et responsabilités | Schedules, assignments, attendance and responsibilities | Ratiba, ugawaji, mahudhurio na majukumu'),
        row('Finance | Finance | Fedha', 'Ventes, achats, dépenses, coûts, marges et résultats | Sales, purchases, expenses, costs, margins and results | Mauzo, ununuzi, matumizi, gharama, faida na matokeo'),
        row('Relation client | Customers | Wateja', 'Réservations, profils, fidélité et événements | Reservations, profiles, loyalty and events | Uhifadhi, wasifu, uaminifu na matukio'),
        row('Pilotage et intelligence | Management and intelligence | Usimamizi na intelligence', 'Tableaux de bord, copilote, prévisions et automatisations | Dashboards, copilot, forecasts and automations | Dashibodi, copilot, utabiri na otomatiki'),
        row('Mobilité et multisite | Mobility and multi-site | Simu na matawi mengi', 'Applications par métier, marques, franchises et groupe | Applications per role, brands, franchises and group | Programu kwa kazi, chapa, franchise na kikundi'),
      ], SURFACE),
      cta('Maîtriser le service, valoriser les ressources, faire grandir le restaurant | Control service, make the most of resources, grow the restaurant | Dhibiti huduma, thamini rasilimali, kuza mgahawa'),
    ],
  ),

  establishments: page(
    'Établissements | Establishments | Aina za biashara', 10,
    'Établissements — Okapi Restaurant | Establishments — Okapi Restaurant | Biashara — Okapi Restaurant',
    'Restaurants, gastronomie, fast-foods, cafés, bars, brasseries, traiteurs, hôtels, chaînes et franchises. | Restaurants, fine dining, fast food, cafés, bars, brasseries, caterers, hotels, chains and franchises. | Migahawa, vyakula vya kifahari, haraka, mikahawa, baa, matukio, hoteli, minyororo na franchise.',
    m.terrasse,
    [
      hero('Dix modèles de restauration | Ten food service models | Aina kumi za biashara', 'Votre établissement a ses propres règles du jeu | Your establishment has its own rules | Biashara yako ina kanuni zake', 'Okapi Restaurant suit votre modèle de service, pas l’inverse. | Okapi Restaurant follows your service model, not the other way round. | Okapi Restaurant hufuata namna unavyohudumia, si kinyume chake.', { media: m.terrasse }),
      lists('modeles', 'Les établissements accompagnés | The establishments we serve | Biashara tunazohudumia', null, ESTABLISHMENTS),
      cta('Montrez-nous comment vous servez | Show us how you serve | Tuonyeshe unavyohudumia'),
    ],
  ),

  features: page(
    'Fonctionnalités | Features | Vipengele', 20,
    'Fonctionnalités — Okapi Restaurant | Features — Okapi Restaurant | Vipengele — Okapi Restaurant',
    'Carte, commandes, tables, réservations, cuisine, KDS, bar, recettes, stocks, achats, hygiène, événements et finance. | Menus, orders, tables, reservations, kitchen, KDS, bar, recipes, stock, purchasing, hygiene, events and finance. | Menyu, oda, meza, uhifadhi, jikoni, KDS, baa, mapishi, hifadhi, ununuzi, usafi, matukio na fedha.',
    m.cuisine,
    [
      hero('Salle, cuisine, gestion | Floor, kitchen, management | Ukumbi, jikoni, usimamizi', 'Tout ce qu’un service met en mouvement | Everything a service sets in motion | Kila kitu huduma inachoendesha', 'Les domaines de la restauration, reliés autour de la commande, de la recette et du stock. | The domains of food service, connected around the order, the recipe and the stock. | Maeneo ya mgahawa, yaliyounganishwa kuzunguka oda, pishi na hifadhi.'),
      ...DOMAIN_FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { layout: 'ACCORDION', tone: i % 2 ? 'SURFACE' : 'CANVAS' })),
      cta('Choisissez ce dont votre restaurant a besoin | Choose what your restaurant needs | Chagua kinachohitajika na mgahawa wako'),
    ],
  ),

  workflows: page(
    'Parcours métier | Workflows | Michakato', 30,
    'Parcours métier — Okapi Restaurant | Workflows — Okapi Restaurant | Michakato — Okapi Restaurant',
    'Service en salle, cuisine, achats, production, inventaire, livraison et réservation, avec leurs exceptions. | Table service, kitchen, purchasing, production, stock count, delivery and reservation, with their exceptions. | Huduma ya ukumbi, jikoni, ununuzi, uzalishaji, hesabu, uwasilishaji na uhifadhi, pamoja na hali maalumu.',
    m.assiette,
    [
      hero('Sept cycles, un seul service | Seven cycles, one service | Mizunguko saba, huduma moja', 'De l’accueil à la table prête pour le suivant | From the welcome to the table ready for the next guest | Kutoka mapokezi hadi meza tayari kwa mgeni mwingine', 'Des étapes claires, des responsables connus, des exceptions prévues. | Clear steps, known responsibilities, planned exceptions. | Hatua wazi, wahusika wanaojulikana, hali maalumu zilizopangwa.'),
      flow('service', 'Le service en salle | Table service | Huduma ya ukumbini', 'Quatorze étapes, sans rupture entre la salle et la cuisine. | Fourteen steps, with no break between floor and kitchen. | Hatua kumi na nne, bila kukatika kati ya ukumbi na jikoni.', O.SERVICE),
      flow('cuisine', 'La commande en cuisine | The order in the kitchen | Oda jikoni', 'Du ticket reçu au plat remis. | From the ticket received to the dish handed over. | Kutoka tiketi hadi chakula kukabidhiwa.', O.KITCHEN, SURFACE),
      lists('cycles', 'Les autres cycles | The other cycles | Mizunguko mingine', null, O.CYCLES, { layout: 'COLUMNS' }),
      table('exceptions', 'Les imprévus et les opérations sensibles | Surprises and sensitive operations | Yasiyotarajiwa na shughuli nyeti', 'Une autorisation, une justification, une trace. | An authorisation, a justification, a trace. | Idhini, sababu, kumbukumbu.', ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], O.EXCEPTIONS, SURFACE),
      cta('Rejouons ensemble votre dernier service | Let’s replay your last service together | Turudie pamoja huduma yako ya mwisho'),
    ],
  ),

  management: page(
    'Pilotage | Management | Usimamizi', 40,
    'Pilotage et indicateurs — Okapi Restaurant | Management and indicators — Okapi Restaurant | Usimamizi na viashiria — Okapi Restaurant',
    'Cinq tableaux de bord, douze familles d’indicateurs et l’analyse de la carte par popularité et par marge. | Five dashboards, twelve indicator families and menu analysis by popularity and margin. | Dashibodi tano, makundi kumi na mawili ya viashiria na uchambuzi wa menyu.',
    m.restauratrice,
    [
      hero('Tableaux de bord et analyse de la carte | Dashboards and menu analysis | Dashibodi na uchambuzi wa menyu', 'Savoir ce qui se vend, et ce qui rapporte | Know what sells, and what pays | Jua kinachouzwa, na kinacholipa', 'Du service en cours au résultat du mois. | From the current service to the month’s result. | Kutoka huduma inayoendelea hadi matokeo ya mwezi.', { media: m.restauratrice }),
      lists('tableaux', 'Cinq tableaux de bord | Five dashboards | Dashibodi tano', null, O.DASHBOARDS, { layout: 'COLUMNS' }),
      table('carte', 'Votre carte en quatre familles | Your menu in four families | Menyu yako katika makundi manne', 'Popularité et contribution à la marge, pour décider plat par plat. | Popularity and contribution to margin, to decide dish by dish. | Umaarufu na mchango wa faida, kuamua chakula kwa chakula.', ['Vos plats | Your dishes | Vyakula vyako', 'La décision à étudier | The decision to consider | Uamuzi wa kuzingatia'], O.MENU_ANALYSIS, SURFACE),
      table('indicateurs', 'Les indicateurs suivis | Indicators tracked | Viashiria vinavyofuatiliwa', null, ['Domaine | Domain | Eneo', 'Indicateurs | Indicators | Viashiria'], O.KPIS),
      lists('gestion', 'La gestion de l’établissement | Running the establishment | Kuendesha biashara', null, O.MANAGEMENT, SURFACE),
      cta('Regardez votre carte sous l’angle de la marge | Look at your menu through its margin | Tazama menyu yako kwa upande wa faida'),
    ],
  ),

  roles: page(
    'Par métier | By role | Kwa kazi', 50,
    'Une interface par métier — Okapi Restaurant | An interface per role — Okapi Restaurant | Skrini kwa kila kazi — Okapi Restaurant',
    'Dirigeant, directeur, salle, serveur, chef, cuisinier, barman, magasinier, acheteur et finance : chacun ses écrans. | Owner, manager, floor, server, chef, cook, bartender, storekeeper, buyer and finance: each their own screens. | Mmiliki, meneja, ukumbi, mhudumu, mpishi, baa, ghala, mnunuzi na fedha: kila mmoja skrini zake.',
    m.cuisine,
    [
      hero('Dix métiers, dix expériences | Ten roles, ten experiences | Kazi kumi, skrini kumi', 'Un serveur et un acheteur n’ouvrent pas le même écran | A server and a buyer do not open the same screen | Mhudumu na mnunuzi hawafungui skrini moja', 'La vitesse pour la caisse, la cuisine et le service. La clarté pour la direction. | Speed for the till, kitchen and service. Clarity for management. | Kasi kwa kaunta, jikoni na huduma. Uwazi kwa uongozi.', { media: m.cuisine }),
      lists('metiers', 'Ce que chacun retrouve | What each person finds | Kile kila mmoja anachopata', null, O.ROLES),
      s('ergonomie', 'VERTICAL_BENEFITS', {
        title: t('Une même façon de travailler partout | One way of working everywhere | Namna moja ya kufanya kazi kila mahali'),
        items: [
          it('L’action d’abord | Action first | Kitendo kwanza', 'Les gestes principaux restent immédiatement accessibles. | Main actions stay immediately within reach. | Vitendo vikuu hubaki karibu.'),
          it('Des états clairs | Clear statuses | Hali zilizo wazi', 'Chaque commande, table ou contrôle affiche où il en est. | Every order, table or check shows where it stands. | Kila oda, meza au ukaguzi huonyesha ulipo.'),
          it('Du tactile au bureau | From touch to desk | Kutoka kugusa hadi mezani', 'Les écrans s’adaptent au terminal, à la tablette et à l’ordinateur. | Screens adapt to the terminal, tablet and computer. | Skrini hulingana na kifaa, tableti na kompyuta.'),
        ],
      }, SURFACE),
      cta('Mettez l’outil entre les mains de vos équipes | Put the tool in your teams’ hands | Wape timu zako zana hii'),
    ],
  ),

  applications: page(
    'Applications | Applications | Programu', 60,
    'Applications et mobilité — Okapi Restaurant | Applications and mobility — Okapi Restaurant | Programu na simu — Okapi Restaurant',
    'Web, POS, KDS, Operations, Desktop, portail de commande et applications mobiles pour toute l’équipe. | Web, POS, KDS, Operations, Desktop, ordering portal and mobile apps for the whole team. | Web, POS, KDS, Operations, Desktop, lango la kuagiza na programu za simu kwa timu nzima.',
    m.cuisine,
    [
      hero('Web, POS, KDS, mobile | Web, POS, KDS, mobile | Web, POS, KDS, simu', 'À la caisse, en cuisine, en terrasse | At the till, in the kitchen, on the terrace | Kaunta, jikoni, barazani', 'Chaque application répond à un moment du travail, avec les mêmes données. | Each application answers a moment of work, with the same data. | Kila programu hujibu wakati fulani wa kazi, kwa data zilezile.'),
      lists('applications', 'Les applications de l’établissement | The establishment’s applications | Programu za biashara', null, X.APPLICATIONS),
      lists('mobile', 'Les applications mobiles | Mobile applications | Programu za simu', 'Pour travailler là où le service se passe. | To work where service happens. | Kufanya kazi pale huduma inapofanyika.', X.MOBILE, SURFACE),
      cta('Essayez la prise de commande avec nous | Try order taking with us | Jaribu kupokea oda pamoja nasi'),
    ],
  ),

  intelligence: page(
    'Intelligence | Intelligence | Intelligence', 70,
    'Intelligence et automatisations — Okapi Restaurant | Intelligence and automations — Okapi Restaurant | Intelligence na otomatiki — Okapi Restaurant',
    'Prévision de la demande, analyse de la carte, copilote, anomalies et automatisations pour la restauration. | Demand forecasting, menu analysis, copilot, anomalies and automations for food service. | Utabiri wa mahitaji, uchambuzi wa menyu, copilot, kasoro na otomatiki kwa migahawa.',
    null,
    [
      hero('Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Préparer demain avec ce que vous a appris hier | Prepare tomorrow with what yesterday taught you | Andaa kesho kwa ulichojifunza jana', 'Prévoir l’affluence, surveiller les coûts, comprendre les retards. | Forecast busy periods, watch costs, understand delays. | Tabiri wingi wa wateja, fuatilia gharama, elewa ucheleweshaji.'),
      lists('copilote', 'Demandez-le au copilote | Ask the copilot | Muulize Copilot', 'En langage naturel, avec les explications. | In natural language, with explanations. | Kwa lugha ya kawaida, pamoja na maelezo.', X.COPILOT, { layout: 'COLUMNS' }),
      lists('analyses', 'Huit domaines d’analyse | Eight areas of analysis | Maeneo manane ya uchambuzi', null, X.INTELLIGENCE, SURFACE),
      lists('automatisations', 'Ce qui se fait tout seul | What runs by itself | Kinachojiendesha', 'Selon vos règles : établissement, produit, seuil, montant, période ou rôle. | Under your rules: establishment, product, threshold, amount, period or role. | Kwa kanuni zako: tawi, bidhaa, kiwango, kiasi, kipindi au jukumu.', X.AUTOMATIONS),
      s('limites', 'LEGAL_NOTICE', {
        title: t('Vous gardez la décision | You keep the decision | Uamuzi ni wako'),
        body: t('Les alertes et les recommandations aident à l’analyse. Les actions sensibles peuvent être soumises à une approbation humaine avant leur exécution. | Alerts and recommendations support analysis. Sensitive actions can be submitted for human approval before they run. | Tahadhari na mapendekezo husaidia uchambuzi. Hatua nyeti zinaweza kuhitaji idhini ya binadamu kabla ya kutekelezwa.'),
      }, { spacing: 'COMPACT' }),
      cta('Posez vos questions au copilote | Put your questions to the copilot | Muulize Copilot maswali yako'),
    ],
  ),

  'multi-site': page(
    'Multisite | Multi-site | Matawi mengi', 80,
    'Multisite et franchises — Okapi Restaurant | Multi-site and franchises — Okapi Restaurant | Matawi na franchise — Okapi Restaurant',
    'Du premier restaurant au groupe : espaces, marques, achats centralisés, recettes communes, franchises et gouvernance. | From the first restaurant to the group: areas, brands, central purchasing, shared recipes, franchises and governance. | Kutoka mgahawa wa kwanza hadi kikundi: maeneo, chapa, ununuzi wa kati, mapishi ya pamoja na franchise.',
    m.terrasse,
    [
      hero('Du premier restaurant au groupe | From the first restaurant to the group | Kutoka mgahawa wa kwanza hadi kikundi', 'Ouvrir un nouveau site sans perdre votre signature | Open a new site without losing your signature | Fungua tawi jipya bila kupoteza utambulisho wako', 'Vos recettes, vos standards et vos contrôles vous suivent. | Your recipes, standards and checks follow you. | Mapishi, viwango na ukaguzi wako hukufuata.', { media: m.terrasse }),
      lists('niveaux', 'Chaque étape de votre croissance | Every stage of your growth | Kila hatua ya ukuaji wako', null, X.MULTISITE),
      cta('Parlons de votre prochain établissement | Let’s talk about your next establishment | Tuzungumzie tawi lako lijalo'),
    ],
  ),

  offers: page(
    'Offres | Offers | Ofa', 90,
    'Offres — Okapi Restaurant | Offers — Okapi Restaurant | Ofa — Okapi Restaurant',
    'Lite, Professional, Business et Enterprise : une offre selon vos établissements, vos postes et vos capacités. | Lite, Professional, Business and Enterprise: an offer based on your establishments, workstations and capabilities. | Lite, Professional, Business na Enterprise: ofa kulingana na matawi, vituo na uwezo wako.',
    null,
    [
      hero('Lite, Professional, Business, Enterprise | Lite, Professional, Business, Enterprise | Lite, Professional, Business, Enterprise', 'Un petit restaurant n’a pas les besoins d’un groupe | A small restaurant does not have a group’s needs | Mgahawa mdogo hauna mahitaji ya kikundi', 'Vous choisissez un niveau adapté, puis vous ajoutez ce qui vous sert. | Choose a suitable level, then add what serves you. | Chagua kiwango kinachofaa, kisha ongeza unachohitaji.', { secondaryLink: CONTACT }),
      lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, X.OFFERS),
      table('segments', 'Par où commencer | Where to start | Pa kuanzia', null, ['Votre établissement | Your establishment | Biashara yako', 'Vos besoins principaux | Your main needs | Mahitaji yako makuu'], X.SEGMENTS, SURFACE),
      lists('options', 'À ajouter selon vos besoins | Add as you need | Ongeza unavyohitaji', null, X.OPTIONS, { layout: 'COLUMNS' }),
      s('tarif', 'VERTICAL_BENEFITS', { title: t('Ce qui détermine votre tarif | What determines your price | Kinachoamua bei yako'), lead: t('Votre tarif est confirmé dans une proposition. | Your price is confirmed in a proposal. | Bei yako huthibitishwa katika pendekezo.'), items: X.PRICE_DRIVERS }, SURFACE),
      cta('Composons votre offre | Let’s build your offer | Tutengeneze ofa yako'),
    ],
  ),

  'getting-started': page(
    'Mise en place | Getting started | Kuanza', 100,
    'Mise en place — Okapi Restaurant | Getting started — Okapi Restaurant | Kuanza — Okapi Restaurant',
    'Carte, recettes, équipements, formation et premiers services : comment démarrer avec Okapi Restaurant. | Menu, recipes, equipment, training and first services: how to start with Okapi Restaurant. | Menyu, mapishi, vifaa, mafunzo na huduma za kwanza: jinsi ya kuanza na Okapi Restaurant.',
    null,
    [
      hero('Mise en place | Getting started | Kuanza', 'Prêt avant le premier client | Ready before the first guest | Tayari kabla ya mteja wa kwanza', 'Votre carte, vos recettes et vos postes sont vérifiés avant d’ouvrir le service. | Your menu, recipes and stations are checked before service opens. | Menyu, mapishi na vituo vyako hukaguliwa kabla ya kuanza huduma.', { primaryLink: CONTACT }),
      flow('etapes', 'Neuf étapes | Nine steps | Hatua tisa', 'De la visite de votre établissement au suivi dans la durée. | From the visit to your establishment to long-term follow-up. | Kutoka kutembelea biashara yako hadi ufuatiliaji wa muda mrefu.', X.ONBOARDING),
      cta('Préparons votre ouverture | Let’s prepare your opening | Tuandae ufunguzi wako'),
    ],
  ),
});
