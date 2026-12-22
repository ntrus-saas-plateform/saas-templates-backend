/**
 * Okapi Cosmetics Retail: every public page of the product, from « Dossier 07 ».
 * No price, figure, customer, certification or health claim is added.
 */
import { withOpenings } from '../dsl.mjs';
import { benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, row, s, sheetsOf, showcase, SURFACE, t, table, TRANSFER } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'COSMETICS_RETAIL';
export const SLUG = 'okapi-cosmetics-retail';
export const MEDIA = photos('salon', 'commercante', 'comptoir', 'boutique', 'encaissement', 'bienetre', 'allees', 'analyse', 'cliente', 'equipe', 'vision', 'groupe', 'comptes');

const NAME = 'Okapi Cosmetics Retail';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Chaque nuance à sa place, chaque cliente reconnue. | Every shade in its place, every customer recognised. | Kila rangi mahali pake, kila mteja anatambuliwa.'),
  summary: t('La gestion des boutiques de beauté, parfumeries et distributeurs : nuances, fragrances, soins, coffrets, lots et dates, fidélité, vente en gros et rentabilité par marque. | Management for beauty shops, perfumeries and distributors: shades, fragrances, skincare, gift sets, batches and dates, loyalty, wholesale and profitability by brand. | Usimamizi wa maduka ya urembo, manukato na wasambazaji: rangi, harufu, huduma ya ngozi, seti, makundi na tarehe, uaminifu, jumla na faida kwa chapa.'),
  palette: { canvas: '#fffafa', surface: '#faeef0', ink: '#331a26', primary: '#8c2f53', onPrimary: '#ffffff', accent: '#e8a98f' },
  typography: 'EDITORIAL',
  corners: 'ROUND',
  pattern: 'WAVES',
  logoMediaId: null,
  coverMediaId: m.salon,
});

const OPENINGS = {
  houses: ['boutique'],
  shades: ['commercante'],
  features: ['bienetre'],
  workflows: ['allees', 'IMMERSIVE_HERO'],
  management: ['comptes'],
  roles: ['comptoir', 'IMMERSIVE_HERO'],
  applications: ['encaissement', 'IMMERSIVE_HERO'],
  intelligence: ['analyse'],
  'multi-site': ['equipe'],
  offers: ['vision'],
  'getting-started': ['groupe'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Gestion de boutique de cosmétiques | ${NAME} — Cosmetics store management | ${NAME} — Usimamizi wa duka la vipodozi`,
    'Nuances, parfums, soins, coffrets, lots, dates, fidélité et vente en gros pour les métiers de la beauté. | Shades, perfumes, skincare, gift sets, batches, dates, loyalty and wholesale for beauty businesses. | Rangi, manukato, huduma ya ngozi, seti, makundi, tarehe, uaminifu na jumla kwa biashara za urembo.', m.salon, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Cosmétiques, maquillage, parfums, soins, cheveux | Cosmetics, makeup, perfume, skincare, hair | Vipodozi, manukato, ngozi, nywele'),
        title: t('« Vous l’avez dans ma teinte ? » Oui. | “Do you have it in my shade?” Yes. | “Unayo kwa rangi yangu?” Ndiyo.'),
        lead: t('Dans la beauté, le bon produit dans la mauvaise nuance ne se vend pas. Okapi connaît chaque teinte, chaque format, chaque date, et la cliente qui les préfère. | In beauty, the right product in the wrong shade does not sell. Okapi knows every shade, size and date, and the customer who prefers them. | Katika urembo, bidhaa sahihi yenye rangi isiyo sahihi haiuziki. Okapi inajua kila rangi, ukubwa, tarehe na mteja anayeipenda.'),
        media: m.salon, primaryLink: DEMO,
        secondaryLink: go('page:shades', 'Voir le nuancier | See the shade chart | Ona chati ya rangi'),
      }, { spacing: 'SPACIOUS' }),
      showcase('gestes', 'Ce que ressent votre cliente | What your customer feels | Anachohisi mteja wako', [
        it('Un conseil sûr de lui | Confident advice | Ushauri wa uhakika', 'Votre conseillère voit la nuance, son stock et la routine qui l’accompagne. | Your adviser sees the shade, its stock and the routine that goes with it. | Mshauri huona rangi, hifadhi na ratiba inayoendana.', { media: m.commercante }),
        it('Une attente courte | A short wait | Kusubiri kidogo', 'La teinte est scannée, le cadeau ajouté, les points crédités. | The shade is scanned, the gift added, the points credited. | Rangi huskaniwa, zawadi huongezwa, pointi huwekwa.', { media: m.comptoir }),
        it('Le plaisir d’être reconnue | The pleasure of being recognised | Furaha ya kutambuliwa', 'La prochaine fois, vous saurez déjà ce qu’elle aime, si elle a accepté que vous le gardiez. | Next time you will already know what they like, if they agreed you could keep it. | Mara ijayo utajua anachopenda, akikubali uhifadhi.', { media: m.cliente }),
      ]),
      challenges('Les détails qui coûtent cher | The details that cost you | Mambo madogo yanayogharimu', [
        ['Quarante flacons en stock, aucun dans la teinte demandée | Forty bottles in stock, none in the shade requested | Chupa arobaini, hakuna rangi iliyoombwa', 'Chaque nuance a son stock, son seuil et ses ventes. | Every shade has its stock, threshold and sales. | Kila rangi ina hifadhi, kiwango na mauzo yake.'],
        ['Une crème oubliée au fond du tiroir | A cream forgotten at the back of the drawer | Krimu iliyosahaulika ndani ya droo', 'Les lots proches de leur date remontent à temps. | Batches nearing their date surface in time. | Makundi yanayokaribia tarehe huonekana mapema.'],
        ['Un coffret vendu, trois stocks faux | One set sold, three stocks wrong | Seti moja imeuzwa, hifadhi tatu si sahihi', 'Chaque composant est retiré automatiquement. | Every component is taken out automatically. | Kila bidhaa ya ndani huondolewa yenyewe.'],
        ['Des marges qui changent à chaque arrivage | Margins that change with every shipment | Faida inayobadilika kila mzigo', 'Le coût réel comprend l’achat et les frais. | The real cost includes purchase and charges. | Gharama halisi inajumuisha ununuzi na ada.'],
        ['Un produit ouvert qui revient au comptoir | An opened product back at the counter | Bidhaa iliyofunguliwa inarudi kaunta', 'Il ne retourne pas en vente sans décision. | It does not go back on sale without a decision. | Hairudi kuuzwa bila uamuzi.'],
        ['Des salons servis avec un prix de boutique | Salons served at shop prices | Saluni kuuziwa bei ya duka', 'Chaque client professionnel a sa grille. | Each business customer has a price list. | Kila mteja wa biashara ana orodha yake ya bei.'],
      ]),
      s('piliers', 'CAPABILITY_GRID', { title: t('Pensé pour la beauté, jusque dans la réserve | Designed for beauty, right down to the storeroom | Imeundwa kwa urembo, hadi stoo'), items: [
        it('Nuances et variantes | Shades and variants | Rangi na aina', 'Une référence, un stock et un prix par teinte. | One reference, stock and price per shade. | Bidhaa, hifadhi na bei kwa kila rangi.'),
        it('Parfums | Fragrance | Manukato', 'Concentrations, contenances et coffrets réunis. | Concentrations, sizes and sets together. | Viwango, ukubwa na seti pamoja.'),
        it('Soins et routines | Skincare and routines | Huduma na ratiba', 'Des ensembles qui respectent chaque produit. | Sets that respect each product. | Seti zinazoheshimu kila bidhaa.'),
        it('Lots et dates | Batches and dates | Makundi na tarehe', 'Date limite, durée après ouverture, rappel. | Expiry date, period after opening, recall. | Tarehe ya mwisho, muda baada ya kufungua, kurudishwa.'),
        it('Fidélité | Loyalty | Uaminifu', 'Préférences données, récompenses méritées. | Preferences given, rewards earned. | Mapendeleo yaliyotolewa, zawadi zinazostahili.'),
        it('Vente en gros | Wholesale | Jumla', 'Salons, instituts et revendeurs servis à leurs conditions. | Salons, institutes and resellers served on their terms. | Saluni na wauzaji kwa masharti yao.'),
        it('Marques | Brands | Chapa', 'La rentabilité de chacune, sans approximation. | The profitability of each, without guesswork. | Faida ya kila moja, bila kubahatisha.'),
        it('Intelligence | Intelligence | Intelligence', 'Les teintes à racheter, celles à écouler. | The shades to buy again, those to clear. | Rangi za kununua tena na za kumaliza.'),
      ] }, { layout: 'GRID', tone: 'SURFACE' }),
      cta('Montrez-nous votre gamme préférée | Show us your favourite range | Tuonyeshe mfululizo unaoupenda'),
    ]),
  ...sheetsOf(NAME, m, {
    houses: { title: 'Boutiques | Shops | Maduka', order: 10, seo: 'Boutiques de beauté et parfumeries | Beauty shops and perfumeries | Maduka ya urembo na manukato',
      description: 'Cosmétiques, maquillage, parfumerie, soins, capillaire, hygiène, grossistes, réseaux et franchises. | Cosmetics, makeup, perfumery, skincare, haircare, hygiene, wholesalers, networks and franchises. | Vipodozi, manukato, ngozi, nywele, usafi, jumla, mitandao na franchise.', media: 'boutique',
      hero: ['Huit métiers de la beauté | Eight beauty trades | Biashara nane za urembo', 'Une parfumerie ne vend pas comme un magasin de maquillage | A perfumery does not sell like a makeup store | Duka la manukato haliuzi kama la vipodozi', 'L’une raconte une odeur, l’autre montre une couleur. | One tells a scent, the other shows a colour. | Moja linaeleza harufu, lingine linaonyesha rangi.'],
      body: [lists('maisons', 'Les maisons que nous accompagnons | The houses we support | Biashara tunazohudumia', null, D.HOUSES), table('besoins', 'Votre premier besoin | Your first need | Hitaji lako la kwanza', null, ['Vous êtes | You are | Wewe ni', 'Vous voulez d’abord | You first want to | Unataka kwanza'], D.PROFILES, SURFACE)],
      cta: 'Présentez-nous votre maison | Introduce us to your business | Tutambulishe biashara yako' },
    shades: { title: 'Nuances | Shades | Rangi', order: 15, seo: 'Nuances, parfums, coffrets et dates | Shades, perfumes, sets and dates | Rangi, manukato, seti na tarehe',
      description: 'Nuancier, fragrances, routines, coffrets, lots, dates limites et durée après ouverture. | Shade chart, fragrances, routines, gift sets, batches, expiry dates and period after opening. | Chati ya rangi, harufu, ratiba, seti, makundi, tarehe za mwisho na muda baada ya kufungua.', media: 'commercante',
      hero: ['Nuances, parfums et dates | Shades, fragrance and dates | Rangi, manukato na tarehe', 'La couleur est une référence à part entière | Colour is a reference in its own right | Rangi ni bidhaa kamili', 'Le total d’une gamme ne dit rien à celle qui cherche le 240 Beige. | A range total says nothing to someone looking for 240 Beige. | Jumla ya mfululizo haimsaidii anayetafuta 240 Beige.'],
      body: [
        table('reconnaitre', 'Le détail qui change tout | The detail that changes everything | Undani unaobadilisha kila kitu', null, ['Produit | Product | Bidhaa', 'Ce qui le distingue | What sets it apart | Kinachoitofautisha', 'Ce que vous voyez | What you see | Unachoona'], D.SHADES),
        lists('univers', 'Six univers, une seule rigueur | Six worlds, one standard of care | Ulimwengu sita, umakini mmoja', null, D.SPECIALTIES, SURFACE),
        flow('conseil', 'Un conseil, de l’accueil au souvenir | Advice, from welcome to memory | Ushauri, kutoka mapokezi hadi kumbukumbu', 'Sept moments avec votre cliente. | Seven moments with your customer. | Nyakati saba na mteja wako.', D.ADVICE, { layout: 'TIMELINE' }),
      ],
      cta: 'Testez avec vos propres teintes | Test it with your own shades | Jaribu na rangi zako' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Référentiel beauté, marques, soins, achats, stock par nuance, retours, fidélité, promotions, gros et finance. | Beauty master data, brands, skincare, purchasing, stock by shade, returns, loyalty, promotions, wholesale and finance. | Rejista ya urembo, chapa, ngozi, ununuzi, hifadhi kwa rangi, marejesho, uaminifu, promosheni, jumla na fedha.', media: 'bienetre',
      hero: ['Tout le métier | The whole trade | Kazi yote', 'L’élégance devant, la rigueur derrière | Elegance in front, rigour behind | Umaridadi mbele, umakini nyuma', 'Le client voit la vitrine. Vous tenez les lots, les coûts et les commandes. | Customers see the window. You hold batches, costs and orders. | Mteja huona dirisha. Wewe unashika makundi, gharama na oda.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'COLUMNS' : 'CARDS' })),
      cta: 'Quelle famille vous donne le plus de mal ? | Which family gives you the most trouble? | Aina gani inakusumbua zaidi?' },
    workflows: { seo: 'Parcours métier | Workflows | Michakato', description: 'Création d’un produit, réassort, vente professionnelle, dates proches, transferts et exceptions. | Product creation, replenishment, business sales, near-expiry, transfers and exceptions. | Kuunda bidhaa, ujazaji, mauzo ya biashara, tarehe za karibu, uhamisho na mambo ya kipekee.', media: 'allees',
      hero: ['Du fournisseur à la vitrine | From supplier to window | Kutoka msambazaji hadi dirishani', 'Un flacon voyage beaucoup avant d’être offert | A bottle travels far before becoming a gift | Chupa husafiri sana kabla ya kuwa zawadi', 'À chaque étape, son lot, sa date et son prix le suivent. | At every step its batch, date and price follow it. | Kila hatua, kundi, tarehe na bei vinaifuata.', { secondaryLink: go('page:shades', 'Le conseil en boutique | Advice in the shop | Ushauri dukani') }],
      body: [
        flow('creation', 'Créer une référence | Creating a reference | Kuunda bidhaa', 'Bien créée une fois, bien vendue mille fois. | Created well once, sold well a thousand times. | Ikiundwa vizuri mara moja, huuzwa vizuri mara elfu.', D.CREATE),
        flow('reassort', 'Racheter une nuance | Buying a shade again | Kununua rangi tena', 'La commande part de la vente réelle. | The order starts from real sales. | Oda huanza na mauzo halisi.', D.SUPPLY, SURFACE),
        flow('professionnels', 'Servir un salon ou un revendeur | Serving a salon or reseller | Kuhudumia saluni au muuzaji', 'Du compte au règlement. | From account to payment. | Kutoka akaunti hadi malipo.', D.B2B),
        flow('dates', 'Agir avant la date | Acting before the date | Kuchukua hatua kabla ya tarehe', 'Cinq gestes pour éviter une perte. | Five actions to avoid a loss. | Hatua tano kuepuka hasara.', D.EXPIRY, SURFACE),
        flow('transfert', 'Faire voyager une teinte | Moving a shade | Kuhamisha rangi', 'De la boutique où elle dort à celle où on la demande. | From the shop where it sleeps to the one where it is wanted. | Kutoka duka inapolala hadi inapohitajika.', TRANSFER),
        table('exceptions', 'Les cas délicats | Delicate cases | Hali nyeti', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS, SURFACE),
      ],
      cta: 'Suivons un flacon ensemble | Let’s follow a bottle together | Tufuate chupa pamoja' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Neuf tableaux de bord et douze indicateurs : marques, maquillage, parfums, soins, stock, gros, clients et achats. | Nine dashboards and twelve indicators: brands, makeup, fragrance, skincare, stock, wholesale, customers and purchasing. | Dashibodi tisa na viashiria kumi na viwili: chapa, vipodozi, manukato, ngozi, hifadhi, jumla, wateja na ununuzi.', media: 'comptes',
      hero: ['Neuf regards | Nine views | Mitazamo tisa', 'Votre marque la plus belle est-elle la plus rentable ? | Is your most beautiful brand the most profitable? | Je, chapa yako nzuri zaidi ndiyo yenye faida zaidi?', 'Les chiffres séparent la vitrine du résultat. | The figures separate the window from the result. | Takwimu hutenganisha dirisha na matokeo.'],
      body: [lists('tableaux', 'Neuf tableaux de bord | Nine dashboards | Dashibodi tisa', null, D.DASHBOARDS), table('indicateurs', 'Douze indicateurs de beauté | Twelve beauty indicators | Viashiria kumi na viwili', null, ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Classons vos marques par rentabilité | Let’s rank your brands by profit | Tupange chapa zako kwa faida' },
    roles: { seo: 'Conseillers, caissiers et équipes | Advisers, cashiers and teams | Washauri, wahudumu na timu', description: 'Direction, conseiller beauté, caissier, responsable, acheteur, gestionnaire de stock et commercial. | Management, beauty adviser, cashier, manager, buyer, stock manager and sales rep. | Uongozi, mshauri, mhudumu, msimamizi, mnunuzi, msimamizi wa hifadhi na wakala.', media: 'comptoir',
      hero: ['Sept métiers | Seven roles | Kazi saba', 'La technologie s’efface devant le sourire | Technology steps back behind the smile | Teknolojia hujificha nyuma ya tabasamu', 'Un coup d’œil à l’écran, puis retour à la cliente. | One glance at the screen, then back to the customer. | Tazama skrini mara moja, kisha rudi kwa mteja.'],
      body: [lists('metiers', 'Sept espaces | Seven spaces | Maeneo saba', null, D.ROLES), benefits('valeur', 'Une équipe plus sereine | A calmer team | Timu tulivu zaidi', null, [
        it('Moins d’erreurs de teinte | Fewer shade errors | Makosa machache ya rangi', 'L’image et le code confirment le choix. | Picture and code confirm the choice. | Picha na msimbo huthibitisha chaguo.'),
        it('Des objectifs lisibles | Readable targets | Malengo yanayoeleweka', 'Par catégorie, dans le respect de vos règles internes. | By category, following your internal rules. | Kwa kundi, kwa kufuata kanuni zako.'),
        it('Une intégration rapide | Quick onboarding | Kujifunza haraka', 'Le nuancier enseigne la gamme aux nouveaux. | The shade chart teaches newcomers the range. | Chati ya rangi hufundisha wapya.'),
      ], SURFACE)],
      cta: 'Invitez vos conseillères à la démonstration | Invite your advisers to the demo | Waalike washauri wako kwenye onyesho' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Web, POS, Operations, Desktop, portail professionnel et neuf applications mobiles, dont celle du conseiller beauté. | Web, POS, Operations, Desktop, business portal and nine mobile apps, including the beauty adviser’s. | Web, POS, Operations, Desktop, lango la biashara na programu tisa za simu.', media: 'encaissement',
      hero: ['Web, caisse, mobile, portail | Web, till, mobile, portal | Web, kaunta, simu, lango', 'Belle à l’écran, rapide au comptoir | Beautiful on screen, quick at the counter | Nzuri kwenye skrini, haraka kaunta', 'Chaque application fait une chose, et la fait bien. | Each application does one thing, and does it well. | Kila programu hufanya jambo moja vizuri.'],
      body: [lists('mobile', 'Dans la main de vos équipes | In your teams’ hands | Mikononi mwa timu zako', null, D.MOBILE), lists('applications', 'Au bureau et au comptoir | At the desk and the counter | Ofisini na kaunta', null, D.APPLICATIONS, { ...SURFACE, layout: 'COLUMNS' })],
      cta: 'Essayez l’application du conseiller | Try the adviser app | Jaribu programu ya mshauri' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Prévision par nuance, réassort, dates et risques, marques, clientèle et distribution, avec règles automatiques. | Forecast by shade, replenishment, dates and risks, brands, customers and distribution, with automatic rules. | Utabiri kwa rangi, ujazaji, tarehe na hatari, chapa, wateja na usambazaji, na kanuni za otomatiki.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Sentir la tendance avant la rupture | Sense the trend before the shortage | Hisi mwelekeo kabla ya upungufu', 'La teinte qui s’accélère cette semaine manquera la semaine prochaine. | The shade picking up this week will be missing next week. | Rangi inayoongezeka wiki hii itakosekana wiki ijayo.'],
      body: [lists('copilote', 'Demandez, simplement | Just ask | Uliza tu', null, D.COPILOT, { layout: 'COLUMNS' }), lists('analyses', 'Six conseils pour vous aussi | Six pieces of advice for you too | Ushauri sita kwako pia', null, D.INTELLIGENCE, SURFACE), table('regles', 'Les règles qui veillent | The rules that keep watch | Kanuni zinazolinda', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Okapi ne donne aucun conseil médical ou dermatologique. Les indications d’usage, de composition et de type de peau ou de cheveux viennent du fabricant. Les préférences de vos clientes ne sont utilisées qu’avec leur accord. | Okapi gives no medical or dermatological advice. Information on use, composition and skin or hair type comes from the maker. Customer preferences are only used with their consent. | Okapi haitoi ushauri wa kitabibu au wa ngozi. Maelezo ya matumizi, viambato na aina ya ngozi au nywele hutoka kwa mtengenezaji. Mapendeleo ya wateja hutumika kwa ridhaa yao tu.')],
      cta: 'Quelles teintes allez-vous manquer ? | Which shades will you run out of? | Rangi zipi zitakuishia?' },
    'multi-site': { seo: 'Réseaux de beauté | Beauty networks | Mitandao ya urembo', description: 'De la boutique unique au réseau, à la distribution, à la franchise et au groupe de marques. | From the single shop to the network, distribution, franchise and brand group. | Kutoka duka moja hadi mtandao, usambazaji, franchise na kikundi cha chapa.', media: 'equipe',
      hero: ['Boutiques, dépôts, enseignes | Shops, depots, brands | Maduka, depo, chapa', 'La même attention, d’une ville à l’autre | The same care, from one city to the next | Uangalifu uleule, kutoka mji hadi mji', 'La fiche, la teinte et le geste restent les mêmes. | The sheet, the shade and the gesture stay the same. | Maelezo, rangi na huduma hubaki sawa.'],
      body: [lists('niveaux', 'Six manières de grandir | Six ways to grow | Njia sita za kukua', null, D.GROWTH)],
      cta: 'Dessinons votre réseau | Let’s draw your network | Tuchore mtandao wako' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise pour boutiques, parfumeries, grossistes et groupes. | Lite, Professional, Business / Advanced and Enterprise for shops, perfumeries, wholesalers and groups. | Lite, Professional, Business / Advanced na Enterprise kwa maduka, manukato, jumla na vikundi.', media: 'vision',
      hero: ['Quatre niveaux | Four levels | Viwango vinne', 'Une boutique ne paie pas pour un entrepôt | A shop does not pay for a warehouse | Duka halilipii ghala', 'Vous prenez ce qui sert à votre métier. La vente en gros s’ajoute si vous en faites. | You take what serves your trade. Wholesale is added if you do it. | Unachukua kinachohitajika. Jumla huongezwa ukiifanya.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, D.OFFERS), drivers([PRICE_DRIVERS[0], PRICE_DRIVERS[1], it('Vos gammes | Your ranges | Mifululizo yako', 'Le nombre de références et de nuances. | The number of references and shades. | Idadi ya bidhaa na rangi.'), it('Votre distribution | Your distribution | Usambazaji wako', 'Les revendeurs, les entrepôts, la mobilité et l’intelligence. | Resellers, warehouses, mobility and intelligence. | Wauzaji, maghala, simu na intelligence.')])],
      cta: 'Demandez votre proposition | Request your proposal | Omba pendekezo lako' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Découverte, catalogue et nuances, données, lieux, formation, essais et accompagnement. | Discovery, catalogue and shades, data, places, training, trials and support. | Ufahamu, orodha na rangi, data, maeneo, mafunzo, majaribio na msaada.', media: 'groupe',
      hero: ['Mise en place | Getting started | Kuanza', 'Vos teintes, vos marques, vos gestes | Your shades, your brands, your ways | Rangi, chapa na desturi zako', 'On installe la solution autour de votre maison, pas l’inverse. | We set the solution around your business, not the other way round. | Tunaweka suluhisho kulingana na biashara yako.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Sept étapes en douceur | Seven gentle steps | Hatua saba kwa upole', 'La boutique reste ouverte pendant ce temps. | The shop stays open meanwhile. | Duka linaendelea kufunguliwa.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Commençons par une gamme | Let’s start with one range | Tuanze na mfululizo mmoja' },
  }),
});
