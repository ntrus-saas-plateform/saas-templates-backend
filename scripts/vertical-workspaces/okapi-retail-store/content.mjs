/**
 * Okapi Retail Store: every public page of the product, from « Dossier 05 — Okapi Retail Store ».
 * No price, figure, customer or certification is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, hero, it, lists, notice, page, photos, row, s, seoOf, showcase, SURFACE, t, table, TRANSFER } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'RETAIL_STORE';
export const SLUG = 'okapi-retail-store';
export const MEDIA = photos('encaissement', 'boutique', 'magasin', 'rayons', 'comptoir', 'magasinier', 'terrain', 'comptes', 'caisse', 'lecture', 'equipe', 'commercante', 'solutions', 'allees');

const NAME = 'Okapi Retail Store';
const seo = seoOf(NAME);

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Des rayons tenus, des ventes fluides, des magasins rentables. | Well-kept shelves, smooth sales, profitable stores. | Rafu zilizopangwa, mauzo laini, maduka yenye faida.'),
  summary: t('La gestion des magasins de détail et des enseignes : assortiment, planogrammes, réassort, prix, caisse, fidélité, équipes et performance de chaque magasin. | Management for retail stores and chains: range, planograms, restocking, prices, till, loyalty, teams and the performance of each store. | Usimamizi wa maduka ya rejareja na minyororo: uteuzi, planogramu, ujazaji, bei, kaunta, uaminifu, timu na utendaji wa kila duka.'),
  palette: { canvas: '#ffffff', surface: '#eef6f4', ink: '#0c2320', primary: '#0b5d54', onPrimary: '#ffffff', accent: '#ff9d5c' },
  typography: 'MODERN',
  corners: 'SOFT',
  pattern: 'GRID',
  logoMediaId: null,
  coverMediaId: m.encaissement,
});

const OPENINGS = {
  stores: ['boutique', 'IMMERSIVE_HERO'],
  merchandising: ['magasin', 'IMMERSIVE_HERO'],
  features: ['rayons', 'IMMERSIVE_HERO'],
  workflows: ['magasinier'],
  management: ['comptes'],
  roles: ['terrain'],
  applications: ['caisse'],
  intelligence: ['lecture'],
  'multi-site': ['equipe'],
  offers: ['commercante'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Gestion de magasins de détail | ${NAME} — Retail store management | ${NAME} — Usimamizi wa maduka ya rejareja`,
    'Assortiment, planogrammes, réassort, étiquettes, promotions, caisse, fidélité et comparaison des magasins dans une même gestion. | Range, planograms, restocking, labels, promotions, till, loyalty and store comparison in one system. | Uteuzi, planogramu, ujazaji, lebo, promosheni, kaunta, uaminifu na ulinganisho wa maduka katika mfumo mmoja.', m.encaissement, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Magasins indépendants, enseignes, chaînes, franchises | Independent stores, brands, chains, franchises | Maduka huru, chapa, minyororo, franchise'),
        title: t('Le client ne voit que le rayon. Vous voyez tout le reste. | Customers only see the shelf. You see everything else. | Mteja huona rafu tu. Wewe unaona mengine yote.'),
        lead: t('Un produit présent, au bon endroit, au bon prix : Okapi relie la réserve, le rayon et la caisse pour que cela arrive chaque jour. | A product that is there, in the right place, at the right price: Okapi connects storeroom, shelf and till so it happens every day. | Bidhaa iliyopo, mahali sahihi, kwa bei sahihi: Okapi huunganisha stoo, rafu na kaunta ili itokee kila siku.'),
        media: m.encaissement, primaryLink: DEMO,
        secondaryLink: go('page:merchandising', 'Voir comment tenir un rayon | See how to run a shelf | Ona jinsi ya kusimamia rafu'),
      }, { spacing: 'SPACIOUS' }),
      showcase('trajet', 'Un seul produit, trois endroits à surveiller | One product, three places to watch | Bidhaa moja, sehemu tatu za kufuatilia', [
        it('La réserve | The storeroom | Stoo', 'Trente unités attendent derrière la porte. Elles ne rapportent rien tant qu’elles y restent. | Thirty units wait behind the door. They earn nothing while they stay there. | Vipande thelathini vinasubiri nyuma ya mlango. Haviingizi chochote vikiwa hapo.', { media: m.allees }),
        it('Le rayon | The shelf | Rafu', 'Il n’en reste que trois : une tâche part vers la bonne personne, avec la quantité et l’emplacement. | Only three are left: a task goes to the right person, with quantity and location. | Vimebaki vitatu tu: kazi hutumwa kwa mtu sahihi, na kiasi na mahali.', { media: m.rayons }),
        it('La caisse | The till | Kaunta', 'Le prix lu est celui de l’étiquette, la promotion s’applique, le stock se met à jour. | The price read is the one on the label, the promotion applies, stock updates. | Bei inayosomwa ni ile ya lebo, promosheni hutumika, hifadhi husasishwa.', { media: m.comptoir }),
      ]),
      challenges('Les petites choses qui font perdre une vente | The small things that lose a sale | Mambo madogo yanayopoteza mauzo', [
        ['« Il doit y en avoir en réserve » | “There must be some in the back” | “Lazima zipo stoo”', 'Le vendeur voit la quantité et l’emplacement sans quitter le client. | Staff see the quantity and location without leaving the customer. | Muuzaji huona kiasi na mahali bila kumwacha mteja.'],
        ['L’étiquette dit un prix, la caisse un autre | The label says one price, the till another | Lebo inasema bei moja, kaunta nyingine', 'Un changement de prix prépare aussi les étiquettes à remplacer. | A price change also prepares the labels to replace. | Mabadiliko ya bei huandaa pia lebo za kubadilisha.'],
        ['Un assortiment trop large, et pourtant des manques | Too wide a range, and still gaps | Bidhaa nyingi mno, na bado kuna mapengo', 'Chaque magasin garde les références que sa clientèle achète. | Each store keeps the references its customers buy. | Kila duka hubaki na bidhaa ambazo wateja wake hununua.'],
        ['Les tâches du matin dépendent d’une seule personne | Morning tasks depend on one person | Kazi za asubuhi hutegemea mtu mmoja', 'Des listes de contrôle affectées, suivies et relancées. | Checklists assigned, followed and chased. | Orodha za ukaguzi hugawiwa, hufuatiliwa na hukumbushwa.'],
        ['On ne sait pas pourquoi un magasin recule | No one knows why a store is slipping | Haijulikani kwa nini duka linashuka', 'Ventes, marges, ruptures et équipes se comparent d’un site à l’autre. | Sales, margins, shortages and teams compare from site to site. | Mauzo, faida, upungufu na timu hulinganishwa kati ya matawi.'],
        ['La promotion a bien vendu, mais a-t-elle rapporté ? | The promotion sold well, but did it earn? | Promosheni iliuza vizuri, lakini ilileta faida?', 'La marge est mesurée avant, pendant et après l’offre. | Margin is measured before, during and after the offer. | Faida hupimwa kabla, wakati na baada ya ofa.'],
      ]),
      audiences('Votre magasin a son propre tempo | Your store has its own tempo | Duka lako lina mwendo wake', null,
        D.HOME_TRADES.map((x) => ({ ...x, link: go('page:stores', 'Voir ces magasins | See these stores | Ona maduka haya') })), { layout: 'CARDS' }),
      table('perimetre', 'Ce que vous pilotez | What you manage | Unachosimamia', null, ['Domaine | Domain | Eneo', 'Ce qui est couvert | What is covered | Kinachojumuishwa'], [
        row('Magasins et espaces | Stores and spaces | Maduka na maeneo', 'Horaires, rayons, réserves, zones saisonnières et caisses | Hours, departments, storerooms, seasonal areas and tills | Saa, rafu, stoo, maeneo ya msimu na kaunta'),
        row('Assortiment | Range | Uteuzi wa bidhaa', 'Catalogue, variantes et offre propre à chaque magasin | Catalogue, variants and an offer specific to each store | Orodha, aina na ofa ya kila duka'),
        row('Merchandising | Merchandising | Maonyesho ya bidhaa', 'Planogrammes, conformité, étiquettes et présentoirs | Planograms, compliance, labels and displays | Planogramu, kufuata mpango, lebo na maonyesho'),
        row('Achats et stocks | Purchasing and stock | Ununuzi na hifadhi', 'Commandes, réceptions, réassort, transferts et inventaires | Orders, receipts, restocking, transfers and counts | Oda, mapokezi, ujazaji, uhamisho na hesabu'),
        row('Prix et promotions | Prices and promotions | Bei na promosheni', 'Prix par magasin, offres datées et marge protégée | Prices per store, dated offers and protected margin | Bei kwa duka, ofa zenye tarehe na faida iliyolindwa'),
        row('Caisse et clients | Till and customers | Kaunta na wateja', 'Encaissement, retours, fidélité et service après-vente | Payment, returns, loyalty and after-sales | Malipo, marejesho, uaminifu na huduma baada ya mauzo'),
        row('Équipes et tâches | Teams and tasks | Timu na kazi', 'Plannings, listes de contrôle, objectifs et incidents | Schedules, checklists, targets and incidents | Ratiba, orodha za ukaguzi, malengo na matukio'),
        row('Pilotage | Management | Usimamizi', 'Tableaux de bord, pertes, rentabilité et intelligence | Dashboards, losses, profitability and intelligence | Dashibodi, upotevu, faida na intelligence'),
      ], SURFACE),
      cta('Faites visiter votre magasin à notre équipe | Show our team round your store | Tembeza timu yetu dukani kwako'),
    ]),
  stores: page('Magasins | Stores | Maduka', 10, seo('Magasins et enseignes accompagnés | Stores and brands we serve | Maduka tunayohudumia'),
    'Magasins généralistes, spécialisés, de mode ou alimentaires, chaînes, concept stores et showrooms. | General, specialist, fashion and food stores, chains, concept stores and showrooms. | Maduka mchanganyiko, maalumu, ya mitindo na chakula, minyororo, concept store na showroom.', m.boutique, [
      hero('Six familles de magasins | Six families of stores | Aina sita za maduka', 'Un showroom ne se tient pas comme une supérette | A showroom is not run like a corner store | Showroom haiendeshwi kama duka dogo', 'L’assortiment, la présentation et le rythme changent. Les bons réflexes restent. | Range, presentation and pace change. Good habits stay. | Uteuzi, mpangilio na mwendo hubadilika. Mazoea mazuri hubaki.'),
      lists('familles', 'Les magasins accompagnés | The stores we serve | Maduka tunayohudumia', null, D.STORES),
      table('profils', 'De l’équipe réduite à la franchise | From a small team to a franchise | Kutoka timu ndogo hadi franchise', null, ['Vous êtes | You are | Wewe ni', 'Votre réalité | Your reality | Hali yako'], D.PROFILES, SURFACE),
      cta('Quel magasin tenez-vous ? | What store do you run? | Unaendesha duka gani?'),
    ]),
  merchandising: page('Rayons | Shelves | Rafu', 15, seo('Merchandising, planogrammes et réassort | Merchandising, planograms and restocking | Maonyesho, planogramu na ujazaji'),
    'Planogrammes, contrôle des rayons, étiquettes, têtes de gondole et réassort depuis la réserve. | Planograms, shelf checks, labels, gondola ends and restocking from the storeroom. | Planogramu, ukaguzi wa rafu, lebo, mwisho wa gondola na ujazaji kutoka stoo.', m.magasin, [
      hero('Merchandising et réassort | Merchandising and restocking | Maonyesho na ujazaji', 'Un rayon plein, juste et bien présenté | A shelf that is full, accurate and well presented | Rafu iliyojaa, sahihi na iliyopangwa vizuri', 'C’est le seul moment où votre travail rencontre le client. | It is the one moment your work meets the customer. | Ndio wakati pekee kazi yako inakutana na mteja.'),
      table('espaces', 'Chaque espace a sa fonction | Every space has a purpose | Kila eneo lina kazi yake', null, ['Espace | Space | Eneo', 'Son rôle | Its role | Jukumu lake', 'Ce que vous suivez | What you follow | Unachofuatilia'], D.SPACES),
      lists('tenue', 'Tenir un rayon, au quotidien | Running a shelf, every day | Kusimamia rafu kila siku', null, D.SHELF, SURFACE),
      flow('reassort', 'De la réserve au rayon | From storeroom to shelf | Kutoka stoo hadi rafu', 'Neuf gestes, chacun avec son responsable. | Nine actions, each with an owner. | Hatua tisa, kila moja na mhusika.', D.RESTOCK, { layout: 'TIMELINE' }),
      cta('Montrez-nous votre rayon le plus difficile | Show us your hardest shelf | Tuonyeshe rafu yako ngumu zaidi'),
    ]),
  features: page('Fonctionnalités | Features | Vipengele', 20, seo('Fonctionnalités | Features | Vipengele'),
    'Établissements, catalogue, assortiments, achats, stocks, inventaires, prix, caisse, fidélité, retours, équipes et finance. | Locations, catalogue, ranges, purchasing, stock, counts, prices, till, loyalty, returns, teams and finance. | Matawi, orodha, uteuzi, ununuzi, hifadhi, hesabu, bei, kaunta, uaminifu, marejesho, timu na fedha.', m.rayons, [
      hero('Tout le magasin | The whole store | Duka zima', 'Avant, pendant et après le passage du client | Before, during and after the customer’s visit | Kabla, wakati na baada ya ziara ya mteja', 'Choisir, acheter, ranger, vendre, compter : la même information circule. | Choosing, buying, storing, selling, counting: the same information flows. | Kuchagua, kununua, kupanga, kuuza, kuhesabu: taarifa ileile hupita.', { secondaryLink: go('page:merchandising', 'Les rayons en détail | Shelves in detail | Rafu kwa undani') }),
      ...D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { layout: 'ACCORDION', tone: i % 2 ? 'SURFACE' : 'CANVAS' })),
      cta('Commencez par ce qui vous fait perdre du temps | Start with what wastes your time | Anza na kinachokupotezea muda'),
    ]),
  workflows: page('Parcours métier | Workflows | Michakato', 30, seo('La journée du magasin | The store’s day | Siku ya duka'),
    'Ouverture, réception, promotion, transfert, retour client, fermeture et traitement des imprévus. | Opening, receiving, promotion, transfer, customer return, closing and handling the unexpected. | Kufungua, mapokezi, promosheni, uhamisho, rejesho la mteja, kufunga na mambo yasiyotarajiwa.', m.magasinier, [
      hero('De l’ouverture à la fermeture | From opening to closing | Kutoka kufungua hadi kufunga', 'Une journée de magasin, sans rien laisser au hasard | A day in the store, leaving nothing to chance | Siku dukani, bila kubahatisha', 'Chaque étape est affectée, datée et confirmée. | Every step is assigned, dated and confirmed. | Kila hatua hugawiwa, huwekwa tarehe na huthibitishwa.', { secondaryLink: go('page:merchandising', 'Le réassort | Restocking | Ujazaji') }),
      flow('ouverture-magasin', 'Ouvrir | Opening | Kufungua', 'Neuf vérifications avant de lever le rideau. | Nine checks before raising the shutter. | Ukaguzi tisa kabla ya kufungua.', D.OPENING),
      flow('reception', 'Recevoir | Receiving | Kupokea', 'Un écart se voit sur le quai, pas un mois plus tard. | A difference shows at the dock, not a month later. | Tofauti huonekana wakati wa kupokea, si mwezi baadaye.', D.RECEIVING, SURFACE),
      flow('promotion', 'Lancer une promotion | Running a promotion | Kuendesha promosheni', 'De l’objectif au bilan. | From goal to review. | Kutoka lengo hadi tathmini.', D.PROMOTION),
      flow('transfert', 'Transférer entre magasins | Transferring between stores | Kuhamisha kati ya maduka', 'Le surplus de l’un dépanne l’autre. | One store’s surplus helps another. | Ziada ya duka moja husaidia lingine.', TRANSFER, SURFACE),
      flow('retour', 'Accepter un retour | Accepting a return | Kupokea rejesho', 'Rapide pour le client, juste pour le stock. | Quick for the customer, right for the stock. | Haraka kwa mteja, sahihi kwa hifadhi.', D.RETURN),
      flow('fermeture', 'Fermer | Closing | Kufunga', 'Huit étapes, et la soirée peut commencer. | Eight steps, and the evening can begin. | Hatua nane, na jioni inaanza.', D.CLOSING, SURFACE),
      table('exceptions', 'Les imprévus ont aussi leur parcours | The unexpected has its own path | Yasiyotarajiwa pia yana njia yake', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS),
      cta('Jouons ensemble une journée de votre magasin | Let’s run through a day in your store | Tupitie pamoja siku moja ya duka lako'),
    ]),
  management: page('Pilotage | Management | Usimamizi', 40, seo('Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria'),
    'Huit tableaux de bord, quatorze indicateurs et des rapports pour comparer rayons, magasins et promotions. | Eight dashboards, fourteen indicators and reports to compare departments, stores and promotions. | Dashibodi nane, viashiria kumi na vinne na ripoti za kulinganisha rafu, maduka na promosheni.', m.comptes, [
      hero('Mesurer pour décider | Measure to decide | Pima ili uamue', 'Ce rayon mérite-t-il sa place ? | Does this department deserve its space? | Je, rafu hii inastahili nafasi yake?', 'Produit, rayon, magasin, enseigne : le résultat se lit à chaque niveau. | Product, department, store, brand: results read at every level. | Bidhaa, rafu, duka, chapa: matokeo husomeka kila ngazi.'),
      lists('tableaux', 'Huit tableaux de bord | Eight dashboards | Dashibodi nane', null, D.DASHBOARDS),
      table('indicateurs', 'Quatorze indicateurs qui servent vraiment | Fourteen indicators that really help | Viashiria kumi na vinne vyenye manufaa', null, ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE),
      lists('rapports', 'Les rapports | Reports | Ripoti', null, D.REPORTS, { layout: 'COLUMNS' }),
      cta('Comparons deux de vos magasins | Let’s compare two of your stores | Tulinganishe maduka yako mawili'),
    ]),
  roles: page('Par métier | By role | Kwa kazi', 50, seo('Une interface par métier | An interface per role | Skrini kwa kila kazi'),
    'Direction, superviseur, directeur de magasin, chef de rayon, vendeur, caissier et magasinier. | Management, supervisor, store manager, department head, sales staff, cashier and storekeeper. | Uongozi, msimamizi wa kanda, wa duka, mkuu wa rafu, muuzaji, mhudumu wa kaunta na mtunza stoo.', m.terrain, [
      hero('Sept métiers | Seven roles | Kazi saba', 'Le vendeur a une question. Le chef de rayon, une mission. | Sales staff have a question. Department heads have a mission. | Muuzaji ana swali. Mkuu wa rafu ana jukumu.', 'L’écran montre ce qui aide à ce moment-là, et rien d’autre. | The screen shows what helps at that moment, and nothing else. | Skrini huonyesha kinachosaidia wakati huo tu.'),
      lists('metiers', 'À chacun son écran | A screen for each | Skrini kwa kila mmoja', null, D.ROLES),
      benefits('ergonomie', 'Pensé pour être utilisé debout | Designed to be used standing up | Imeundwa kutumiwa ukiwa umesimama', null, [
        it('Une action, un geste | One action, one gesture | Kitendo kimoja, mguso mmoja', 'Les grandes touches passent avant les menus. | Large buttons come before menus. | Vitufe vikubwa huja kabla ya menyu.'),
        it('Des alertes claires | Clear alerts | Tahadhari wazi', 'Ce qui ne va pas, où, et quoi faire. | What is wrong, where, and what to do. | Kipi hakiko sawa, wapi, na cha kufanya.'),
        it('Une validation explicite | Explicit approval | Idhini ya wazi', 'Un geste important demande toujours une confirmation. | An important action always asks for confirmation. | Kitendo muhimu huomba uthibitisho daima.'),
      ], SURFACE),
      cta('Mettez l’écran entre les mains d’un vendeur | Put the screen in a salesperson’s hands | Mpe muuzaji skrini ajaribu'),
    ]),
  applications: page('Applications | Applications | Programu', 60, seo('Applications et mobilité | Applications and mobility | Programu na simu'),
    'Web, POS, Operations, Desktop, portail d’achat et sept applications mobiles, du vendeur au merchandising. | Web, POS, Operations, Desktop, shopping portal and seven mobile apps, from sales staff to merchandising. | Web, POS, Operations, Desktop, lango la ununuzi na programu saba za simu.', m.caisse, [
      hero('Web, POS, Desktop, mobile | Web, POS, Desktop, mobile | Web, POS, Desktop, simu', 'Le magasin tient dans une poche | The store fits in a pocket | Duka linaingia mfukoni', 'Les informations suivent les équipes entre la réserve, les rayons et la caisse. | Information follows teams between storeroom, shelves and till. | Taarifa hufuata timu kati ya stoo, rafu na kaunta.'),
      lists('applications', 'Les applications du magasin | The store’s applications | Programu za duka', null, D.APPLICATIONS),
      lists('mobile', 'Sur le terrain | On the floor | Uwanjani', null, D.MOBILE, SURFACE),
      cta('Essayez l’application du vendeur | Try the sales staff app | Jaribu programu ya muuzaji'),
    ]),
  intelligence: page('Intelligence | Intelligence | Intelligence', 70, seo('Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki'),
    'Demande, assortiment, rayons, prix, clients, pertes et comparaison des magasins, avec copilote et automatisations. | Demand, range, shelves, prices, customers, losses and store comparison, with copilot and automations. | Mahitaji, uteuzi, rafu, bei, wateja, upotevu na ulinganisho wa maduka, na copilot na otomatiki.', m.lecture, [
      hero('Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Le bon assortiment n’est pas le même à chaque adresse | The right range is not the same at every address | Uteuzi sahihi haufanani kila mahali', 'Vos propres ventes disent ce que chaque quartier attend. | Your own sales tell you what each neighbourhood expects. | Mauzo yako yanaeleza kila mtaa unatarajia nini.'),
      lists('copilote', 'Posez la question | Ask the question | Uliza swali', 'Le copilote répond à partir des informations auxquelles vous avez accès. | The copilot answers from the information you can access. | Copilot hujibu kutokana na taarifa unazoruhusiwa.', D.COPILOT, { layout: 'COLUMNS' }),
      lists('analyses', 'Sept regards sur vos magasins | Seven views of your stores | Mitazamo saba ya maduka yako', null, D.INTELLIGENCE, SURFACE),
      lists('automatisations', 'Ce que personne n’a plus à retenir | What no one has to remember any more | Kisichohitaji kukumbukwa tena', null, D.AUTOMATIONS),
      notice('Les analyses aident les responsables, elles ne les remplacent pas. Elles dépendent des ventes, des stocks et des contrôles enregistrés. Les changements de prix, les promotions et les décisions concernant une personne restent soumis à vos validations. | Analyses help managers, they do not replace them. They depend on the sales, stock and checks recorded. Price changes, promotions and decisions about a person remain subject to your approvals. | Uchambuzi husaidia wasimamizi, hauchukui nafasi yao. Hutegemea mauzo, hifadhi na ukaguzi uliosajiliwa. Mabadiliko ya bei, promosheni na maamuzi kuhusu mtu hubaki chini ya idhini yako.'),
      cta('Que voulez-vous savoir de vos rayons ? | What do you want to know about your shelves? | Unataka kujua nini kuhusu rafu zako?'),
    ]),
  'multi-site': page('Réseaux | Networks | Mitandao', 80, seo('Réseaux, chaînes et franchises | Networks, chains and franchises | Mitandao, minyororo na franchise'),
    'Du magasin indépendant à la chaîne nationale, la franchise et le groupe multimarque. | From the independent store to the national chain, franchise and multi-brand group. | Kutoka duka huru hadi mnyororo wa kitaifa, franchise na kikundi cha chapa nyingi.', m.equipe, [
      hero('Magasins, régions, enseignes | Stores, regions, brands | Maduka, kanda, chapa', 'Votre dixième magasin aussi soigné que le premier | Your tenth store as cared for as the first | Duka lako la kumi lenye ubora wa la kwanza', 'Les standards viennent du siège, l’énergie vient du terrain. | Standards come from head office, energy comes from the field. | Viwango hutoka makao makuu, nguvu hutoka uwanjani.'),
      lists('niveaux', 'Sept étapes de croissance | Seven stages of growth | Hatua saba za ukuaji', null, D.GROWTH),
      cta('Parlons de votre prochaine ouverture | Let’s talk about your next opening | Tuzungumzie ufunguzi wako ujao'),
    ]),
  offers: page('Offres | Offers | Ofa', 90, seo('Offres | Offers | Ofa'),
    'Lite, Professional, Business / Advanced et Enterprise, du petit magasin au groupe multimarque. | Lite, Professional, Business / Advanced and Enterprise, from the small store to the multi-brand group. | Lite, Professional, Business / Advanced na Enterprise, kutoka duka dogo hadi kikundi cha chapa nyingi.', m.commercante, [
      hero('Quatre niveaux | Four levels | Viwango vinne', 'Commencez à la taille de votre magasin | Start at the size of your store | Anza kwa ukubwa wa duka lako', 'Le reste s’ajoute quand vous ouvrez, recrutez ou changez d’échelle. | The rest is added when you open, hire or scale up. | Mengine huongezwa unapofungua, kuajiri au kukua.', { secondaryLink: CONTACT }),
      lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, D.OFFERS),
      table('segments', 'Quel niveau pour vous ? | Which level for you? | Kiwango gani kwako?', null, ['Votre entreprise | Your business | Biashara yako', 'Ce qu’il vous faut | What you need | Unachohitaji'], D.SEGMENTS, SURFACE),
      drivers(),
      cta('Choisissez l’offre de votre magasin | Choose the plan for your store | Chagua mpango wa duka lako'),
    ]),
  'getting-started': page('Mise en place | Getting started | Kuanza', 100, seo('Mise en place | Getting started | Kuanza'),
    'Diagnostic, catalogue, plan du magasin, règles commerciales, reprise des données, formation et ouverture. | Diagnosis, catalogue, store map, commercial rules, data migration, training and opening. | Uchunguzi, orodha, ramani ya duka, kanuni, kuhamisha data, mafunzo na ufunguzi.', m.solutions, [
      hero('Mise en place | Getting started | Kuanza', 'On commence par marcher dans votre magasin | We start by walking round your store | Tunaanza kwa kutembea dukani kwako', 'Vos rayons, vos habitudes et vos contraintes guident la configuration. | Your shelves, habits and constraints guide the set-up. | Rafu, mazoea na vikwazo vyako huongoza usanidi.', { primaryLink: CONTACT }),
      flow('etapes', 'Sept étapes jusqu’au premier client | Seven steps to the first customer | Hatua saba hadi mteja wa kwanza', 'Puis un accompagnement qui suit vos résultats. | Then support that follows your results. | Kisha msaada unaofuata matokeo yako.', D.ONBOARDING, { layout: 'TIMELINE' }),
      cta('Fixons une première visite | Let’s set a first visit | Tupange ziara ya kwanza'),
    ]),
});
