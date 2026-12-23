/**
 * Okapi Stationery & Bookstore: every public page of the product, from « Dossier 06 ».
 * No price, figure, customer or certification is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, row, s, sheetsOf, showcase, SURFACE, t, table, TRANSFER } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'STATIONERY_BOOKSTORE';
export const SLUG = 'okapi-stationery-bookstore';
export const MEDIA = photos('papeterie', 'livres', 'enseignante', 'institution', 'ecole', 'colis', 'atelier', 'comptes', 'magasinier', 'paiement', 'lecture', 'groupe', 'projet', 'solutions');

const NAME = 'Okapi Stationery & Bookstore';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Chaque référence maîtrisée, chaque rentrée anticipée. | Every reference mastered, every school year anticipated. | Kila bidhaa chini ya udhibiti, kila mwaka wa shule umeandaliwa.'),
  summary: t('La gestion des librairies, papeteries et fournisseurs scolaires : ISBN et éditions, fournitures, listes et kits, commandes spéciales, institutions, éditeurs et distribution. | Management for bookstores, stationers and school suppliers: ISBNs and editions, supplies, lists and kits, special orders, institutions, publishers and distribution. | Usimamizi wa maduka ya vitabu, vifaa vya kuandikia na wasambazaji wa shule: ISBN na matoleo, vifaa, orodha na vifurushi, oda maalumu, taasisi, wachapishaji na usambazaji.'),
  palette: { canvas: '#fffdf8', surface: '#f6efe1', ink: '#1d2440', primary: '#24357a', onPrimary: '#ffffff', accent: '#f2b33d' },
  typography: 'EDITORIAL',
  corners: 'SHARP',
  pattern: 'DOTS',
  logoMediaId: null,
  coverMediaId: m.papeterie,
});

const OPENINGS = {
  trades: ['ecole', 'IMMERSIVE_HERO'],
  'back-to-school': ['enseignante'],
  features: ['colis', 'IMMERSIVE_HERO'],
  workflows: ['magasinier'],
  management: ['comptes', 'IMMERSIVE_HERO'],
  roles: ['atelier'],
  applications: ['paiement', 'IMMERSIVE_HERO'],
  intelligence: ['lecture'],
  'multi-site': ['groupe'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Gestion de librairie et papeterie | ${NAME} — Bookstore and stationery management | ${NAME} — Usimamizi wa duka la vitabu na vifaa`,
    'ISBN, éditions, fournitures, listes scolaires, kits, commandes spéciales, institutions et retours éditeurs. | ISBNs, editions, supplies, school lists, kits, special orders, institutions and publisher returns. | ISBN, matoleo, vifaa, orodha za shule, vifurushi, oda maalumu, taasisi na marejesho.', m.papeterie, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Librairies, papeteries, fournisseurs scolaires et de bureau | Bookstores, stationers, school and office suppliers | Maduka ya vitabu, vifaa, shule na ofisi'),
        title: t('Un livre n’est jamais juste un titre | A book is never just a title | Kitabu si kichwa tu'),
        lead: t('C’est une édition, un ISBN, un niveau scolaire, parfois une commande attendue depuis trois semaines. Okapi tient tout cela, du roman au cahier de brouillon. | It is an edition, an ISBN, a school level, sometimes an order awaited for three weeks. Okapi keeps track of it all, from the novel to the notebook. | Ni toleo, ISBN, ngazi ya shule, na wakati mwingine oda iliyosubiriwa wiki tatu. Okapi hushika yote, kutoka riwaya hadi daftari.'),
        media: m.papeterie, primaryLink: DEMO,
        secondaryLink: go('page:back-to-school', 'Préparer la rentrée | Prepare back to school | Jiandae kufungua shule'),
      }, { spacing: 'SPACIOUS', layout: 'BOTTOM' }),
      challenges('Les questions que l’on vous pose tous les jours | The questions you get every day | Maswali unayoulizwa kila siku', [
        ['« C’est bien l’édition demandée par l’école ? » | “Is this the edition the school asked for?” | “Hili ndilo toleo lililoombwa na shule?”', 'Chaque édition a sa fiche, son ISBN et son stock. | Every edition has its sheet, its ISBN and its stock. | Kila toleo lina maelezo, ISBN na hifadhi yake.'],
        ['« Mon livre est-il arrivé ? » | “Has my book arrived?” | “Kitabu changu kimefika?”', 'La commande spéciale est suivie, et le client prévenu à l’arrivée. | The special order is followed, and the customer is told on arrival. | Oda maalumu hufuatiliwa, na mteja hujulishwa kikifika.'],
        ['« Vous pouvez me chiffrer cette liste ? » | “Can you price this list?” | “Unaweza kunipa bei ya orodha hii?”', 'Les lignes deviennent des références, puis un devis. | Lines become references, then a quote. | Mistari huwa bidhaa, kisha nukuu.'],
        ['« Il reste des cahiers en réserve ? » | “Any notebooks left in the back?” | “Kuna daftari zilizobaki stoo?”', 'Unités, paquets et cartons se comptent ensemble, sans calcul. | Units, packs and cartons are counted together, without sums. | Kimoja, pakiti na katoni huhesabiwa pamoja, bila hesabu.'],
        ['« Ces invendus, on peut encore les rendre ? » | “Can we still return these unsold books?” | “Hivi visivyouzwa, bado tunaweza kurudisha?”', 'Les conditions et les délais de chaque éditeur sont affichés. | Each publisher’s terms and deadlines are shown. | Masharti na muda wa kila mchapishaji huonyeshwa.'],
        ['« Combien commander pour septembre ? » | “How many should we order for the new year?” | “Tuagize ngapi kwa mwaka mpya wa shule?”', 'La saison passée et les listes reçues guident les quantités. | Last season and the lists received guide the quantities. | Msimu uliopita na orodha zilizopokelewa huongoza kiasi.'],
      ], { layout: 'PAIRS' }),
      showcase('mondes', 'Trois métiers derrière une même vitrine | Three trades behind one shop window | Kazi tatu nyuma ya dirisha moja', [
        it('Conseiller un lecteur | Advise a reader | Shauri msomaji', 'Retrouver, comparer, recommander, commander. | Find, compare, recommend, order. | Tafuta, linganisha, pendekeza, agiza.', { media: m.livres }),
        it('Équiper une classe | Equip a class | Andaa darasa', 'Une liste entière, préparée élève par élève. | A whole list, prepared pupil by pupil. | Orodha nzima, mwanafunzi kwa mwanafunzi.', { media: m.enseignante }),
        it('Approvisionner une institution | Supply an institution | Hudumia taasisi', 'Un budget, des livraisons échelonnées, des factures suivies. | A budget, staggered deliveries, followed invoices. | Bajeti, uwasilishaji kwa awamu, ankara zinazofuatiliwa.', { media: m.institution }),
      ], { layout: 'GRID' }),
      table('perimetre', 'Du catalogue à la livraison | From catalogue to delivery | Kutoka orodha hadi uwasilishaji', null, ['Domaine | Domain | Eneo', 'Ce qui est couvert | What is covered | Kinachojumuishwa'], [
        row('Livres | Books | Vitabu', 'ISBN, éditions, auteurs, collections et niveaux | ISBN, editions, authors, series and levels | ISBN, matoleo, waandishi, mifululizo na ngazi'),
        row('Papeterie et bureau | Stationery and office | Vifaa na ofisi', 'Variantes, conditionnements et consommables | Variants, packaging and consumables | Aina, vifungashio na vifaa'),
        row('Saison scolaire | School season | Msimu wa shule', 'Listes, kits, substitutions et réservations | Lists, kits, substitutions and reservations | Orodha, vifurushi, mbadala na uhifadhi'),
        row('Éditeurs et achats | Publishers and purchasing | Wachapishaji na ununuzi', 'Remises, commandes, retours autorisés et avoirs | Discounts, orders, authorised returns and credits | Punguzo, oda, marejesho na mikopo'),
        row('Vente | Sales | Mauzo', 'Comptoir, commande spéciale, institutions et gros | Counter, special order, institutions and wholesale | Kaunta, oda maalumu, taasisi na jumla'),
        row('Pilotage | Management | Usimamizi', 'Huit tableaux de bord, intelligence et automatisations | Eight dashboards, intelligence and automations | Dashibodi nane, intelligence na otomatiki'),
      ], SURFACE),
      cta('Parlons de votre prochaine rentrée | Let’s talk about your next school season | Tuzungumzie msimu wako ujao wa shule'),
    ]),
  ...sheetsOf(NAME, m, {
    trades: { title: 'Métiers | Trades | Biashara', order: 10, seo: 'Librairies et papeteries | Bookstores and stationers | Maduka ya vitabu na vifaa',
      description: 'Librairies générales, scolaires et spécialisées, papeteries, fournitures de bureau, grossistes et fournisseurs d’institutions. | General, school and specialist bookstores, stationers, office supplies, wholesalers and institutional suppliers. | Maduka ya vitabu ya jumla, shule na maalumu, vifaa, ofisi, jumla na taasisi.', media: 'ecole',
      hero: ['Sept métiers voisins | Seven neighbouring trades | Biashara saba jirani', 'Du roman à la ramette de papier | From the novel to the ream of paper | Kutoka riwaya hadi rimu ya karatasi', 'Ils partagent une clientèle, pas les mêmes règles. | They share customers, not the same rules. | Wana wateja walewale, si kanuni zilezile.'],
      body: [lists('metiers', 'À qui s’adresse le produit | Who it is for | Kwa nani', null, D.TRADES, { layout: 'ACCORDION' }), table('profils', 'Vous vous reconnaîtrez ici | You will recognise yourself here | Utajitambua hapa', null, ['Vous êtes | You are | Wewe ni', 'Votre activité | Your business | Shughuli yako'], D.SIZES, SURFACE)],
      cta: 'Dites-nous ce que vous vendez | Tell us what you sell | Tuambie unauza nini' },
    'back-to-school': { title: 'Rentrée | Back to school | Shule', order: 15, seo: 'Livres, listes et kits scolaires | Books, lists and school kits | Vitabu, orodha na vifurushi vya shule',
      description: 'Fiches ISBN, listes d’écoles, kits, substitutions encadrées et préparation de la rentrée en quatorze étapes. | ISBN sheets, school lists, kits, controlled substitutions and back-to-school preparation in fourteen steps. | Maelezo ya ISBN, orodha za shule, vifurushi, mbadala na maandalizi ya hatua kumi na nne.', media: 'enseignante',
      hero: ['Livres et rentrée scolaire | Books and back to school | Vitabu na kufungua shule', 'La rentrée se gagne au printemps | Back to school is won months before | Msimu wa shule hushindwa miezi kabla', 'Quand la file se forme devant la porte, les kits sont déjà prêts. | When the queue forms at the door, the kits are already prepared. | Foleni inapoanza mlangoni, vifurushi viko tayari.'],
      body: [
        lists('kits', 'D’une liste papier à un sac complet | From a paper list to a full bag | Kutoka orodha ya karatasi hadi mfuko kamili', null, D.KIT),
        flow('saison', 'Les quatorze étapes d’une bonne rentrée | The fourteen steps of a good season | Hatua kumi na nne za msimu mzuri', 'Commencées tôt, elles se font sans courir. | Started early, they are done without rushing. | Zikianza mapema, hufanyika bila haraka.', D.SEASON, { layout: 'TIMELINE', tone: 'SURFACE' }),
        table('fiche', 'Ce qu’une fiche de livre doit dire | What a book sheet must say | Maelezo ya kitabu yanapaswa kusema', null, ['Information | Information | Taarifa', 'Ce qu’elle distingue | What it tells apart | Inachotofautisha', 'Ce qu’elle permet | What it allows | Inachowezesha'], D.BOOK_CARD),
      ],
      cta: 'Apportez-nous une liste d’école | Bring us a school list | Tuletee orodha ya shule' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Catalogue bibliographique, papeterie, éditeurs, achats, stocks, commandes spéciales, institutions, gros, retours et finance. | Book catalogue, stationery, publishers, purchasing, stock, special orders, institutions, wholesale, returns and finance. | Orodha ya vitabu, vifaa, wachapishaji, ununuzi, hifadhi, oda maalumu, taasisi, jumla, marejesho na fedha.', media: 'colis',
      hero: ['Tout ce que couvre le produit | Everything the product covers | Yote yanayojumuishwa', 'Un livre, un cahier et une cartouche ne se gèrent pas pareil | A book, a notebook and a cartridge are not managed alike | Kitabu, daftari na katriji havisimamiwi sawa', 'Chacun trouve ici ses propres règles. | Each finds its own rules here. | Kila kimoja kina kanuni zake hapa.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { layout: 'ACCORDION', tone: i % 2 ? 'SURFACE' : 'CANVAS' })),
      cta: 'Quelle partie vous prend le plus de temps ? | Which part takes most of your time? | Sehemu gani inakuchukulia muda mwingi?' },
    workflows: { seo: 'Parcours métier | Workflows | Michakato', description: 'Approvisionnement d’un livre, commande spéciale, liste scolaire, vente institutionnelle, distribution et exceptions. | Sourcing a book, special order, school list, institutional sale, distribution and exceptions. | Kupata kitabu, oda maalumu, orodha ya shule, mauzo ya taasisi, usambazaji na mambo ya kipekee.', media: 'magasinier',
      hero: ['Cinq chemins vers un lecteur | Five paths to a reader | Njia tano kwa msomaji', 'Suivre un livre jusqu’à la main qui l’ouvre | Follow a book to the hand that opens it | Fuata kitabu hadi mkono unaokifungua', 'De l’éditeur à l’étagère, de la liste au cartable. | From publisher to shelf, from list to school bag. | Kutoka mchapishaji hadi rafu, kutoka orodha hadi mkoba.', { secondaryLink: go('page:back-to-school', 'La rentrée | Back to school | Kufungua shule') }],
      body: [
        flow('approvisionnement', 'Approvisionner un livre | Sourcing a book | Kupata kitabu', 'Les titres proches ne se confondent plus. | Similar titles are no longer confused. | Vitabu vinavyofanana havichanganywi tena.', D.SUPPLY),
        flow('speciale', 'Commander un livre introuvable | Ordering a hard-to-find book | Kuagiza kitabu adimu', 'Le client part avec une date, pas avec un « peut-être ». | The customer leaves with a date, not a “maybe”. | Mteja anaondoka na tarehe, si “labda”.', D.SPECIAL, SURFACE),
        flow('scolaire', 'Servir une liste scolaire | Serving a school list | Kuhudumia orodha ya shule', 'Treize étapes que le parent ne verra jamais. | Thirteen steps the parent will never see. | Hatua kumi na tatu ambazo mzazi haoni.', D.SCHOOL, { layout: 'TIMELINE' }),
        flow('institution', 'Vendre à une institution | Selling to an institution | Kuuzia taasisi', 'Du besoin au règlement. | From need to payment. | Kutoka hitaji hadi malipo.', D.INSTITUTION, SURFACE),
        flow('distribution', 'Livrer un revendeur | Supplying a reseller | Kumhudumia muuzaji', 'Le tarif, le crédit, puis les cartons. | The price, the credit, then the cartons. | Bei, mkopo, kisha katoni.', D.WHOLESALE),
        flow('transfert', 'Déplacer un titre entre magasins | Moving a title between stores | Kuhamisha kitabu kati ya maduka', 'L’exemplaire rejoint son lecteur. | The copy joins its reader. | Nakala humfikia msomaji wake.', TRANSFER, SURFACE),
        table('exceptions', 'Quand l’histoire se complique | When the plot thickens | Mambo yanapokuwa magumu', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS),
      ],
      cta: 'Suivons une commande avec vous | Let’s follow an order with you | Tufuatilie oda pamoja nawe' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Huit tableaux de bord et quatorze indicateurs : livres, papeterie, rentrée, institutions, stocks, achats et clients. | Eight dashboards and fourteen indicators: books, stationery, school season, institutions, stock, purchasing and customers. | Dashibodi nane na viashiria kumi na vinne: vitabu, vifaa, msimu wa shule, taasisi, hifadhi, ununuzi na wateja.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Aimer les livres et tenir ses comptes | Love books and keep the accounts | Penda vitabu na utunze hesabu', 'La marge d’un manuel, d’un roman et d’une cartouche ne se ressemblent pas. | The margins on a textbook, a novel and a cartridge look nothing alike. | Faida ya kitabu cha kiada, riwaya na katriji hazifanani.'],
      body: [lists('tableaux', 'Huit tableaux de bord | Eight dashboards | Dashibodi nane', null, D.DASHBOARDS), table('indicateurs', 'Quatorze indicateurs du métier | Fourteen trade indicators | Viashiria kumi na vinne vya kazi', null, ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Regardons vos marges ensemble | Let’s look at your margins together | Tutazame faida zako pamoja' },
    roles: { seo: 'Libraires, papetiers et équipes | Booksellers, stationers and teams | Wauzaji vitabu na timu', description: 'Direction, libraire, papetier, caissier, acheteur, préparateur et commercial : à chacun son espace. | Management, bookseller, stationer, cashier, buyer, picker and sales rep: a space for each. | Uongozi, muuzaji vitabu, wa vifaa, mhudumu, mnunuzi, mwandaaji na wakala: eneo kwa kila mmoja.', media: 'atelier',
      hero: ['Sept métiers | Seven roles | Kazi saba', 'Le libraire conseille. Okapi se souvient. | The bookseller advises. Okapi remembers. | Muuzaji anashauri. Okapi inakumbuka.', 'Moins de recherche dans les cartons, plus de temps avec les lecteurs. | Less searching through boxes, more time with readers. | Kutafuta kidogo kwenye masanduku, muda zaidi na wasomaji.'],
      body: [lists('metiers', 'Chaque métier a son espace | Every role has its space | Kila kazi ina eneo lake', null, D.ROLES), benefits('valeur', 'Ce que l’on ressent très vite | What people feel very quickly | Kinachohisiwa haraka', null, [
        it('Un accueil plus sûr | A more confident welcome | Mapokezi yenye uhakika', 'La réponse arrive pendant la conversation. | The answer comes during the conversation. | Jibu huja wakati wa mazungumzo.'),
        it('Une saison sans panique | A season without panic | Msimu bila hofu', 'Les tâches de rentrée sont réparties à l’avance. | Season tasks are shared out ahead. | Kazi za msimu hugawiwa mapema.'),
        it('Des promesses tenues | Promises kept | Ahadi zinazotimizwa', 'Aucune commande spéciale ne reste oubliée. | No special order is forgotten. | Hakuna oda maalumu inayosahaulika.'),
      ], SURFACE)],
      cta: 'Faites tester la recherche à votre libraire | Let your bookseller try the search | Mwache muuzaji wako ajaribu utafutaji' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Web, POS, Operations, Desktop, portail pour lecteurs, écoles et revendeurs, et huit applications mobiles. | Web, POS, Operations, Desktop, a portal for readers, schools and resellers, and eight mobile apps. | Web, POS, Operations, Desktop, lango la wasomaji, shule na wauzaji, na programu nane za simu.', media: 'paiement',
      hero: ['Au comptoir, au salon du livre, à l’école | At the counter, the book fair, the school | Kaunta, maonyesho ya vitabu, shuleni', 'La librairie va là où sont les lecteurs | The bookstore goes where readers are | Duka la vitabu linakwenda waliko wasomaji', 'Un stand, une cour d’école, un comptoir : le même catalogue. | A stand, a schoolyard, a counter: the same catalogue. | Kibanda, uwanja wa shule, kaunta: orodha ileile.'],
      body: [lists('applications', 'Les applications | The applications | Programu', null, D.APPLICATIONS), lists('mobile', 'En déplacement | On the move | Safarini', null, D.MOBILE, { layout: 'COLUMNS', tone: 'SURFACE' })],
      cta: 'Voyez le portail des écoles | See the school portal | Ona lango la shule' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Demande de livres, saison scolaire, catalogue, éditeurs, recommandations et institutions, avec copilote. | Book demand, school season, catalogue, publishers, recommendations and institutions, with a copilot. | Mahitaji ya vitabu, msimu wa shule, orodha, wachapishaji, mapendekezo na taasisi, na copilot.', media: 'lecture',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Lire entre les lignes de vos ventes | Read between the lines of your sales | Soma kati ya mistari ya mauzo yako', 'Un titre demandé trois fois et jamais en stock est une bonne nouvelle, si vous la voyez. | A title requested three times and never in stock is good news, if you see it. | Kitabu kilichoombwa mara tatu bila kuwepo ni habari njema, ukiiona.'],
      body: [lists('copilote', 'Des questions de libraire | A bookseller’s questions | Maswali ya muuzaji vitabu', 'Les réponses viennent de vos données, dans la limite de vos accès. | Answers come from your data, within your access rights. | Majibu hutoka kwenye data yako, ndani ya ruhusa zako.', D.COPILOT, { layout: 'COLUMNS' }), lists('analyses', 'Six lectures de votre activité | Six readings of your business | Mitazamo sita ya biashara yako', null, D.INTELLIGENCE, SURFACE), table('automatisations', 'Quand ceci arrive, cela se fait | When this happens, that gets done | Hili likitokea, lile hufanyika', null, ['Quand… | When… | Wakati…', 'Alors… | Then… | Basi…'], D.AUTOMATIONS),
        notice('Les quantités suggérées pour une saison reposent sur vos ventes passées, les listes enregistrées et votre calendrier. Les changements de programme ou d’édition décidés par les établissements restent à vérifier auprès d’eux. | Quantities suggested for a season rely on your past sales, the lists recorded and your calendar. Changes of curriculum or edition decided by schools remain to be checked with them. | Kiasi kinachopendekezwa kwa msimu hutegemea mauzo yaliyopita, orodha zilizosajiliwa na kalenda yako. Mabadiliko ya mtaala au toleo yaliyoamuliwa na shule yahakikiwe nao.')],
      cta: 'Préparons vos quantités de rentrée | Let’s prepare your season quantities | Tuandae kiasi cha msimu wako' },
    'multi-site': { seo: 'Réseaux et distribution | Networks and distribution | Mitandao na usambazaji', description: 'De la librairie indépendante au réseau, au groupe de papeteries et au distributeur national. | From the independent bookstore to the network, stationery group and national distributor. | Kutoka duka huru hadi mtandao, kikundi cha maduka na msambazaji wa kitaifa.', media: 'groupe',
      hero: ['Librairies, papeteries, entrepôts | Bookstores, stationers, warehouses | Maduka ya vitabu, vifaa, maghala', 'Chaque nouvelle adresse hérite du catalogue | Every new address inherits the catalogue | Kila tawi jipya hurithi orodha', 'Le travail fait une fois sert partout. | Work done once serves everywhere. | Kazi iliyofanywa mara moja hutumika kote.'],
      body: [lists('niveaux', 'Six chapitres de croissance | Six chapters of growth | Sura sita za ukuaji', null, D.GROWTH)],
      cta: 'Écrivons le chapitre suivant | Let’s write the next chapter | Tuandike sura inayofuata' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise pour librairies, papeteries, grossistes et réseaux. | Lite, Professional, Business / Advanced and Enterprise for bookstores, stationers, wholesalers and networks. | Lite, Professional, Business / Advanced na Enterprise kwa maduka, jumla na mitandao.', media: 'projet',
      hero: ['Quatre niveaux | Four levels | Viwango vinne', 'Une petite librairie a droit à de grands outils | A small bookstore deserves great tools | Duka dogo la vitabu linastahili zana bora', 'Vous activez les écoles, le gros ou le réseau le jour où vous en avez besoin. | You switch on schools, wholesale or the network the day you need them. | Unawasha shule, jumla au mtandao siku unapohitaji.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, D.OFFERS), table('segments', 'Le point de départ selon votre activité | Where to start, by activity | Pa kuanzia kulingana na shughuli', null, ['Votre activité | Your business | Shughuli yako', 'L’essentiel pour vous | What matters to you | Muhimu kwako'], D.SEGMENTS, SURFACE),
        drivers([...PRICE_DRIVERS.slice(0, 2), it('Votre catalogue | Your catalogue | Orodha yako', 'Le nombre de références et les capacités bibliographiques. | The number of references and bibliographic capabilities. | Idadi ya bidhaa na uwezo wa vitabu.'), it('Écoles et distribution | Schools and distribution | Shule na usambazaji', 'Les institutions, le gros et le niveau d’accompagnement. | Institutions, wholesale and level of support. | Taasisi, jumla na kiwango cha msaada.')])],
      cta: 'Choisissez l’offre qui vous convient | Choose the plan that suits you | Chagua mpango unaokufaa' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Diagnostic, normalisation des ISBN, papeterie, listes scolaires, reprise des données, formation et démarrage. | Diagnosis, ISBN standardisation, stationery, school lists, migration, training and go-live. | Uchunguzi, kusanifisha ISBN, vifaa, orodha za shule, kuhamisha data, mafunzo na kuanza.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'Votre catalogue existe déjà. On le met en ordre. | Your catalogue already exists. We put it in order. | Orodha yako ipo tayari. Tunaipanga.', 'Un tableur, un ancien logiciel ou un cahier : on part de ce que vous avez. | A spreadsheet, old software or a notebook: we start from what you have. | Jedwali, programu ya zamani au daftari: tunaanza na ulichonacho.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes, hors saison de préférence | Eight steps, preferably off-season | Hatua nane, ikiwezekana nje ya msimu', 'Pour que la prochaine rentrée soit la première avec Okapi. | So the next season is your first with Okapi. | Ili msimu ujao uwe wa kwanza na Okapi.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Choisissons une date | Let’s pick a date | Tuchague tarehe' },
  }),
});
