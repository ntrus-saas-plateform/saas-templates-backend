/**
 * Okapi Wholesale: every public page of the product, from « Dossier 12 — Okapi Wholesale ».
 * No price, figure, customer or certification is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, s, sheetsOf, showcase, SURFACE, t, table } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'WHOLESALE';
export const SLUG = 'okapi-wholesale';
export const MEDIA = photos('entrepot', 'accord', 'magasinier', 'allees', 'colis', 'comptes', 'responsable', 'atelier', 'caisse', 'bureau', 'lecture', 'groupe', 'projet', 'solutions', 'encaissement');

const NAME = 'Okapi Wholesale';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Le volume, le bon prix et la confiance, tenus ensemble. | Volume, the right price and trust, held together. | Kiasi, bei sahihi na uaminifu, pamoja.'),
  summary: t('La gestion du commerce de gros : catalogue et conditionnements, achats et importations, prix par palier et par contrat, comptes et crédits, entrepôts, expéditions, Cash & Carry et recouvrement. | Wholesale management: catalogue and packaging, purchasing and imports, tiered and contract prices, accounts and credit, warehouses, shipping, Cash & Carry and collection. | Usimamizi wa biashara ya jumla: orodha, ununuzi na uagizaji, bei za ngazi na mikataba, akaunti na mikopo, maghala, usafirishaji, Cash & Carry na ukusanyaji.'),
  palette: { canvas: '#ffffff', surface: '#f2f0f8', ink: '#18122b', primary: '#3d2b78', onPrimary: '#ffffff', accent: '#f2b632' },
  typography: 'MODERN',
  corners: 'SHARP',
  pattern: 'GRID',
  logoMediaId: null,
  coverMediaId: m.entrepot,
});

const OPENINGS = {
  houses: ['colis', 'IMMERSIVE_HERO'],
  pricing: ['bureau'],
  accounts: ['accord', 'IMMERSIVE_HERO'],
  features: ['allees', 'IMMERSIVE_HERO'],
  workflows: ['magasinier'],
  management: ['comptes'],
  roles: ['responsable'],
  applications: ['caisse'],
  intelligence: ['lecture'],
  'multi-site': ['groupe', 'IMMERSIVE_HERO'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Gestion du commerce de gros B2B | ${NAME} — B2B wholesale management | ${NAME} — Usimamizi wa biashara ya jumla`,
    'Prix par palier, contrats, crédits, entrepôts, expéditions et Cash & Carry pour grossistes, semi-grossistes et importateurs. | Tiered prices, contracts, credit, warehouses, shipping and Cash & Carry for wholesalers and importers. | Bei za ngazi, mikataba, mikopo, maghala, usafirishaji na Cash & Carry kwa wauzaji wa jumla.', m.entrepot, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Grossistes, semi-grossistes et importateurs | Wholesalers, semi-wholesalers and importers | Wauzaji wa jumla na waagizaji'),
        title: t('Vos clients ont des clients. Ne les faites pas attendre. | Your customers have customers. Don’t keep them waiting. | Wateja wako wana wateja. Usiwacheleweshe.'),
        lead: t('Une étagère vide chez un détaillant commence souvent dans un entrepôt. Okapi Wholesale relie le prix, le stock, le crédit et le quai. | An empty shelf at a retailer often starts in a warehouse. Okapi Wholesale connects price, stock, credit and dock. | Rafu tupu ya muuzaji mara nyingi huanzia ghalani. Okapi Wholesale huunganisha bei, hifadhi, mkopo na usafirishaji.'),
        media: m.entrepot, primaryLink: DEMO,
        secondaryLink: go('page:pricing', 'Voir les prix par palier | See tiered prices | Ona bei za ngazi'),
      }, { spacing: 'SPACIOUS' }),
      showcase('poignee', 'Le gros, c’est une relation | Wholesale is a relationship | Jumla ni uhusiano', [
        it('Un accord | An agreement | Makubaliano', 'Un prix, un volume, une échéance. Écrits, pas racontés. | A price, a volume, a due date. Written, not told. | Bei, kiasi, tarehe. Vimeandikwa, si kusimuliwa.', { media: m.accord }),
        it('Une préparation | An order picked | Maandalizi', 'Six cartons demandés, six cartons scannés, six cartons chargés. | Six cartons asked for, six scanned, six loaded. | Katoni sita zimeombwa, sita zimeskaniwa, sita zimepakiwa.', { media: m.magasinier }),
        it('Un règlement | A payment | Malipo', 'La facture dit ce qui a été livré. Elle se paie sans discussion. | The invoice says what was delivered. It is paid without debate. | Ankara husema kilichofika. Hulipwa bila ubishi.', { media: m.comptes }),
      ]),
      challenges('Six phrases de grossistes | Six things wholesalers say | Kauli sita za wauzaji wa jumla', [
        ['« Quel prix lui avait-on promis ? » | “What price had we promised?” | “Tulimwahidi bei gani?”', 'Contrat, palier et promotion s’appliquent dans l’ordre que vous fixez. | Contract, tier and promotion apply in the order you set. | Mkataba, ngazi na promosheni hutumika kwa mpangilio wako.'],
        ['« On a livré, mais il dépasse déjà son crédit. » | “We delivered, but it’s already over its credit.” | “Tumeleta, lakini tayari amezidi mkopo.”', 'La limite se vérifie à la commande, jamais après le camion. | The limit is checked at the order, never after the truck. | Kikomo hukaguliwa kwenye oda, si baada ya lori.'],
        ['« Le chiffre monte, la trésorerie descend. » | “Sales go up, cash goes down.” | “Mauzo yanapanda, fedha zinashuka.”', 'Marge, transport et délai de paiement se lisent ensemble. | Margin, transport and payment time are read together. | Faida, usafiri na muda wa malipo husomwa pamoja.'],
        ['« Il manquait deux cartons, encore. » | “Two cartons missing, again.” | “Katoni mbili zilikosekana, tena.”', 'Un contrôle avant l’emballage, une preuve à l’arrivée. | A check before packing, a proof on arrival. | Ukaguzi kabla ya kufunga, ushahidi inapofika.'],
        ['« Ce client n’est plus venu depuis mars. » | “That customer hasn’t come since March.” | “Mteja huyo hajaja tangu Machi.”', 'Son silence alerte le commercial au bout de quelques semaines. | The silence alerts the salesperson within weeks. | Ukimya wake humjulisha muuzaji ndani ya wiki chache.'],
        ['« Ce lot est rappelé : qui l’a reçu ? » | “This batch is recalled: who got it?” | “Kundi hili limerudishwa: nani alilipokea?”', 'La liste des clients livrés sort en un instant. | The list of supplied customers comes out in a moment. | Orodha ya wateja waliopokea hutoka papo hapo.'],
      ], { tone: 'CANVAS' }),
      audiences('Votre façon de vendre | The way you sell | Namna unavyouza', null, [
        it('Sur commande | To order | Kwa oda', 'Vos commerciaux vendent, vos camions livrent. | Your salespeople sell, your trucks deliver. | Wauzaji wako huuza, malori hupeleka.', { link: go('page:accounts', 'Comptes et contrats | Accounts and contracts | Akaunti na mikataba') }),
        it('En Cash & Carry | Cash & Carry | Cash & Carry', 'Le professionnel choisit, paie, emporte. | Trade customers choose, pay, take away. | Mteja huchagua, hulipa, huchukua.', { link: go('page:workflows', 'Voir le passage en caisse | See the checkout | Ona malipo') }),
        it('À l’importation | By importing | Kwa kuagiza', 'Du conteneur au carton, un coût exact. | From container to carton, an exact cost. | Kutoka kontena hadi katoni, gharama sahihi.', { link: go('page:features', 'Voir les achats | See purchasing | Ona ununuzi') }),
      ], SURFACE),
      benefits('valeur', 'Ce que votre maison y gagne | What your house gains | Faida kwa biashara yako', null, [
        it('Des prix tenus | Prices that hold | Bei zinazoshikilia', 'La marge ne s’use plus de remise en remise. | Margin no longer wears away discount by discount. | Faida haipungui tena kwa punguzo.'),
        it('Un crédit serein | Calm credit | Mkopo salama', 'On dit oui en sachant pourquoi. | You say yes knowing why. | Unasema ndiyo ukijua sababu.'),
        it('Un entrepôt fluide | A flowing warehouse | Ghala linalotiririka', 'Moins de pas, moins d’erreurs. | Fewer steps, fewer mistakes. | Hatua chache, makosa machache.'),
        it('Des clients qui restent | Customers who stay | Wateja wanaobaki', 'Livrés à l’heure, au bon compte. | Delivered on time, for the right amount. | Hupokea kwa wakati, kwa kiasi sahihi.'),
      ]),
      cta('Parlez-nous de votre plus gros client | Tell us about your biggest customer | Tuambie kuhusu mteja wako mkubwa'),
    ]),
  ...sheetsOf(NAME, m, {
    houses: { title: 'Maisons de gros | Wholesale houses | Biashara za jumla', order: 10, seo: 'Grossistes, semi-grossistes et Cash & Carry | Wholesalers and Cash & Carry | Wauzaji wa jumla na Cash & Carry',
      description: 'Généraliste, alimentaire, grande consommation, technique, fournitures, importation, semi-gros, Cash & Carry et groupement d’achat. | General, food, fast-moving, technical, supplies, importing, semi-wholesale, Cash & Carry and buying group. | Aina tisa za biashara ya jumla.', media: 'colis',
      hero: ['Neuf modèles | Nine models | Aina tisa', 'Le gros n’a pas un seul visage | Wholesale has more than one face | Jumla haina sura moja', 'L’épicier vient chaque mardi, l’école une fois par an. Votre organisation change avec eux. | The grocer comes every Tuesday, the school once a year. Your organisation changes with them. | Muuza duka huja kila Jumanne, shule mara moja kwa mwaka.'],
      body: [lists('modeles', 'Votre maison est-elle ici ? | Is your house here? | Je, biashara yako ipo hapa?', null, D.HOUSES), table('acheteurs', 'Ce que vos acheteurs attendent | What your buyers expect | Wanachotarajia wanunuzi wako', null, ['Client | Customer | Mteja', 'Son attente | What they expect | Matarajio yake'], D.BUYERS, SURFACE), notice('Votre métier est surtout de couvrir des territoires avec un réseau de partenaires ? Okapi Distribution est construit pour cela. | Is your business mainly covering territories through partners? Okapi Distribution is built for that. | Biashara yako ni kufikia maeneo kupitia washirika? Okapi Distribution imeundwa kwa hilo.', 'Un autre modèle ? | Another model? | Aina nyingine?')],
      cta: 'Décrivez-nous votre maison | Describe your house to us | Tueleze biashara yako' },
    pricing: { title: 'Prix de gros | Wholesale prices | Bei za jumla', order: 12, seo: 'Prix par palier, client et contrat | Prices by tier, customer and contract | Bei kwa ngazi, mteja na mkataba',
      description: 'Paliers de quantité, tarifs par client, contrats, promotions et marge minimale, appliqués sans calcul à la main. | Quantity tiers, customer prices, contracts, promotions and minimum margin, applied without manual sums. | Ngazi za idadi, bei za wateja, mikataba, promosheni na faida ya chini.', media: 'bureau',
      hero: ['Prix de gros | Wholesale prices | Bei za jumla', 'Le vingtième carton a son propre prix | The twentieth carton has its own price | Katoni ya ishirini ina bei yake', 'Vos règles sont écrites une fois. Le commercial, la caisse et le portail les respectent. | Your rules are written once. Salesperson, till and portal respect them. | Kanuni huandikwa mara moja. Muuzaji, kaunta na lango huziheshimu.'],
      body: [table('paliers', 'Un exemple de paliers | An example of tiers | Mfano wa ngazi', 'Les seuils sont les vôtres ; ceux-ci servent d’illustration. | The thresholds are yours; these are only an illustration. | Viwango ni vyako; hivi ni mfano tu.', ['Quantité | Quantity | Idadi', 'Ce qui se passe | What happens | Kinachotokea'], D.TIERS), lists('regles', 'Trois règles, aucune surprise | Three rules, no surprise | Kanuni tatu, hakuna mshangao', null, D.PRICING, { ...SURFACE, layout: 'COLUMNS' })],
      cta: 'Écrivons vos paliers | Let’s write your tiers | Tuandike ngazi zako' },
    accounts: { title: 'Comptes et crédit | Accounts and credit | Akaunti na mikopo', order: 15, seo: 'Comptes B2B, crédit, contrats, recouvrement | B2B accounts, credit, contracts | Akaunti za B2B, mikopo, mikataba',
      description: 'Compte professionnel, plafonds, contrats, commandes récurrentes et recouvrement respectueux du client. | Trade account, limits, contracts, recurring orders and collection that respects the customer. | Akaunti ya biashara, viwango, mikataba, oda za kawaida na ukusanyaji wa heshima.', media: 'accord',
      hero: ['Comptes et crédit | Accounts and credit | Akaunti na mikopo', 'La confiance se mesure, puis elle s’accorde | Trust is measured, then given | Uaminifu hupimwa, kisha hutolewa', 'Faire crédit fait vendre. Encore faut-il savoir à qui, combien et jusqu’à quand. | Credit sells. You still need to know who, how much and until when. | Mkopo huuza. Lakini lazima ujue nani, kiasi gani na hadi lini.'],
      body: [lists('compte', 'Autour du client | Around the customer | Kumzunguka mteja', null, D.ACCOUNT), flow('recurrente', 'La commande qui revient | The order that returns | Oda inayorudi', 'Le contrat travaille, votre équipe vérifie. | The contract works, your team checks. | Mkataba hufanya kazi, timu hukagua.', D.RECURRING, SURFACE), flow('recouvrer', 'Encaisser sans fâcher | Collecting without offence | Kukusanya bila kukosana', 'Sept gestes, du matin de l’échéance à la clôture. | Seven actions, from due date to closing. | Hatua saba, kutoka tarehe ya mwisho hadi kufunga.', D.COLLECTION, { layout: 'TIMELINE' })],
      cta: 'Relisons vos créances ensemble | Let’s review your receivables | Tupitie madai yako pamoja' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Référentiel, fournisseurs, importation, lots, entrepôts, préparation, expédition, commandes, finance et traçabilité. | Master data, suppliers, imports, batches, warehouses, picking, shipping, orders, finance and traceability. | Rejista, wasambazaji, uagizaji, makundi, maghala, maandalizi, usafirishaji, oda, fedha.', media: 'allees',
      hero: ['Seize domaines | Sixteen domains | Maeneo kumi na sita', 'De la grande quantité, sans grand désordre | Large quantities, without large disorder | Kiasi kikubwa, bila fujo kubwa', 'Chaque palette sait d’où elle vient, ce qu’elle vaut et où elle va. | Every pallet knows where it comes from, what it is worth and where it goes. | Kila godoro linajua lilipotoka, thamani yake na linakoenda.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'CARDS' : 'ACCORDION' })),
      cta: 'Parcourons votre entrepôt | Let’s walk your warehouse | Tutembelee ghala lako' },
    workflows: { seo: 'Parcours métier | Workflows | Michakato', description: 'Approvisionner, vendre en B2B, encaisser en Cash & Carry, préparer, expédier et régler onze situations délicates. | Supply, sell B2B, take payment in Cash & Carry, pick, ship and settle eleven tricky situations. | Kuleta bidhaa, kuuza B2B, Cash & Carry, kuandaa na kutuma.', media: 'magasinier',
      hero: ['Au quotidien | Day to day | Kila siku', 'La commande avance, personne ne court | The order moves on, nobody runs | Oda inasonga, hakuna anayekimbia', 'Chaque étape a un responsable. La suivante sait quand commencer. | Every step has an owner. The next knows when to start. | Kila hatua ina mhusika. Inayofuata hujua lini kuanza.', { secondaryLink: go('page:accounts', 'Voir la commande récurrente | See recurring orders | Ona oda za kawaida') }],
      body: [
        flow('vendre', 'Vendre à un professionnel | Selling to a business | Kuuza kwa biashara', 'Cinq métiers se passent le relais. | Five roles hand over to each other. | Kazi tano hupokezana.', D.SALE, { layout: 'TIMELINE' }),
        flow('approvisionner', 'Approvisionner | Supplying | Kuleta bidhaa', 'Acheter tôt, acheter juste. | Buy early, buy right. | Nunua mapema, nunua sahihi.', D.SUPPLY, SURFACE),
        flow('cash-carry', 'Passer en Cash & Carry | Going through Cash & Carry | Kupitia Cash & Carry', 'Le client conduit, votre équipe rassure. | The customer leads, your team reassures. | Mteja huongoza, timu humsaidia.', D.CARRY),
        flow('expedier', 'Préparer et expédier | Picking and shipping | Kuandaa na kutuma', 'Du rayonnage à la porte du client. | From racking to the customer’s door. | Kutoka rafu hadi mlango wa mteja.', D.SHIPPING, SURFACE),
        table('exceptions', 'Les cas qui réveillent la nuit | The cases that keep you awake | Hali zinazokukosesha usingizi', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS),
      ],
      cta: 'Suivons une vraie commande | Let’s follow a real order | Tufuate oda halisi' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Huit tableaux de bord et dix-huit indicateurs, de l’OTIF au DSO, par client, canal, entrepôt et contrat. | Eight dashboards and eighteen indicators, from OTIF to DSO, by customer, channel, warehouse and contract. | Dashibodi nane na viashiria kumi na nane.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Vendre beaucoup ne suffit pas | Selling a lot is not enough | Kuuza sana hakutoshi', 'En gros, la marge est fine. Un point perdu se cherche tout de suite. | In wholesale, margins are thin. A lost point is chased at once. | Kwa jumla, faida ni ndogo. Kilichopotea hutafutwa mara moja.'],
      body: [lists('tableaux', 'Huit tableaux de bord | Eight dashboards | Dashibodi nane', null, D.DASHBOARDS), table('indicateurs', 'Dix-huit indicateurs | Eighteen indicators | Viashiria kumi na nane', 'Par client, canal, produit, territoire ou entrepôt, selon les droits. | By customer, channel, product, territory or warehouse, depending on rights. | Kwa mteja, njia, bidhaa, eneo au ghala, kulingana na haki.', ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Cherchons votre point de marge | Let’s find your margin point | Tutafute faida yako' },
    roles: { seo: 'Commerciaux, entrepôt, crédit et clients | Sales, warehouse, credit and customers | Mauzo, ghala, mikopo na wateja', description: 'Direction, ventes, achats, entrepôt, préparation, livraison, crédit, Cash & Carry et client professionnel. | Management, sales, purchasing, warehouse, picking, delivery, credit, Cash & Carry and trade customer. | Uongozi, mauzo, ununuzi, ghala, uwasilishaji, mikopo na mteja.', media: 'responsable',
      hero: ['Dix métiers | Ten roles | Kazi kumi', 'Le commercial promet, l’entrepôt tient parole | Sales promises, the warehouse keeps its word | Mauzo huahidi, ghala hutimiza', 'Encore faut-il qu’ils regardent la même chose. | They just need to be looking at the same thing. | Lazima tu waangalie kitu kimoja.'],
      body: [lists('metiers', 'Dix écrans, une commande | Ten screens, one order | Skrini kumi, oda moja', null, D.ROLES)],
      cta: 'Réunissez ventes et entrepôt | Bring sales and warehouse together | Kutanisha mauzo na ghala' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Web, POS, Operations, Business Management, portail client, Desktop et huit applications mobiles. | Web, POS, Operations, Business Management, customer portal, Desktop and eight mobile apps. | Web, POS, Operations, Business Management, lango la wateja, Desktop na programu nane za simu.', media: 'caisse',
      hero: ['Quatorze applications | Fourteen applications | Programu kumi na nne', 'Votre client commande à minuit. Tout est prêt à six heures. | Your customer orders at midnight. All is ready at six. | Mteja anaagiza usiku wa manane. Saa kumi na mbili yote tayari.', 'Le portail, le commercial et la caisse écrivent dans le même carnet. | Portal, salesperson and till write in the same book. | Lango, muuzaji na kaunta huandika kwenye daftari moja.'],
      body: [lists('applications', 'Au bureau, en caisse, au quai | At the desk, the till, the dock | Ofisini, kaunta, mapokezi', null, D.APPLICATIONS), lists('mobile', 'Chez le client, en allée, sur la route | At the customer’s, in the aisle, on the road | Kwa mteja, ghalani, barabarani', null, D.MOBILE, { tone: 'SURFACE', layout: 'COLUMNS' })],
      cta: 'Passez une commande d’essai | Place a trial order | Weka oda ya majaribio' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Dix analyses, un copilote et douze automatisations pour la demande, les prix, le crédit, l’entrepôt et les clients. | Ten analyses, a copilot and twelve automations for demand, prices, credit, warehouse and customers. | Uchambuzi kumi, msaidizi na otomatiki kumi na mbili.', media: 'lecture',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Trois mille clients, et celui qui s’éloigne | Three thousand customers, and the one drifting away | Wateja elfu tatu, na mmoja anayeondoka', 'Okapi le voit avant la fin du trimestre, et vous propose quoi faire. | Okapi sees it before the quarter ends, and suggests what to do. | Okapi humwona kabla ya robo mwaka kuisha, na kupendekeza hatua.'],
      body: [lists('analyses', 'Dix analyses | Ten analyses | Uchambuzi kumi', null, D.INTELLIGENCE), lists('copilote', 'Le copilote, au bon moment | The copilot, at the right moment | Msaidizi, wakati sahihi', null, D.COPILOT, { tone: 'SURFACE', layout: 'COLUMNS' }), table('regles', 'Douze automatisations | Twelve automations | Otomatiki kumi na mbili', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Un score de risque éclaire, il ne condamne pas un client. Crédit, remises exceptionnelles, ajustements de stock et paiements restent décidés par une personne habilitée. | A risk score informs; it does not condemn a customer. Credit, exceptional discounts, stock adjustments and payments are decided by an authorised person. | Alama ya hatari hutoa taarifa, haimhukumu mteja. Mikopo, punguzo, marekebisho na malipo huamuliwa na mtu mwenye mamlaka.')],
      cta: 'Quels clients s’éloignent ? | Which customers are drifting? | Wateja gani wanaondoka?' },
    'multi-site': { seo: 'Entrepôts, territoires et groupes | Warehouses, territories and groups | Maghala, maeneo na vikundi', description: 'D’un entrepôt à un groupe : dépôts, territoires, importation, sociétés et politique commerciale commune. | From one warehouse to a group: depots, territories, imports, companies and a shared sales policy. | Kutoka ghala moja hadi kikundi.', media: 'groupe',
      hero: ['Cinq échelles | Five scales | Viwango vitano', 'Un deuxième entrepôt ne double pas les problèmes | A second warehouse does not double the problems | Ghala la pili haliongezi matatizo maradufu', 'Il double la portée de ce qui marche déjà. | It doubles the reach of what already works. | Huongeza ufikiaji wa kinachofanya kazi.'],
      body: [lists('echelles', 'Changer d’échelle | Changing scale | Kubadili kiwango', null, D.GROWTH), table('gouvernance', 'Qui décide de quoi | Who decides what | Nani anaamua nini', null, ['Sujet | Subject | Mada', 'Décision | Decision | Uamuzi'], D.GOVERNANCE, SURFACE)],
      cta: 'Où ouvrir le prochain dépôt ? | Where to open the next depot? | Depo ijayo iwe wapi?' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, du petit grossiste au groupe commercial. | Lite, Professional, Business / Advanced and Enterprise, from small wholesaler to commercial group. | Lite, Professional, Business / Advanced na Enterprise.', media: 'projet',
      hero: ['Quatre offres | Four offers | Ofa nne', 'Nous aussi, nous pensons par palier | We think in tiers too | Sisi pia hufikiria kwa ngazi', 'Vous montez quand vos volumes montent, sans changer d’outil. | You move up when your volumes do, without changing tools. | Unapanda kiasi chako kinapopanda, bila kubadili zana.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Votre palier | Your tier | Ngazi yako', null, D.OFFERS), drivers([it('Vos entrepôts | Your warehouses | Maghala yako', 'Établissements, dépôts et caisses. | Locations, depots and tills. | Matawi, depo na kaunta.'), it('Votre force de vente | Your sales force | Timu yako ya mauzo', 'Utilisateurs, commerciaux et clients actifs. | Users, salespeople and active customers. | Watumiaji, wauzaji na wateja.'), PRICE_DRIVERS[2], it('Vos capacités | Your capabilities | Uwezo wako', 'Logistique, importation, portail, intelligence, accompagnement. | Logistics, imports, portal, intelligence, support. | Usafirishaji, uagizaji, lango, intelligence, msaada.')])],
      cta: 'Négocions, vous connaissez le métier | Let’s negotiate, you know the trade | Tujadiliane, unaijua kazi' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Écoute, catalogue, règles de prix, clients, entrepôt, formation, essai réel et bascule. | Listening, catalogue, price rules, customers, warehouse, training, real test and switch. | Kusikiliza, orodha, kanuni za bei, wateja, ghala, mafunzo na majaribio.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'Vos clients ne verront que la différence | Your customers will only see the difference | Wateja wako wataona tofauti tu', 'Les livraisons continuent pendant que nous préparons la suite. | Deliveries go on while we prepare what comes next. | Mizigo inaendelea tunapoandaa kinachofuata.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes | Eight steps | Hatua nane', 'Un entrepôt d’abord, bien fait. | One warehouse first, done well. | Ghala moja kwanza, vizuri.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Choisissons le premier entrepôt | Let’s choose the first warehouse | Tuchague ghala la kwanza' },
  }),
});
