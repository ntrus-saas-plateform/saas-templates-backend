/**
 * Okapi Distribution: every public page of the product, from its product file.
 * No price, figure, customer or certification is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, s, sheetsOf, showcase, SURFACE, t, table } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'DISTRIBUTION';
export const SLUG = 'okapi-distribution';
export const MEDIA = photos('colis', 'technicien', 'terrain', 'magasinier', 'allees', 'entrepot', 'accord', 'comptes', 'responsable', 'atelier', 'cliente', 'analyse', 'institution', 'projet', 'solutions', 'commercante');

const NAME = 'Okapi Distribution';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Chaque territoire a un responsable, chaque livraison une preuve. | Every territory has an owner, every delivery a proof. | Kila eneo lina mhusika, kila mzigo una ushahidi.'),
  summary: t('La gestion des réseaux de distribution : territoires, partenaires, prévision et allocation, vente terrain, entrepôts, flotte, livraisons, crédit et rentabilité par circuit. | Distribution network management: territories, partners, planning and allocation, field sales, warehouses, fleet, deliveries, credit and profitability by route. | Usimamizi wa mitandao ya usambazaji: maeneo, washirika, utabiri na mgawanyo, mauzo ya nje, maghala, magari, mizigo, mikopo na faida.'),
  palette: { canvas: '#ffffff', surface: '#eaf4f8', ink: '#08202b', primary: '#0a6080', onPrimary: '#ffffff', accent: '#ff8a3a' },
  typography: 'TECHNICAL',
  corners: 'SOFT',
  pattern: 'WAVES',
  logoMediaId: null,
  coverMediaId: m.terrain,
});

const OPENINGS = {
  networks: ['entrepot', 'IMMERSIVE_HERO'],
  territories: ['technicien'],
  partners: ['accord', 'IMMERSIVE_HERO'],
  features: ['allees', 'IMMERSIVE_HERO'],
  workflows: ['colis', 'IMMERSIVE_HERO'],
  management: ['comptes'],
  roles: ['responsable'],
  applications: ['cliente'],
  intelligence: ['analyse'],
  'multi-site': ['atelier', 'IMMERSIVE_HERO'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Réseaux, territoires et livraisons | ${NAME} — Networks, territories and deliveries | ${NAME} — Mitandao, maeneo na mizigo`,
    'Territoires, partenaires, allocation, vente terrain, entrepôts, flotte et preuves de livraison pour les distributeurs. | Territories, partners, allocation, field sales, warehouses, fleet and proof of delivery for distributors. | Maeneo, washirika, mgawanyo, mauzo ya nje, maghala, magari na ushahidi wa mizigo.', m.terrain, [
      s('ouverture', 'SPLIT_HERO', {
        eyebrow: t('Distributeurs locaux, nationaux et importateurs | Local, national and importing distributors | Wasambazaji wa eneo, taifa na waagizaji'),
        title: t('Présent dans la dernière boutique du dernier quartier | Present in the last shop of the last neighbourhood | Kuwepo katika duka la mwisho la mtaa wa mwisho'),
        lead: t('Un produit n’existe que là où on le trouve. Okapi Distribution relie vos territoires, vos partenaires, vos dépôts et vos routes. | A product only exists where it can be found. Okapi Distribution connects your territories, partners, depots and roads. | Bidhaa huwepo pale tu inapopatikana. Okapi Distribution huunganisha maeneo, washirika, depo na njia zako.'),
        media: m.terrain, primaryLink: DEMO,
        secondaryLink: go('page:territories', 'Voir les territoires | See the territories | Ona maeneo'),
      }, { spacing: 'SPACIOUS' }),
      flow('chaine', 'Six maillons, un seul fil | Six links, one thread | Viungo sita, uzi mmoja', 'Du port au comptoir, chacun sait ce que fait le suivant. | From port to counter, everyone knows what the next one does. | Kutoka bandari hadi kaunta, kila mmoja anajua anachofanya mwingine.', D.LEVELS, SURFACE),
      showcase('journee', 'Une tournée ordinaire | An ordinary round | Safari ya kawaida', [
        it('6 h, le dépôt | 6 am, the depot | Saa 12 asubuhi, depo', 'Le camion se charge à l’envers de la route. Le premier client sort en premier. | The truck is loaded in reverse road order. The first customer comes out first. | Lori hupakiwa kinyume cha njia. Mteja wa kwanza hutoka kwanza.', { media: m.magasinier }),
        it('11 h, le terrain | 11 am, the field | Saa 5 asubuhi, nje', 'Pas de réseau dans la commune. La commande s’enregistre quand même. | No network in the area. The order is saved anyway. | Hakuna mtandao mtaani. Oda huhifadhiwa hata hivyo.', { media: m.technicien }),
        it('16 h, le comptoir | 4 pm, the counter | Saa 10 jioni, kaunta', 'La commerçante compte, signe, range. Elle ne manquera de rien demain. | The shopkeeper counts, signs, stores. Nothing will be missing tomorrow. | Mfanyabiashara huhesabu, husaini, hupanga. Kesho hakitakosekana kitu.', { media: m.commercante }),
      ]),
      challenges('Ce qui se dit au siège | What is said at head office | Yanayosemwa makao makuu', [
        ['« Il y a du stock, mais pas là où on le demande. » | “There is stock, but not where it’s wanted.” | “Hifadhi ipo, lakini si inapohitajika.”', 'Les dépôts se voient entre eux ; le transfert est proposé avant l’achat. | Depots see one another; a transfer is suggested before a purchase. | Depo huonana; uhamisho hupendekezwa kabla ya kununua.'],
        ['« Deux commerciaux sont passés chez le même client. » | “Two salespeople visited the same customer.” | “Wauzaji wawili walimtembelea mteja mmoja.”', 'Un point de vente appartient à un seul portefeuille à la fois. | A point of sale belongs to one portfolio at a time. | Sehemu ya mauzo iko kwa mhusika mmoja kwa wakati.'],
        ['« Ce distributeur vend beaucoup, mais gagne-t-on avec lui ? » | “That distributor sells a lot, but do we earn?” | “Msambazaji huyu huuza sana, je tunapata faida?”', 'La marge s’affiche après transport, remises et crédit. | Margin shows after transport, discounts and credit. | Faida huonekana baada ya usafiri, punguzo na mkopo.'],
        ['« Le client jure qu’il n’a rien reçu. » | “The customer swears nothing arrived.” | “Mteja anaapa hakupokea kitu.”', 'Heure, lieu, quantité, signature : la preuve est dans le dossier. | Time, place, quantity, signature: the proof is on file. | Saa, mahali, idadi, saini: ushahidi upo.'],
        ['« On découvre la rupture quand la région appelle. » | “We learn of the shortage when the region calls.” | “Tunajua upungufu kanda inapopiga simu.”', 'Le besoin de chaque territoire est anticipé, dépôt par dépôt. | Each territory’s need is anticipated, depot by depot. | Mahitaji ya kila eneo hutabiriwa, depo kwa depo.'],
        ['« Il n’y a que cent cartons, qui les reçoit ? » | “There are only a hundred cartons, who gets them?” | “Kuna katoni mia tu, nani apate?”', 'L’allocation suit une règle écrite, visible par tous. | Allocation follows a written rule, visible to all. | Mgawanyo hufuata kanuni iliyoandikwa, inayoonekana kwa wote.'],
      ], { tone: 'CANVAS' }),
      audiences('Où commence votre réseau ? | Where does your network start? | Mtandao wako unaanzia wapi?', null, [
        it('Sur le terrain | In the field | Nje', 'Des zones à couvrir, des visites à rythmer. | Zones to cover, visits to pace. | Maeneo ya kufikia, ziara za kupanga.', { link: go('page:territories', 'Couvrir un territoire | Cover a territory | Kufikia eneo') }),
        it('Avec des partenaires | With partners | Na washirika', 'Des distributeurs à choisir, outiller, animer. | Distributors to choose, equip and support. | Wasambazaji wa kuchagua, kuwapa zana, kuwasaidia.', { link: go('page:partners', 'Bâtir le réseau | Build the network | Jenga mtandao') }),
        it('Au port | At the port | Bandarini', 'Des arrivages à répartir entre les régions. | Arrivals to share between regions. | Mizigo ya kugawa kati ya kanda.', { link: go('page:workflows', 'Voir l’allocation | See allocation | Ona mgawanyo') }),
      ], SURFACE),
      benefits('valeur', 'Un réseau que l’on tient | A network you can hold | Mtandao unaoushikilia', null, [
        it('Couvrir | Cover | Fikia', 'Les zones blanches deviennent des noms et des visites. | Blank zones become names and visits. | Maeneo tupu huwa majina na ziara.'),
        it('Servir | Serve | Hudumia', 'La commande promise est la commande livrée. | The promised order is the delivered order. | Oda iliyoahidiwa ndiyo iliyofika.'),
        it('Répartir | Share | Gawa', 'Chaque région reçoit sa juste part. | Each region gets its fair share. | Kila kanda hupata sehemu yake.'),
        it('Gagner | Earn | Pata faida', 'Une route se juge à ce qu’elle laisse. | A route is judged by what it leaves. | Njia hupimwa kwa faida inayobaki.'),
      ]),
      cta('Montrez-nous votre carte | Show us your map | Tuonyeshe ramani yako'),
    ]),
  ...sheetsOf(NAME, m, {
    networks: { title: 'Réseaux servis | Networks served | Mitandao', order: 10, seo: 'Distributeurs, importateurs et exclusifs | Distributors, importers, exclusives | Wasambazaji na waagizaji',
      description: 'Généraliste, grande consommation, importateur, exclusif, régional, national et distribution spécialisée. | General, consumer goods, importer, exclusive, regional, national and specialist distribution. | Aina sita za usambazaji.', media: 'entrepot',
      hero: ['Six modèles | Six models | Aina sita', 'Vous ne vendez pas seulement, vous rendez disponible | You don’t just sell, you make available | Huuzi tu, unafanya bidhaa ipatikane', 'C’est ce qui sépare un distributeur d’un grossiste : le marché vient à lui parce qu’il va au marché. | That separates a distributor from a wholesaler: the market comes because the distributor goes to it. | Hiki ndicho hutofautisha msambazaji na muuzaji wa jumla.'],
      body: [lists('modeles', 'Votre modèle | Your model | Aina yako', null, D.NETWORKS), table('priorites', 'Ce que vous cherchez d’abord | What you look for first | Unachotafuta kwanza', null, ['Profil | Profile | Wasifu', 'Besoin principal | Main need | Hitaji kuu'], D.PROFILES, SURFACE), notice('Vos clients viennent surtout acheter chez vous, en volume ? Okapi Wholesale vous ira mieux. | Do your customers mostly come to you to buy in volume? Okapi Wholesale will suit you better. | Wateja huja kwako kununua kwa wingi? Okapi Wholesale itakufaa zaidi.', 'Un autre modèle ? | Another model? | Aina nyingine?')],
      cta: 'Quel réseau construisez-vous ? | What network are you building? | Unajenga mtandao gani?' },
    territories: { title: 'Territoires | Territories | Maeneo', order: 12, seo: 'Territoires, couverture et points de vente | Territories, coverage and points of sale | Maeneo na ufikiaji',
      description: 'Découper, attribuer, recenser, rythmer les visites et mesurer la présence réelle, du pays au quartier. | Divide, assign, list, pace visits and measure real presence, from country to neighbourhood. | Gawa, kabidhi, orodhesha, panga ziara na pima uwepo.', media: 'technicien',
      hero: ['Territoires | Territories | Maeneo', 'Un marché se gagne rue par rue | A market is won street by street | Soko hushindwa mtaa kwa mtaa', 'Commencez par savoir où vous n’êtes pas encore. | Start by knowing where you are not yet. | Anza kwa kujua ambapo haupo bado.'],
      body: [lists('decoupage', 'Trois verbes | Three verbs | Vitenzi vitatu', null, D.TERRITORY, { layout: 'COLUMNS' }), flow('couvrir', 'Conquérir une zone | Winning a zone | Kushinda eneo', 'Huit étapes, puis on recommence, mieux. | Eight steps, then again, better. | Hatua nane, kisha tena, vizuri zaidi.', D.COVERAGE, { ...SURFACE, layout: 'TIMELINE' }), flow('visite', 'Réussir une visite | Making a visit count | Ziara yenye mafanikio', 'Sept gestes au comptoir du client. | Seven actions at the customer’s counter. | Hatua saba kwenye kaunta ya mteja.', D.FIELD)],
      cta: 'Dessinons votre premier secteur | Let’s draw your first area | Tuchore eneo lako la kwanza' },
    partners: { title: 'Partenaires | Partners | Washirika', order: 15, seo: 'Distributeurs, revendeurs et portail | Distributors, resellers and portal | Wasambazaji, wauzaji na lango',
      description: 'Choisir, qualifier, équiper et animer vos distributeurs, avec contrats, objectifs et portail partenaire. | Choose, qualify, equip and support your distributors, with contracts, targets and a partner portal. | Chagua, tathmini, wezesha na saidia wasambazaji wako.', media: 'accord',
      hero: ['Partenaires | Partners | Washirika', 'Ils portent votre marque plus loin que vous | They carry your brand further than you can | Wanabeba chapa yako mbali kuliko wewe', 'Donnez-leur un territoire clair, des prix justes et des réponses rapides. | Give them a clear territory, fair prices and quick answers. | Wape eneo wazi, bei za haki na majibu ya haraka.'],
      body: [flow('accueillir', 'Accueillir un distributeur | Welcoming a distributor | Kumkaribisha msambazaji', 'Neuf étapes, du premier contact à la troisième commande. | Nine steps, from first contact to third order. | Hatua tisa, kutoka mawasiliano hadi oda ya tatu.', D.PARTNER, { layout: 'TIMELINE' }), lists('relation', 'Une relation outillée | A well-equipped relationship | Uhusiano wenye zana', null, D.PARTNERSHIP, { ...SURFACE, layout: 'COLUMNS' }), flow('commande', 'Sa commande, vue par lui | Its order, from its side | Oda yake, kwa mtazamo wake', 'Huit moments, sans un appel. | Eight moments, without a call. | Hatua nane, bila simu.', D.ORDER)],
      cta: 'Équipons votre meilleur distributeur | Let’s equip your best distributor | Tumwezeshe msambazaji wako bora' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Réseau, circuits, prix, prévision, allocation, vente terrain, préparation, flotte, livraisons, retours, crédit et traçabilité. | Network, routes, prices, planning, allocation, field sales, picking, fleet, deliveries, returns, credit, traceability. | Mtandao, njia, bei, utabiri, mgawanyo, mauzo, magari, mizigo na mikopo.', media: 'allees',
      hero: ['Dix-sept domaines | Seventeen domains | Maeneo kumi na saba', 'Le commerce, l’entrepôt et la route se parlent enfin | Sales, warehouse and road finally talk | Mauzo, ghala na barabara huzungumza', 'Une promesse faite au client devient une tâche au dépôt, puis un arrêt sur la tournée. | A promise to a customer becomes a depot task, then a stop on the round. | Ahadi kwa mteja huwa kazi depo, kisha kituo kwenye safari.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'ACCORDION' : 'CARDS' })),
      cta: 'Où votre chaîne casse-t-elle ? | Where does your chain break? | Mnyororo wako hukatika wapi?' },
    workflows: { seo: 'Allocation, tournées, retours | Allocation, rounds, returns | Mgawanyo, safari, marejesho', description: 'Allouer entre dépôts, livrer une tournée, traiter un retour et dix situations de terrain. | Allocate between depots, deliver a round, handle a return and ten field situations. | Gawa kati ya depo, wasilisha, pokea marejesho na hali kumi.', media: 'colis',
      hero: ['Opérations | Operations | Shughuli', 'La route réserve des surprises. Pas la méthode. | The road holds surprises. The method does not. | Barabara ina mshangao. Njia ya kazi haina.', 'Pont coupé, client absent, carton abîmé : chacun sait quoi faire. | Bridge out, customer absent, damaged carton: everyone knows what to do. | Daraja limekatika, mteja hayupo: kila mtu anajua la kufanya.', { secondaryLink: go('page:partners', 'Voir la commande partenaire | See the partner order | Ona oda ya mshirika') }],
      body: [
        flow('allouer', 'Répartir ce qui est rare | Sharing what is scarce | Kugawa kilicho adimu', 'Une règle, puis une décision. | A rule, then a decision. | Kanuni, kisha uamuzi.', D.ALLOCATION),
        flow('tournee', 'Une tournée complète | A full round | Safari kamili', 'Du regroupement des commandes au coût du retour. | From grouping orders to the cost of the return. | Kutoka kupanga oda hadi gharama ya kurudi.', D.ROUND, { ...SURFACE, layout: 'TIMELINE' }),
        flow('retours', 'Reprendre une marchandise | Taking goods back | Kurudisha bidhaa', 'Rien ne revient en stock sans avoir été regardé. | Nothing returns to stock without being looked at. | Hakuna kinachorudi stoo bila kukaguliwa.', D.RETURNS),
        table('exceptions', 'Dix imprévus | Ten surprises | Dharura kumi', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS, SURFACE),
      ],
      cta: 'Embarquez avec nous sur une tournée | Ride along with us on a round | Panda nasi kwenye safari' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Sept tableaux de bord et seize indicateurs : couverture, densité, service, premier passage, remplissage et marge par territoire. | Seven dashboards and sixteen indicators: coverage, density, service, first attempt, fill rate, margin by territory. | Dashibodi saba na viashiria kumi na sita.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Combien coûte votre dernier kilomètre ? | What does your last kilometre cost? | Kilomita yako ya mwisho inagharimu kiasi gani?', 'La réponse change la carte, les prix et parfois les partenaires. | The answer changes the map, the prices and sometimes the partners. | Jibu hubadilisha ramani, bei na wakati mwingine washirika.'],
      body: [lists('tableaux', 'Sept tableaux de bord | Seven dashboards | Dashibodi saba', null, D.DASHBOARDS), table('indicateurs', 'Seize indicateurs | Sixteen indicators | Viashiria kumi na sita', 'Par territoire, partenaire, dépôt, commercial, véhicule ou circuit, selon les droits. | By territory, partner, depot, salesperson, vehicle or route, depending on rights. | Kwa eneo, mshirika, depo, muuzaji, gari au njia, kulingana na haki.', ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Calculons une route ensemble | Let’s cost a route together | Tuhesabu njia moja pamoja' },
    roles: { seo: 'Territoires, dépôts, flotte et partenaires | Territories, depots, fleet, partners | Maeneo, depo, magari, washirika', description: 'Direction, territoire, vente terrain, planification, dépôt, flotte, livraison, finance et partenaires. | Management, territory, field sales, planning, depot, fleet, delivery, finance and partners. | Uongozi, eneo, mauzo, mipango, depo, magari, uwasilishaji, fedha na washirika.', media: 'responsable',
      hero: ['Neuf métiers | Nine roles | Kazi tisa', 'Loin les uns des autres, jamais isolés | Far apart, never isolated | Mbali, lakini kamwe si peke yao', 'La même information, à la taille de chaque responsabilité. | The same information, sized to each responsibility. | Taarifa ileile, kwa kila jukumu.'],
      body: [lists('metiers', 'Ce que chacun emporte | What each person carries | Anachobeba kila mmoja', null, D.ROLES)],
      cta: 'Réunissez le siège et le terrain | Bring head office and field together | Kutanisha makao makuu na nje' },
    applications: { seo: 'Applications et mode hors connexion | Applications and offline mode | Programu na kazi bila mtandao', description: 'Huit espaces de travail, sept applications mobiles et le travail hors connexion. | Eight workspaces, seven mobile apps and offline work. | Maeneo manane ya kazi, programu saba za simu na kazi bila mtandao.', media: 'cliente',
      hero: ['Quinze applications | Fifteen applications | Programu kumi na tano', 'Le réseau tombe, la tournée continue | The network drops, the round goes on | Mtandao hukatika, safari huendelea', 'Tout ce qui peut attendre se synchronise plus tard. Le client, lui, n’attend pas. | What can wait synchronises later. The customer does not wait. | Kinachoweza kusubiri husawazishwa baadaye. Mteja hasubiri.'],
      body: [lists('applications', 'Au siège et dans les dépôts | At head office and in depots | Makao makuu na depo', null, D.APPLICATIONS), lists('mobile', 'Sur la route | On the road | Barabarani', null, D.MOBILE, { tone: 'SURFACE', layout: 'COLUMNS' }), table('hors-connexion', 'Sans connexion | Without a connection | Bila mtandao', null, ['Vous faites | You do | Unafanya', 'Okapi | Okapi | Okapi'], D.OFFLINE)],
      cta: 'Coupons le réseau et essayons | Let’s cut the network and try | Tukate mtandao na tujaribu' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Demande, réseau, stocks, ventes, logistique, finance, fournisseurs et direction, avec douze automatisations. | Demand, network, stock, sales, logistics, finance, suppliers and management, with twelve automations. | Uchambuzi nane na otomatiki kumi na mbili.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Savoir où aller demain matin | Know where to go tomorrow morning | Kujua pa kwenda kesho asubuhi', 'Quelle visite, quel dépôt, quelle route : trois réponses avant le café. | Which visit, which depot, which road: three answers before coffee. | Ziara ipi, depo ipi, njia ipi: majibu matatu kabla ya kahawa.'],
      body: [lists('analyses', 'Huit regards | Eight viewpoints | Mitazamo minane', null, D.INTELLIGENCE), lists('copilote', 'Interrogez le réseau | Question the network | Uliza mtandao', null, D.COPILOT, { tone: 'SURFACE', layout: 'COLUMNS' }), table('regles', 'Douze automatisations | Twelve automations | Otomatiki kumi na mbili', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Une prévision reste une estimation. Les allocations, crédits, prix et mouvements de stock sensibles sont validés par vos responsables. | A forecast is still an estimate. Sensitive allocations, credit, prices and stock movements are approved by your managers. | Utabiri ni makadirio. Mgawanyo, mikopo, bei na mienendo nyeti huidhinishwa na wasimamizi.')],
      cta: 'Demandez-lui votre prochaine zone | Ask it for your next zone | Iulize eneo lako lijalo' },
    'multi-site': { seo: 'Dépôts, régions et pays | Depots, regions and countries | Depo, kanda na nchi', description: 'De la ville au groupe international : dépôts, territoires, sous-distributeurs, marques et sociétés. | From town to international group: depots, territories, sub-distributors, brands and companies. | Kutoka mji hadi kikundi cha kimataifa.', media: 'atelier',
      hero: ['Cinq horizons | Five horizons | Upeo mitano', 'Aller plus loin sans perdre de vue | Go further without losing sight | Kwenda mbali bila kupoteza mwelekeo', 'Chaque nouvelle région hérite de ce que les autres ont appris. | Every new region inherits what the others learned. | Kila kanda mpya hurithi waliyojifunza wengine.'],
      body: [lists('echelles', 'Votre prochaine étape | Your next step | Hatua yako inayofuata', null, D.GROWTH), table('gouvernance', 'Qui décide de quoi | Who decides what | Nani anaamua nini', null, ['Sujet | Subject | Mada', 'Décision | Decision | Uamuzi'], D.GOVERNANCE, SURFACE)],
      cta: 'Quelle province ensuite ? | Which province next? | Mkoa gani unaofuata?' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, du distributeur local au groupe international. | Lite, Professional, Business / Advanced and Enterprise, from local distributor to international group. | Lite, Professional, Business / Advanced na Enterprise.', media: 'projet',
      hero: ['Quatre offres | Four offers | Ofa nne', 'À la portée de votre réseau | Within reach of your network | Kwa ukubwa wa mtandao wako', 'Une ville ou dix provinces : vous payez votre réalité, pas une carte rêvée. | One town or ten provinces: you pay for your reality, not a dreamed-up map. | Mji mmoja au mikoa kumi: unalipia hali yako halisi.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Choisissez votre étendue | Choose your reach | Chagua upana wako', null, D.OFFERS), drivers([it('Vos dépôts | Your depots | Depo zako', 'Entrepôts, agences et comptoirs. | Warehouses, branches and counters. | Maghala, matawi na kaunta.'), it('Votre réseau | Your network | Mtandao wako', 'Partenaires, équipes et utilisateurs. | Partners, teams and users. | Washirika, timu na watumiaji.'), it('Vos flux | Your flows | Mizigo yako', 'Commandes, tournées et livraisons. | Orders, rounds and deliveries. | Oda, safari na mizigo.'), PRICE_DRIVERS[3]])],
      cta: 'Parlons de votre étendue | Let’s talk about your reach | Tuzungumze kuhusu upana wako' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Diagnostic, territoires, données, stocks, circuits, formation, première région et extension. | Diagnosis, territories, data, stock, routes, training, first region and extension. | Uchunguzi, maeneo, data, hifadhi, njia, mafunzo na upanuzi.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'Une région d’abord, le pays ensuite | One region first, the country next | Kanda moja kwanza, nchi baadaye', 'Nous faisons la première tournée avec vous. | We do the first round with you. | Tunafanya safari ya kwanza nawe.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes | Eight steps | Hatua nane', 'Le marché reste servi du premier au dernier jour. | The market stays served from first to last day. | Soko huhudumiwa siku zote.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Choisissons la première région | Let’s choose the first region | Tuchague kanda ya kwanza' },
  }),
});
