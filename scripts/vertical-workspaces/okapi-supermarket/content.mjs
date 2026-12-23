/**
 * Okapi Supermarket: every public page of the product, from « Dossier 10 — Okapi Supermarket ».
 * No price, figure, customer, certification or food-safety claim is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, s, sheetsOf, showcase, SURFACE, t, table, TRANSFER } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'SUPERMARKET';
export const SLUG = 'okapi-supermarket';
export const MEDIA = photos('clientele', 'legumes', 'grandesurface', 'allees', 'caisse', 'encaissement', 'magasinier', 'comptes', 'equipe', 'terrain', 'analyse', 'groupe', 'projet', 'solutions', 'colis');

const NAME = 'Okapi Supermarket';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Chaque rayon a ses règles. Le magasin a une seule vérité. | Every department has its rules. The store has one truth. | Kila rafu ina kanuni zake. Duka lina ukweli mmoja.'),
  summary: t('La gestion des supermarchés, hypermarchés et chaînes : rayons, produits frais et pesés, achats centralisés, promotions, démarque, caisses, équipes et magasins. | Management for supermarkets, hypermarkets and chains: departments, fresh and weighed goods, central purchasing, promotions, shrinkage, tills, teams and stores. | Usimamizi wa supermarket, hypermarket na mitandao: rafu, bidhaa safi na za kupima, ununuzi wa kati, promosheni, upotevu, kaunta, timu na maduka.'),
  palette: { canvas: '#ffffff', surface: '#eef2f9', ink: '#0d1526', primary: '#1746a2', onPrimary: '#ffffff', accent: '#ff7a45' },
  typography: 'TECHNICAL',
  corners: 'SHARP',
  pattern: 'DIAGONAL',
  logoMediaId: null,
  coverMediaId: m.clientele,
});

const OPENINGS = {
  stores: ['encaissement', 'IMMERSIVE_HERO'],
  departments: ['grandesurface', 'IMMERSIVE_HERO'],
  features: ['allees', 'IMMERSIVE_HERO'],
  workflows: ['magasinier'],
  management: ['comptes'],
  roles: ['equipe', 'IMMERSIVE_HERO'],
  applications: ['caisse'],
  intelligence: ['analyse'],
  'multi-site': ['groupe', 'IMMERSIVE_HERO'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Gestion de supermarché et d’hypermarché | ${NAME} — Supermarket and hypermarket management | ${NAME} — Usimamizi wa supermarket na hypermarket`,
    'Rayons, frais, pesée, achats, promotions, démarque, caisses et multi-magasins pour la grande distribution. | Departments, fresh goods, weighing, purchasing, promotions, shrinkage, tills and multi-store for large retail. | Rafu, bidhaa safi, kupima, ununuzi, promosheni, upotevu, kaunta na maduka mengi kwa biashara kubwa.', m.clientele, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Supermarchés, hypermarchés, enseignes et chaînes | Supermarkets, hypermarkets, banners and chains | Supermarket, hypermarket, chapa na mitandao'),
        title: t('Quinze magasins sous un seul toit | Fifteen stores under one roof | Maduka kumi na tano chini ya paa moja'),
        lead: t('La boucherie n’obéit pas aux règles du textile. Okapi Supermarket respecte chaque rayon et vous rend une vue d’ensemble. | The butchery does not follow the rules of clothing. Okapi Supermarket respects every department and gives you the whole picture. | Rafu ya nyama haifuati kanuni za nguo. Okapi Supermarket huheshimu kila rafu na kukupa picha kamili.'),
        media: m.clientele, primaryLink: DEMO,
        secondaryLink: go('page:departments', 'Visiter les rayons | Visit the departments | Tembelea rafu'),
      }, { spacing: 'SPACIOUS' }),
      showcase('journee', 'Une journée de grande surface | A day in a large store | Siku moja katika duka kubwa', [
        it('5 h, le quai | 5 am, the dock | Saa 11 alfajiri, mapokezi', 'Les palettes sont contrôlées avant que le jour se lève. | Pallets are checked before daybreak. | Magodoro hukaguliwa kabla ya mapambazuko.', { media: m.magasinier }),
        it('8 h, les rayons | 8 am, the aisles | Saa 2 asubuhi, rafu', 'Tout est plein, étiqueté, à la bonne date. | Everything is full, labelled and in date. | Yote yamejaa, yana lebo na tarehe sahihi.', { media: m.legumes }),
        it('18 h, les caisses | 6 pm, the tills | Saa 12 jioni, kaunta', 'La file avance et chaque ticket est juste. | The queue moves and every receipt is right. | Foleni inasonga na kila risiti ni sahihi.', { media: m.caisse }),
      ]),
      challenges('Ce qu’un directeur nous confie | What store managers tell us | Wanachotuambia mameneja', [
        ['« Le produit est en réserve, mais le rayon est vide. » | “It’s in the storeroom, but the shelf is empty.” | “Ipo stoo, lakini rafu ni tupu.”', 'Rayon et réserve sont suivis séparément, et le réassort se déclenche. | Shelf and storeroom are tracked separately, and restocking is triggered. | Rafu na stoo hufuatiliwa tofauti, na ujazaji huanzishwa.'],
        ['« Le prix affiché n’est pas celui de la caisse. » | “The shelf price isn’t the till price.” | “Bei ya rafu si ya kaunta.”', 'Un prix modifié crée la tâche de changer l’étiquette. | A changed price creates the task of changing the label. | Bei ikibadilika, kazi ya kubadili lebo huundwa.'],
        ['« Je découvre la démarque à l’inventaire. » | “I find out about shrinkage at stock count.” | “Nagundua upotevu wakati wa hesabu.”', 'Chaque perte est saisie le jour même, avec son motif. | Every loss is entered the same day, with its reason. | Kila upotevu huandikwa siku hiyohiyo, na sababu.'],
        ['« Deux caisses ont un écart, laquelle vérifier ? » | “Two tills are off, which one do I check?” | “Kaunta mbili zina tofauti, nikague ipi?”', 'Les écarts sont suivis par caisse et par service. | Differences are followed by till and shift. | Tofauti hufuatiliwa kwa kaunta na zamu.'],
        ['« Cette promotion a-t-elle rapporté ? » | “Did that promotion pay off?” | “Je, promosheni hiyo ilileta faida?”', 'Volumes et marges sont comparés avant et après. | Volumes and margins are compared before and after. | Kiasi na faida hulinganishwa kabla na baada.'],
        ['« Mes magasins ne se ressemblent plus. » | “My stores no longer look alike.” | “Maduka yangu hayafanani tena.”', 'Un référentiel commun, avec de vraies libertés locales. | A shared master, with real local freedom. | Rejista ya pamoja, na uhuru wa kweli wa eneo.'],
      ]),
      audiences('Votre format | Your format | Aina yako', null, [
        it('Un supermarché | A supermarket | Supermarket', 'De la proximité à la moyenne surface. | From neighbourhood to mid-size. | Kutoka mtaani hadi la kati.', { link: go('page:stores', 'Trouver le vôtre | Find yours | Tafuta lako') }),
        it('Un hypermarché | A hypermarket | Hypermarket', 'Quinze départements et davantage. | Fifteen departments and more. | Idara kumi na tano na zaidi.', { link: go('page:departments', 'Voir les départements | See the departments | Ona idara') }),
        it('Une chaîne | A chain | Mtandao', 'Des magasins, des entrepôts, une direction. | Stores, warehouses, one management. | Maduka, maghala, uongozi mmoja.', { link: go('page:multi-site', 'Voir le réseau | See the network | Ona mtandao') }),
      ], SURFACE),
      benefits('valeur', 'Ce que vous reprenez en main | What you take back in hand | Unachokirudisha mkononi', null, [
        it('La disponibilité | Availability | Upatikanaji', 'Un rayon vide se remarque avant le client. | An empty shelf is noticed before the customer does. | Rafu tupu huonekana kabla ya mteja.'),
        it('La marge | Margin | Faida', 'Produit par produit, après remises et pertes. | Product by product, after discounts and waste. | Bidhaa kwa bidhaa, baada ya punguzo na upotevu.'),
        it('Les responsabilités | Responsibility | Majukumu', 'Chaque rayon a un nom en face. | Every department has a name beside it. | Kila rafu ina jina la mhusika.'),
        it('Le temps | Time | Muda', 'Les chefs de rayon retournent dans leur rayon. | Department heads get back to their department. | Wakuu wa rafu wanarudi kwenye rafu zao.'),
      ]),
      cta('Faites-nous visiter votre magasin | Show us around your store | Tutembeze dukani kwako'),
    ]),
  ...sheetsOf(NAME, m, {
    stores: { title: 'Magasins | Stores | Maduka', order: 10, seo: 'Supermarchés, hypermarchés et chaînes | Supermarkets, hypermarkets and chains | Supermarket, hypermarket na mitandao',
      description: 'Proximité, moyenne et grande surface, hypermarché, enseigne, grande surface spécialisée et groupe intégré. | Neighbourhood, mid-size and large store, hypermarket, banner, specialist superstore and integrated group. | Mtaani, la kati na kubwa, hypermarket, chapa, duka maalumu na kikundi.', media: 'encaissement',
      hero: ['Six formats | Six formats | Aina sita', 'De la supérette qui a grandi à l’hypermarché | From the mini-market that grew to the hypermarket | Kutoka superette iliyokua hadi hypermarket', 'La taille change tout : le nombre de rayons, de caisses et de décisions. | Size changes everything: the number of departments, tills and decisions. | Ukubwa hubadilisha yote: idadi ya rafu, kaunta na maamuzi.'],
      body: [lists('formats', 'Reconnaissez votre magasin | Recognise your store | Tambua duka lako', null, D.STORES), table('priorites', 'Votre premier chantier | Your first project | Kazi yako ya kwanza', null, ['Vous avez | You have | Una', 'On commence par | We start with | Tunaanza na'], D.PROFILES, SURFACE), notice('Votre métier principal est de vendre en gros à des professionnels ? Okapi Wholesale ou Okapi Distribution vous conviendront mieux. | Is your main business wholesale to professionals? Okapi Wholesale or Okapi Distribution will suit you better. | Biashara yako kuu ni jumla kwa wafanyabiashara? Okapi Wholesale au Okapi Distribution zitakufaa zaidi.')],
      cta: 'Combien de rayons avez-vous ? | How many departments do you have? | Una rafu ngapi?' },
    departments: { title: 'Rayons | Departments | Rafu', order: 15, seo: 'Départements, produits frais et pesés | Departments, fresh and weighed goods | Idara, bidhaa safi na za kupima',
      description: 'Quinze départements et leurs contraintes : poids, froid, dates, tailles, consignes, responsables et objectifs. | Fifteen departments and their constraints: weight, cold, dates, sizes, deposits, managers and targets. | Idara kumi na tano na mahitaji yake: uzito, baridi, tarehe, ukubwa, amana, wasimamizi na malengo.', media: 'grandesurface',
      hero: ['Quinze départements | Fifteen departments | Idara kumi na tano', 'Le poisson n’attend pas, le jean si | Fish cannot wait, jeans can | Samaki hawasubiri, jinzi husubiri', 'Une seule façon de gérer ne suffit pas. Voici ce qui change d’un rayon à l’autre. | One way of managing is not enough. Here is what changes from one department to the next. | Njia moja ya kusimamia haitoshi. Hivi ndivyo rafu zinavyotofautiana.'],
      body: [table('departements', 'Le tour du magasin | A tour of the store | Ziara ya duka', null, ['Département | Department | Idara', 'On y trouve | What is there | Kilichopo', 'Ce qui compte | What matters | Kinachojalisha'], D.DEPARTMENTS), lists('regles', 'Tenir un rayon | Running a department | Kuendesha rafu', null, D.AISLE, SURFACE), flow('dates', 'Avant la date | Before the date | Kabla ya tarehe', 'Sept étapes pour vendre à temps et jeter moins. | Seven steps to sell in time and throw away less. | Hatua saba za kuuza kwa wakati na kupunguza taka.', D.EXPIRY, { layout: 'TIMELINE' })],
      cta: 'Choisissez votre rayon le plus difficile | Pick your hardest department | Chagua rafu yako ngumu zaidi' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Référentiel, prix, promotions, achats, réceptions, stock, entrepôts, démarque, caisses, fidélité, finance et équipements. | Master data, prices, promotions, purchasing, receiving, stock, warehouses, shrinkage, tills, loyalty, finance and equipment. | Rejista, bei, promosheni, ununuzi, mapokezi, hifadhi, maghala, upotevu, kaunta, uaminifu, fedha na vifaa.', media: 'colis',
      hero: ['La grande distribution | Large-scale retail | Biashara kubwa ya rejareja', 'La partie que le client ne voit pas | The part customers never see | Sehemu ambayo mteja haioni', 'C’est elle qui remplit les rayons, tient les prix et fait la marge. | It fills the shelves, holds the prices and makes the margin. | Ndiyo hujaza rafu, hushikilia bei na kuleta faida.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'CARDS' : 'ACCORDION' })),
      cta: 'Entrons dans vos coulisses | Let’s go behind your scenes | Tuingie nyuma ya pazia' },
    workflows: { seo: 'Parcours métier | Workflows | Michakato', description: 'Référencer, commander, mettre en rayon, encaisser, clôturer, inventorier, transférer et traiter les exceptions. | List, order, shelve, sell, close, count, transfer and handle exceptions. | Kuorodhesha, kuagiza, kupanga, kuuza, kufunga, kuhesabu, kuhamisha na kushughulikia hali maalumu.', media: 'magasinier',
      hero: ['Du quai à la caisse | From dock to till | Kutoka mapokezi hadi kaunta', 'Sept mécaniques bien réglées | Seven well-tuned routines | Taratibu saba zilizopangwa vizuri', 'Quand l’une se dérègle, tout le magasin le sent. | When one slips, the whole store feels it. | Moja ikiharibika, duka zima huhisi.', { secondaryLink: go('page:departments', 'Le parcours des dates | The date journey | Safari ya tarehe') }],
      body: [
        flow('referencer', 'Faire entrer un produit | Bringing in a product | Kuingiza bidhaa', 'Une fiche, puis tous les magasins concernés. | One record, then every store concerned. | Rekodi moja, kisha maduka yote husika.', D.LISTING),
        flow('approvisionner', 'Approvisionner | Supplying | Kuleta bidhaa', 'Du besoin à la facture contrôlée. | From need to checked invoice. | Kutoka hitaji hadi ankara iliyokaguliwa.', D.SUPPLY, SURFACE),
        flow('rayon', 'Remplir un rayon | Filling a shelf | Kujaza rafu', 'Le geste le plus répété du magasin. | The most repeated action in the store. | Kazi inayorudiwa zaidi dukani.', D.SHELVING),
        flow('vente', 'Passer en caisse | Going through the till | Kupita kaunta', 'Le client attend : tout doit aller vite. | The customer is waiting: everything must be fast. | Mteja anasubiri: yote yawe haraka.', D.SALE, SURFACE),
        flow('cloture', 'Fermer une caisse | Closing a till | Kufunga kaunta', 'Le compte est juste, chacun rentre chez soi. | The count is right, everyone goes home. | Hesabu ni sahihi, kila mtu anaenda nyumbani.', D.TILL),
        flow('inventaire', 'Inventorier | Counting stock | Kuhesabu hifadhi', 'Un rayon à la fois, magasin ouvert. | One department at a time, store open. | Rafu moja kwa wakati, duka likiwa wazi.', D.COUNT, SURFACE),
        flow('transfert', 'Aider un magasin voisin | Helping a nearby store | Kusaidia duka jirani', 'Le stock existe déjà dans votre réseau. | The stock already exists in your network. | Hifadhi tayari ipo kwenye mtandao wako.', TRANSFER),
        table('exceptions', 'Quand la mécanique grince | When the routine creaks | Taratibu zinapokwama', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS, SURFACE),
      ],
      cta: 'Chronométrons un réassort | Let’s time a restock | Tupime muda wa ujazaji' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Cinq tableaux de bord, du groupe au rayon, et quatorze indicateurs de la grande distribution. | Five dashboards, from group to department, and fourteen large-retail indicators. | Dashibodi tano, kutoka kikundi hadi rafu, na viashiria kumi na vinne.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Du groupe au rayon, sans changer d’écran | From group to department, on one screen | Kutoka kikundi hadi rafu, skrini moja', 'Chaque niveau lit les mêmes chiffres, à sa hauteur. | Every level reads the same figures, from where it stands. | Kila ngazi husoma takwimu zilezile, kwa nafasi yake.'],
      body: [lists('tableaux', 'Cinq tableaux de bord | Five dashboards | Dashibodi tano', null, D.DASHBOARDS), table('indicateurs', 'Quatorze indicateurs | Fourteen indicators | Viashiria kumi na vinne', 'Par période, magasin, département, produit ou fournisseur, selon les droits de chacun. | By period, store, department, product or supplier, depending on each person’s rights. | Kwa kipindi, duka, idara, bidhaa au msambazaji, kulingana na haki za kila mmoja.', ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Lisons vos chiffres rayon par rayon | Let’s read your figures department by department | Tusome takwimu zako rafu kwa rafu' },
    roles: { seo: 'Direction, chefs de rayon et équipes | Management, department heads and teams | Uongozi, wakuu wa rafu na timu', description: 'Direction, responsable de magasin, chef de rayon, acheteur, caissier, employé de rayon, magasinier et client. | Management, store manager, department head, buyer, cashier, shelf staff, storekeeper and customer. | Uongozi, meneja, mkuu wa rafu, mnunuzi, mhudumu, mfanyakazi wa rafu, mtunza ghala na mteja.', media: 'equipe',
      hero: ['Huit regards | Eight viewpoints | Mitazamo minane', 'Un magasin tient par ses équipes | A store stands on its teams | Duka husimama kwa timu zake', 'La complexité reste dans l’outil. Chacun ne voit que son travail. | The complexity stays in the tool. Everyone sees only their own work. | Ugumu hubaki kwenye zana. Kila mmoja huona kazi yake tu.'],
      body: [lists('metiers', 'Ce que chacun a sous les yeux | What each person sees | Anachokiona kila mmoja', null, D.ROLES)],
      cta: 'Invitez vos chefs de rayon | Invite your department heads | Waalike wakuu wa rafu' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Web, POS, Operations, KDS & Fulfillment, portail client, Desktop et neuf applications mobiles. | Web, POS, Operations, KDS & Fulfillment, customer portal, Desktop and nine mobile apps. | Web, POS, Operations, KDS & Fulfillment, lango la wateja, Desktop na programu tisa za simu.', media: 'caisse',
      hero: ['Seize applications | Sixteen applications | Programu kumi na sita', 'Au quai, au rayon, en caisse, au siège | On the dock, in the aisle, at the till, at head office | Mapokezi, rafuni, kaunta, makao makuu', 'Un prix changé au siège arrive jusqu’à l’étiquette. | A price changed at head office reaches the label. | Bei ikibadilishwa makao makuu hufika hadi lebo.'],
      body: [lists('applications', 'Les postes de travail | Workstations | Vituo vya kazi', null, D.APPLICATIONS), lists('mobile', 'Debout, entre deux allées | On your feet, between two aisles | Wima, kati ya njia mbili', null, D.MOBILE, { tone: 'SURFACE', layout: 'COLUMNS' })],
      cta: 'Suivez un prix du siège au rayon | Follow a price from office to shelf | Fuata bei kutoka ofisi hadi rafu' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Demande, réassort, gaspillage, prix, fournisseurs, clients, magasins et anomalies, avec dix automatisations. | Demand, replenishment, waste, prices, suppliers, customers, stores and anomalies, with ten automations. | Mahitaji, ujazaji, upotevu, bei, wasambazaji, wateja, maduka na kasoro, na otomatiki kumi.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Personne ne peut surveiller dix mille produits | Nobody can watch ten thousand products | Hakuna anayeweza kuangalia bidhaa elfu kumi', 'Okapi garde un œil sur tous, et vous montre les dix qui comptent. | Okapi keeps an eye on all of them, and shows you the ten that matter. | Okapi huangalia zote, na kukuonyesha kumi muhimu.'],
      body: [lists('analyses', 'Huit sentinelles | Eight sentinels | Walinzi wanane', null, D.INTELLIGENCE), lists('copilote', 'Le copilote répond | The copilot answers | Msaidizi anajibu', null, D.COPILOT, { tone: 'SURFACE', layout: 'COLUMNS' }), table('regles', 'Dix gestes automatiques | Ten automatic actions | Hatua kumi za otomatiki', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Une recommandation reste une recommandation : prix, retraits et paiements sensibles sont validés par une personne. Les règles sanitaires applicables sont celles du pays de chaque magasin. | A recommendation remains a recommendation: sensitive prices, withdrawals and payments are approved by a person. The health rules that apply are those of each store’s country. | Pendekezo hubaki pendekezo: bei, uondoaji na malipo nyeti huidhinishwa na mtu. Kanuni za afya ni za nchi ya kila duka.')],
      cta: 'Quels sont vos dix produits du jour ? | What are your ten products today? | Bidhaa zako kumi za leo ni zipi?' },
    'multi-site': { seo: 'Chaînes, régions et franchises | Chains, regions and franchises | Mitandao, kanda na franchise', description: 'Du magasin indépendant au réseau national : référentiel commun, transferts, entrepôts, enseignes et autonomie locale. | From the independent store to the national network: shared master, transfers, warehouses, banners and local autonomy. | Kutoka duka huru hadi mtandao wa taifa: rejista ya pamoja, uhamisho, maghala, chapa na uhuru wa eneo.', media: 'groupe',
      hero: ['Six échelles | Six scales | Viwango sita', 'Diriger de loin, décider sur place | Lead from afar, decide on site | Ongoza kwa mbali, amua papo hapo', 'Le siège donne le cap, le magasin garde ses mains libres. | Head office sets the course, the store keeps its hands free. | Makao makuu hutoa mwelekeo, duka hubaki huru.'],
      body: [lists('echelles', 'Grandir par étapes | Growing in stages | Kukua kwa hatua', null, D.GROWTH), table('gouvernance', 'Qui décide de quoi | Who decides what | Nani anaamua nini', null, ['Sujet | Subject | Mada', 'Décision | Decision | Uamuzi'], D.GOVERNANCE, SURFACE)],
      cta: 'Dessinons votre réseau | Let’s draw your network | Tuchore mtandao wako' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, conçues pour la grande distribution. | Lite, Professional, Business / Advanced and Enterprise, designed for large retail. | Lite, Professional, Business / Advanced na Enterprise, kwa biashara kubwa ya rejareja.', media: 'projet',
      hero: ['Quatre offres | Four offers | Ofa nne', 'À la mesure de votre surface | Sized to your floor space | Kwa kipimo cha eneo lako', 'Pensées pour la grande distribution, et pour elle seule. | Designed for large retail, and only for it. | Zimeundwa kwa biashara kubwa tu.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Trouvez votre niveau | Find your level | Tafuta kiwango chako', null, D.OFFERS), drivers([it('Vos magasins | Your stores | Maduka yako', 'Départements, caisses et entrepôts. | Departments, tills and warehouses. | Idara, kaunta na maghala.'), PRICE_DRIVERS[1], PRICE_DRIVERS[2], PRICE_DRIVERS[3]])],
      cta: 'Parlons de votre enseigne | Let’s talk about your banner | Tuzungumze kuhusu chapa yako' },
    'getting-started': { seo: 'Déploiement | Deployment | Usanidi', description: 'Visite, structure, données, équipements, responsabilités, formation, répétition générale et ouverture. | Visit, structure, data, equipment, responsibilities, training, dress rehearsal and opening. | Ziara, mpangilio, data, vifaa, majukumu, mafunzo, mazoezi na ufunguzi.', media: 'solutions',
      hero: ['Déploiement | Deployment | Usanidi', 'Une répétition générale avant l’ouverture | A dress rehearsal before opening | Mazoezi kamili kabla ya kufungua', 'Un rayon, puis un magasin, puis le réseau. | One department, then one store, then the network. | Rafu moja, kisha duka, kisha mtandao.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes | Eight steps | Hatua nane', 'Le magasin reste ouvert. | The store stays open. | Duka linabaki wazi.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Choisissons le premier rayon | Let’s choose the first department | Tuchague rafu ya kwanza' },
  }),
});
