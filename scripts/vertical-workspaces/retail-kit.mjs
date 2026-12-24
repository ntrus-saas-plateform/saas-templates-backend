/**
 * What the retail products share: the notation, the frame of the pages and the few facts that are
 * the same in every shop (till, finance, indicators, onboarding). Everything that belongs to one
 * trade stays in the folder of that product.
 */
import { CONTACT, cta, DEMO, go, group, it, page, row, s, step, t } from './dsl.mjs';

export { CONTACT, cta, DEMO, go, group, it, page, row, s, step, t };
export const g = (title, text, lines) => group(title, lines, { text: t(text) });
export const e = (eyebrow, title, text, lines) => group(title, lines, { eyebrow: t(eyebrow), text: t(text) });
export const same = (name) => `${name} | ${name} | ${name}`;
export const SURFACE = { tone: 'SURFACE' };
export const lists = (id, title, lead, groups, look = {}) =>
  s(id, 'DETAIL_LISTS', { title: t(title), ...(lead ? { lead: t(lead) } : {}), groups }, { layout: 'CARDS', ...look });
export const table = (id, title, lead, [a, b, c], rows, look = {}) =>
  s(id, 'REFERENCE_TABLE', { title: t(title), ...(lead ? { lead: t(lead) } : {}), columnA: t(a), columnB: t(b), ...(c ? { columnC: t(c) } : {}), rows }, look);
export const flow = (id, title, lead, steps, look = {}) =>
  s(id, 'WORKFLOW_SHOWCASE', { title: t(title), ...(lead ? { lead: t(lead) } : {}), steps }, { layout: 'STEPS', ...look });
export const hero = (eyebrow, title, lead, extra = {}) =>
  s('ouverture', 'EDITORIAL_HERO', { eyebrow: t(eyebrow), title: t(title), lead: t(lead), primaryLink: DEMO, ...extra });
export const challenges = (title, pairs, look = {}) =>
  s('defis', 'INDUSTRY_CHALLENGES', { title: t(title), items: pairs.map(([c, a]) => ({ challenge: t(c), answer: t(a) })) }, { ...SURFACE, layout: 'PAIRS', ...look });
export const showcase = (id, title, items, look = {}) =>
  s(id, 'FEATURE_SHOWCASE', { title: t(title), items }, { layout: 'ALTERNATING', ...look });
export const audiences = (title, lead, items, look = {}) =>
  s('metiers', 'AUDIENCES', { title: t(title), ...(lead ? { lead: t(lead) } : {}), items }, { layout: 'ROWS', ...look });
export const benefits = (id, title, lead, items, look = {}) =>
  s(id, 'VERTICAL_BENEFITS', { title: t(title), ...(lead ? { lead: t(lead) } : {}), items }, look);

export const settings = { defaultLocale: 'fr', locales: ['fr', 'en', 'sw'], markets: [], salesModes: ['QUOTE'] };

const UNSPLASH = 'Licence Unsplash (photographie d’ambiance, voir public/media/home/README.md du site)';
const FOOD = 'Licence Unsplash (auteurs et sources dans public/media/commerce/README.md du site)';
const GENERATED = 'Visuel Okapi Edge généré par IA pour le site (voir docs/visuels-a-generer.md du site)';
const TRADES = 'Visuel Okapi Edge généré par IA pour le site (voir public/media/trades/README.md du site)';
const PHOTOS = {
  magasin: ['/media/home/industry-retail.jpg', UNSPLASH, 'Magasin avec ses rayons et sa table de présentation | Store with its shelves and display table | Duka lenye rafu na meza ya maonyesho'],
  rayons: ['/media/home/retail-shelves.jpg', UNSPLASH, 'Produits variés présentés sur les étagères d’un magasin | Varied products displayed on store shelves | Bidhaa mbalimbali kwenye rafu za duka'],
  boutique: ['/media/atmosphere/retail.jpg', UNSPLASH, 'Panneau « ouvert » sur la porte d’une boutique | “Open” sign on a shop door | Kibao cha “wazi” kwenye mlango wa duka'],
  entrepot: ['/media/atmosphere/logistics.jpg', UNSPLASH, 'Entrepôt rempli de marchandises prêtes à partir | Warehouse full of goods ready to leave | Ghala lililojaa bidhaa tayari kuondoka'],
  allees: ['/media/home/logistics-aisles.jpg', UNSPLASH, 'Cartons et bacs rangés dans les allées d’un entrepôt | Cartons and bins stored along warehouse aisles | Katoni na masanduku kwenye njia za ghala'],
  comptes: ['/media/home/finance-close.jpg', UNSPLASH, 'Factures, stylo et calculatrice pendant une clôture | Invoices, pen and calculator during a closing | Ankara, kalamu na kikokotoo wakati wa kufunga hesabu'],
  paiement: ['/media/home/story-03.jpg', UNSPLASH, 'Paiement sur un terminal posé sur un comptoir | Payment on a terminal placed on a counter | Malipo kwenye mashine iliyo kaunta'],
  magasinier: ['/media/people/responsable-entrepot.webp', GENERATED, 'Responsable d’entrepôt avec un lecteur de codes-barres | Warehouse manager holding a barcode scanner | Msimamizi wa ghala akiwa na kisomaji cha msimbopau'],
  terrain: ['/media/people/app-operations.webp', GENERATED, 'Deux collègues consultent une tablette sur le terrain | Two colleagues checking a tablet in the field | Wafanyakazi wawili wakitazama kompyuta kibao'],
  caisse: ['/media/people/app-pos.webp', GENERATED, 'Encaissement au comptoir sur un terminal de vente | Taking payment at the counter on a point of sale | Malipo kwenye kaunta kwa mashine ya mauzo'],
  analyse: ['/media/intelligence/intelligence-pilotage.webp', GENERATED, 'Dirigeante devant ses analyses et ses prévisions | Business leader in front of analyses and forecasts | Kiongozi mbele ya uchambuzi na utabiri wake'],
  lecture: ['/media/intelligence/intelligence-equipe.webp', GENERATED, 'Équipe qui lit ses analyses sur un écran | Team reading its analyses on a screen | Timu ikisoma uchambuzi wake kwenye skrini'],
  groupe: ['/media/people/dirigeant-equipe.webp', GENERATED, 'Dirigeant entouré de son équipe au bureau | Business leader with the team at the office | Kiongozi akiwa na timu yake ofisini'],
  equipe: ['/media/people/dirigeante-equipe.webp', GENERATED, 'Dirigeante et son équipe au travail | Business leader and the team at work | Kiongozi na timu yake kazini'],
  commercante: ['/media/people/dirigeante-boutique.webp', GENERATED, 'Commerçante souriante dans sa boutique | Smiling shop owner in the shop | Mfanyabiashara mwenye tabasamu dukani'],
  cliente: ['/media/people/cliente-mobile.webp', GENERATED, 'Cliente qui consulte son téléphone | Customer looking at a phone | Mteja akitazama simu yake'],
  projet: ['/media/people/entrepreneur-lancement.webp', GENERATED, 'Entrepreneur qui prépare son projet | Entrepreneur preparing a project | Mjasiriamali akiandaa mradi wake'],
  atelier: ['/media/industry/services.webp', GENERATED, 'Équipe réunie autour de documents de travail | Team gathered around working documents | Timu ikijadili nyaraka za kazi'],
  solutions: ['/media/people/equipe-solutions.webp', GENERATED, 'Trois collègues autour d’un ordinateur | Three colleagues around a computer | Wafanyakazi watatu kwenye kompyuta'],
  ecole: ['/media/atmosphere/education.jpg', UNSPLASH, 'Séance de formation en salle | Training session in a classroom | Kipindi cha mafunzo darasani'],
  enseignante: ['/media/people/enseignante-ecole.webp', GENERATED, 'Enseignante dans son école | Teacher at school | Mwalimu shuleni'],
  institution: ['/media/people/reunion-institution.webp', GENERATED, 'Réunion de travail dans une institution | Working meeting in an institution | Mkutano wa kazi katika taasisi'],
  bienetre: ['/media/industry/pharmacy-wellness.webp', GENERATED, 'Conseil devant un rayon de soins et de bien-être | Advice in front of a care and wellness shelf | Ushauri mbele ya rafu ya huduma na afya'],
  vision: ['/media/people/dirigeante-vision.webp', GENERATED, 'Dirigeante qui réfléchit à son projet | Business leader thinking about a project | Kiongozi akifikiria mradi wake'],
  papeterie: ['/media/home/industry-pharma.jpg', UNSPLASH, 'Papeterie lumineuse avec ses rayons de cahiers, cartes et fournitures | Bright stationery shop with shelves of notebooks, cards and supplies | Duka la vifaa vya kuandikia lenye rafu za daftari, kadi na vifaa'],
  livres: ['/media/products/okapi-edu/atmosphere.jpg', UNSPLASH, 'Livres, crayons et pomme posés sur un bureau | Books, pencils and an apple on a desk | Vitabu, kalamu na tufaha kwenye dawati'],
  comptoir: ['/media/atmosphere/consumer.jpg', UNSPLASH, 'Vendeur souriant encaissant une cliente au comptoir | Smiling salesperson serving a customer at the counter | Muuzaji mwenye tabasamu akimhudumia mteja kaunta'],
  encaissement: ['/media/home/story-01.jpg', UNSPLASH, 'Paiement avec un téléphone au comptoir d’un magasin | Paying by phone at a store counter | Malipo kwa simu kwenye kaunta ya duka'],
  colis: ['/media/home/story-02.jpg', UNSPLASH, 'Grand entrepôt vu d’en haut, rempli de colis | Large warehouse seen from above, full of parcels | Ghala kubwa kutoka juu, lililojaa vifurushi'],
  accord: ['/media/home/story-04.jpg', UNSPLASH, 'Poignée de main entre deux partenaires | Handshake between two partners | Washirika wawili wakipeana mikono'],
  salon: ['/media/home/solution-02.jpg', UNSPLASH, 'Accueil d’une cliente dans un salon de beauté | Welcoming a customer in a beauty salon | Mapokezi ya mteja katika saluni ya urembo'],
  recolte: ['/media/industry/agriculture.webp', GENERATED, 'Récolte et produits de la terre | Harvest and farm produce | Mavuno na mazao ya shamba'],
  marche: ['/media/commerce/marche-tomates.webp', FOOD, 'Commerçante devant ses tomates et ses piments frais | Shopkeeper with fresh tomatoes and peppers | Mfanyabiashara na nyanya na pilipili mbichi'],
  vrac: ['/media/commerce/vrac-haricots.webp', FOOD, 'Haricots versés à la main dans un sac | Beans poured by hand into a sack | Maharagwe yakimiminwa kwa mkono kwenye gunia'],
  clientele: ['/media/commerce/supermarche-cliente.webp', FOOD, 'Cliente avec son chariot dans une allée de supermarché | Customer with a trolley in a supermarket aisle | Mteja na toroli kwenye njia ya supermarket'],
  legumes: ['/media/commerce/supermarche-legumes.webp', FOOD, 'Rayon de légumes frais bien rempli | Well-stocked fresh vegetable shelves | Rafu za mboga mbichi zilizojaa'],
  grandesurface: ['/media/commerce/supermarche-rayons.webp', FOOD, 'Intérieur d’un supermarché moderne et ses rayons | Inside a modern supermarket and its departments | Ndani ya supermarket ya kisasa na rafu zake'],
  controle: ['/media/industry/industry.webp', GENERATED, 'Technicien casqué qui contrôle sur tablette dans un atelier | Technician in a hard hat checking a tablet in a workshop | Fundi mwenye kofia ngumu akikagua kompyuta kibao kwenye karakana'],
  cheffe: ['/media/people/industriel-atelier.webp', GENERATED, 'Cheffe d’atelier souriante devant ses machines | Smiling workshop manager in front of the machines | Mkuu wa karakana mwenye tabasamu mbele ya mashine'],
  technicien: ['/media/people/technicien-service.webp', GENERATED, 'Technicien en ville, son téléphone à la main | Technician in town with a phone in hand | Fundi mjini akiwa na simu mkononi'],
  responsable: ['/media/people/chef-operations.webp', GENERATED, 'Responsable des opérations dans son bureau | Operations manager in the office | Meneja wa shughuli ofisini kwake'],
  bureau: ['/media/people/developpeur-applications.webp', GENERATED, 'Homme souriant qui travaille sur son ordinateur | Smiling man working on a computer | Mwanaume mwenye tabasamu akifanya kazi kwenye kompyuta'],
  barista: ['/media/trades/cafe-barista.webp', TRADES, 'Barista souriant versant le lait dans une tasse de café | Smiling barista pouring milk into a cup of coffee | Barista mwenye tabasamu akimimina maziwa kwenye kikombe cha kahawa'],
  tasse: ['/media/trades/cafe-tasse.webp', TRADES, 'Motif de lait dessiné sur un café au comptoir | Milk pattern drawn on a coffee at the counter | Mchoro wa maziwa juu ya kahawa kwenye kaunta'],
  grains: ['/media/trades/cafe-grains.webp', TRADES, 'Mains triant des grains de café torréfiés près de bols de dégustation | Hands sorting roasted coffee beans beside tasting bowls | Mikono ikichambua buni zilizokaangwa karibu na bakuli za kuonja'],
  essayage: ['/media/trades/optique-essayage.webp', TRADES, 'Opticienne aidant un client à essayer une monture | Optician helping a customer try on a frame | Mtaalamu wa miwani akimsaidia mteja kujaribu fremu'],
  opticienne: ['/media/trades/optique-conseil.webp', TRADES, 'Opticienne souriante devant un mur de montures | Smiling optician in front of a wall of frames | Mtaalamu wa miwani mwenye tabasamu mbele ya ukuta wa fremu'],
  chambrefroide: ['/media/trades/froid-controle.webp', TRADES, 'Technicien ganté contrôlant des caisses dans une chambre froide | Gloved technician checking cases in a cold room | Fundi mwenye glavu akikagua masanduku kwenye chumba baridi'],
  caissesfroides: ['/media/trades/froid-caisses.webp', TRADES, 'Caisses isothermes contrôlées avec un terminal portable | Insulated cases checked with a handheld device | Masanduku ya baridi yakikaguliwa kwa kifaa cha mkononi'],
  accueilhotel: ['/media/trades/hotel-accueil.webp', TRADES, 'Réceptionniste accueillant deux voyageurs dans un hôtel | Receptionist welcoming two travellers at a hotel | Mpokeaji akiwakaribisha wasafiri wawili hotelini'],
  reception: ['/media/trades/hotel-reception.webp', TRADES, 'Réceptionniste souriante au comptoir d’un hôtel | Smiling receptionist at a hotel desk | Mpokeaji mwenye tabasamu kwenye kaunta ya hoteli'],
  hall: ['/media/industry/hospitality.webp', GENERATED, 'Voyageurs accueillis dans le hall d’un hôtel ouvert sur sa terrasse | Travellers welcomed in a hotel lobby opening onto its terrace | Wasafiri wakikaribishwa kwenye ukumbi wa hoteli wenye baraza'],
  terrasse: ['/media/atmosphere/restaurant.jpg', UNSPLASH, 'Terrasse dressée face à un lac au coucher du soleil | Terrace set beside a lake at sunset | Baraza lililoandaliwa kando ya ziwa wakati wa machweo'],
  salle: ['/media/home/industry-restaurant.jpg', UNSPLASH, 'Salle élégante avec ses tables dressées | Elegant dining room with its tables set | Ukumbi wa kifahari wenye meza zilizoandaliwa'],
  assiette: ['/media/products/restaurant/atmosphere.jpg', UNSPLASH, 'Assiette dressée servie à table | Plated dish served at the table | Sahani iliyopambwa ikihudumiwa mezani'],
  cuisine: ['/media/industry/food.jpg', GENERATED, 'Équipe de cuisine suivant les commandes sur un écran | Kitchen team following orders on a screen | Timu ya jikoni ikifuata oda kwenye skrini'],
  hotesse: ['/media/people/restauratrice-salle.webp', GENERATED, 'Responsable de salle souriante en tablier | Smiling floor manager in an apron | Msimamizi wa ukumbi mwenye tabasamu akiwa na aproni'],
  paiementcafe: ['/media/products/okapi-pos/atmosphere.jpg', UNSPLASH, 'Paiement sans contact à côté d’une tasse de café | Contactless payment beside a cup of coffee | Malipo bila kugusa karibu na kikombe cha kahawa'],
  accueilsante: ['/media/industry/health.webp', GENERATED, 'Accueil de clients qui attendent leur rendez-vous | Front desk with customers waiting for their appointment | Mapokezi yenye wateja wanaosubiri miadi yao'],
  officine: ['/media/people/pharmacienne-officine.webp', GENERATED, 'Pharmacienne souriante, une tablette à la main | Smiling pharmacist holding a tablet | Mfamasia mwenye tabasamu akiwa na kompyuta kibao'],
  ligne: ['/media/trades/usine-ligne.webp', TRADES, 'Responsable de production devant une ligne d’embouteillage | Production manager at a bottling line | Msimamizi wa uzalishaji kwenye mstari wa kujaza chupa'],
  bouteilles: ['/media/trades/usine-bouteilles.webp', TRADES, 'Bouteilles en verre avançant sur un convoyeur | Glass bottles moving along a conveyor | Chupa za kioo zikisonga kwenye mkanda'],
  parc: ['/media/trades/location-parc.webp', TRADES, 'Signature d’un contrat devant des engins de chantier à louer | Signing a contract in front of construction machines for rent | Kusaini mkataba mbele ya mashine za ujenzi za kukodisha'],
  contratlocation: ['/media/trades/location-contrat.webp', TRADES, 'Loueur souriant remettant un contrat à son client | Smiling rental agent handing a contract to a customer | Mkodishaji mwenye tabasamu akimpa mteja mkataba'],
  bijoutiere: ['/media/trades/bijouterie-presentation.webp', TRADES, 'Bijoutière présentant une bague en or sur un plateau de velours | Jeweller presenting a gold ring on a velvet tray | Sonara akionyesha pete ya dhahabu kwenye trei ya mahameli'],
  bague: ['/media/trades/bijouterie-bague.webp', TRADES, 'Bague en or posée sur un plateau de velours | Gold ring on a velvet tray | Pete ya dhahabu kwenye trei ya mahameli'],
  automobile: ['/media/industry/automotive.webp', GENERATED, 'Remise des clés d’une voiture entre un professionnel et son client | Car keys handed over between a professional and a customer | Mtaalamu akimkabidhi mteja funguo za gari'],
};
/** The visuals of a product, chosen by code in the site's own library. */
export const photos = (...codes) =>
  codes.map((code) => {
    const [url, rights, alt] = PHOTOS[code];
    const a = t(alt);
    return [code, url, url.endsWith('.webp') ? 'image/webp' : 'image/jpeg', 'PHOTO', rights, a.fr, a.en, a.sw];
  });

/** Indicators read the same way in every shop. */
export const KPI = {
  revenue: row('Chiffre d’affaires | Revenue | Mapato', 'Mesurer les ventes, par magasin et par période | Measure sales, by store and period | Kupima mauzo, kwa duka na kipindi'),
  margin: row('Marge brute | Gross margin | Faida ghafi', 'Savoir ce que chaque vente rapporte | Know what each sale earns | Kujua kila uuzaji unaingiza nini'),
  basket: row('Panier moyen | Average basket | Wastani wa kikapu', 'Connaître la valeur d’un achat | Know the value of a purchase | Kujua thamani ya ununuzi'),
  items: row('Articles par vente | Items per sale | Bidhaa kwa uuzaji', 'Voir si la vente complémentaire fonctionne | See whether add-on selling works | Kuona kama mauzo ya ziada yanafanya kazi'),
  turnover: row('Rotation des stocks | Stock turnover | Mzunguko wa hifadhi', 'Mesurer la vitesse d’écoulement | Measure how fast goods move | Kupima kasi ya kutoka'),
  coverage: row('Couverture de stock | Stock coverage | Muda wa hifadhi', 'Estimer combien de temps le stock tiendra | Estimate how long stock will last | Kukadiria hifadhi itadumu muda gani'),
  shortage: row('Taux de rupture | Out-of-stock rate | Kiwango cha upungufu', 'Compter les ventes que l’on ne peut pas faire | Count the sales you cannot make | Kuhesabu mauzo yasiyowezekana'),
  dormant: row('Stock dormant | Dormant stock | Hifadhi iliyolala', 'Repérer l’argent immobilisé | Spot tied-up money | Kutambua fedha zilizofungwa'),
  returns: row('Taux de retour | Return rate | Kiwango cha marejesho', 'Comprendre pourquoi les produits reviennent | Understand why products come back | Kuelewa kwa nini bidhaa hurudi'),
  loss: row('Taux de démarque | Shrinkage rate | Kiwango cha upotevu', 'Suivre les pertes, connues et inconnues | Follow losses, known and unknown | Kufuatilia upotevu, unaojulikana na usiojulikana'),
  leadTime: row('Délai fournisseur | Supplier lead time | Muda wa msambazaji', 'Commander au bon moment | Order at the right time | Kuagiza kwa wakati'),
  till: row('Écart de caisse | Till difference | Tofauti ya kaunta', 'Contrôler chaque clôture | Check every closing | Kukagua kila ufungaji'),
  collection: row('Taux d’encaissement professionnel | Business collection rate | Makusanyo ya biashara', 'Suivre ce que les clients à crédit règlent | Follow what credit customers pay | Kufuatilia malipo ya wateja wa mkopo'),
  retention: row('Fidélisation | Retention | Uaminifu', 'Savoir combien de clients reviennent | Know how many customers return | Kujua wateja wangapi wanarudi'),
  profitability: row('Rentabilité par magasin | Profitability per store | Faida kwa duka', 'Comparer les établissements | Compare locations | Kulinganisha matawi'),
};

/** The applications every shop uses; each product adds its own web workspace and portal. */
export const APP = {
  pos: (text, lines) => e('Vente | Sales | Mauzo', same('Okapi POS'), text, lines),
  operations: (text, lines) => e('Au quotidien | Every day | Kila siku', same('Okapi Operations'), text, lines),
  business: (text, lines) => e('Direction | Management | Uongozi', same('Okapi Business Management'), text, lines),
  desktop: (text, lines) => e('Postes fixes | Fixed workstations | Vituo vya kazi', same('Okapi Desktop'), text, lines),
  consumer: (text) => g(same('Okapi Consumer'), text, 'Magasins et catalogues publics; Offres et actualités; Commande, lorsque disponible | Stores and public catalogues; Offers and news; Ordering, where available | Maduka na orodha za umma; Ofa na habari; Oda, inapopatikana'),
  delivery: g(same('Okapi Delivery Mobile'), 'Pour ceux qui livrent. | For those who deliver. | Kwa wanaowasilisha.', 'Tournées et commandes; Confirmation et justificatif; Incidents et retours | Rounds and orders; Confirmation and proof; Incidents and returns | Safari na oda; Uthibitisho na ushahidi; Matukio na marejesho'),
  warehouse: g(same('Okapi Warehouse Mobile'), 'Pour la réserve et l’entrepôt. | For the storeroom and warehouse. | Kwa stoo na ghala.', 'Réception et rangement; Scan et inventaire; Préparation et colis; Transferts et expéditions | Receiving and put-away; Scanning and counting; Preparation and parcels; Transfers and shipments | Mapokezi na kupanga; Skani na hesabu; Maandalizi na vifurushi; Uhamisho na usafirishaji'),
};

export const TRANSFER = [
  step('Demander | Request | Omba', 'Un magasin signale ce qui lui manque. | A store reports what it lacks. | Duka huonyesha kinachokosekana.'),
  step('Trouver | Find | Tafuta', 'Le stock disponible ailleurs est visible. | Stock available elsewhere is visible. | Hifadhi iliyopo kwingine huonekana.'),
  step('Valider | Approve | Idhinisha', 'Le site qui cède donne son accord. | The giving site agrees. | Tawi linalotoa hukubali.'),
  step('Réserver | Reserve | Hifadhi', 'Les quantités ne sont plus vendables. | The quantities can no longer be sold. | Kiasi hakiuzwi tena.'),
  step('Préparer | Prepare | Andaa', 'Chaque article est scanné. | Every item is scanned. | Kila bidhaa huskaniwa.'),
  step('Expédier | Ship | Tuma', 'La marchandise passe « en transit ». | Goods become “in transit”. | Bidhaa huwa “njiani”.'),
  step('Recevoir | Receive | Pokea', 'Le magasin compte à l’arrivée. | The store counts on arrival. | Duka huhesabu zinapofika.'),
  step('Clore | Close | Funga', 'Un écart s’explique avant la clôture. | A difference is explained before closing. | Tofauti huelezwa kabla ya kufunga.'),
];

export const PRICE_DRIVERS = [
  it('Vos sites | Your sites | Matawi yako', 'Le nombre de magasins, de dépôts et de caisses. | The number of stores, depots and tills. | Idadi ya maduka, depo na kaunta.'),
  it('Vos équipes | Your teams | Timu zako', 'Le nombre d’utilisateurs et leurs applications. | The number of users and their applications. | Idadi ya watumiaji na programu zao.'),
  it('Vos volumes | Your volumes | Kiasi chako', 'Le nombre de références et de transactions. | The number of references and transactions. | Idadi ya bidhaa na miamala.'),
  it('Vos capacités | Your capabilities | Uwezo wako', 'La vente en gros, l’intelligence, les automatisations et l’accompagnement. | Wholesale, intelligence, automations and support. | Jumla, intelligence, otomatiki na msaada.'),
];
export const drivers = (extra = PRICE_DRIVERS) =>
  benefits('tarif', 'Ce qui détermine votre tarif | What determines your price | Kinachoamua bei yako', 'Le prix dépend du niveau que vous choisissez. | The price depends on the level you choose. | Bei hutegemea kiwango unachochagua.', extra);

export const notice = (body, title = 'Vous gardez la décision | You keep the decision | Uamuzi ni wako') =>
  s('limites', 'LEGAL_NOTICE', { title: t(title), body: t(body) }, { spacing: 'COMPACT' });

/** Questions a buyer asks, `[question, answer]`. */
export const faq = (pairs, look = {}) =>
  s('questions', 'FAQ', { title: t('Vos questions | Your questions | Maswali yako'), items: pairs.map(([q, a]) => ({ question: t(q), answer: t(a) })) }, look);
/** What the product covers: a map on the home page. `[subject, value]` */
export const scope = (title, lead, pairs, look = {}) =>
  table('perimetre', title, lead, ['Domaine | Area | Eneo', 'Ce que vous maîtrisez | What you control | Unachodhibiti'], pairs.map(([a, b]) => row(a, b)), look);
/** Alternates the look of the families of the « features » page. */
export const families = (list) =>
  list.map(([id, title, lead, groups], i) =>
    lists(id, title, lead, groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'CARDS' : 'ACCORDION' }));

/** `« Subject — Product »` in the three languages. */
export const seoOf = (name) => (text) => text.split('|').map((x) => `${x.trim()} — ${name}`).join(' | ');

const TITLES = {
  features: ['Fonctionnalités | Features | Vipengele', 20],
  workflows: ['Parcours métier | Workflows | Michakato', 30],
  management: ['Pilotage | Management | Usimamizi', 40],
  roles: ['Par métier | By role | Kwa kazi', 50],
  applications: ['Applications | Applications | Programu', 60],
  intelligence: ['Intelligence | Intelligence | Intelligence', 70],
  'multi-site': ['Réseaux | Networks | Mitandao', 80],
  offers: ['Offres | Offers | Ofa', 90],
  'getting-started': ['Mise en place | Getting started | Kuanza', 100],
};
/**
 * The inside pages of a product from short sheets: `{ key: { title?, order?, seo, description,
 * media, hero: [eyebrow, title, lead, extra?], body, cta } }`.
 */
export const sheetsOf = (name, m, sheets) =>
  Object.fromEntries(
    Object.entries(sheets).map(([key, p]) => {
      const [title, order] = p.title ? [p.title, p.order] : TITLES[key];
      return [key, page(title, order, seoOf(name)(p.seo), p.description, m[p.media], [hero(...p.hero), ...p.body, cta(p.cta)])];
    }),
  );
