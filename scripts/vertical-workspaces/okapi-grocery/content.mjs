/**
 * Okapi Grocery: every public page of the product, from « Dossier 09 — Okapi Grocery ».
 * No price, figure, customer, certification or food-safety claim is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, row, s, sheetsOf, showcase, SURFACE, t, table, TRANSFER } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'GROCERY';
export const SLUG = 'okapi-grocery';
export const MEDIA = photos('marche', 'vrac', 'entrepot', 'boutique', 'colis', 'comptes', 'magasinier', 'caisse', 'terrain', 'analyse', 'cliente', 'groupe', 'projet', 'solutions', 'accord');

const NAME = 'Okapi Grocery';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Au kilo, au pack ou au carton : le compte est bon. | By the kilo, pack or carton: the count is right. | Kwa kilo, pakiti au katoni: hesabu ni sahihi.'),
  summary: t('La gestion des épiceries, supérettes et grossistes alimentaires : vrac et conditionnements, lots et dates, frais, consignes, pertes, caisse, revendeurs et livraisons. | Management for groceries, mini-markets and food wholesalers: bulk and packaging, batches and dates, fresh goods, deposits, waste, till, resellers and deliveries. | Usimamizi wa maduka ya vyakula, superette na jumla: bidhaa za kupima na vifungashio, makundi na tarehe, bidhaa safi, amana, upotevu, kaunta, wauzaji na uwasilishaji.'),
  palette: { canvas: '#fffefa', surface: '#f1f5e6', ink: '#1c2a14', primary: '#3a6b1f', onPrimary: '#ffffff', accent: '#f4b63f' },
  typography: 'MODERN',
  corners: 'ROUND',
  pattern: 'DOTS',
  logoMediaId: null,
  coverMediaId: m.marche,
});

const OPENINGS = {
  shops: ['boutique', 'IMMERSIVE_HERO'],
  units: ['vrac', 'IMMERSIVE_HERO'],
  features: ['entrepot', 'IMMERSIVE_HERO'],
  workflows: ['magasinier'],
  management: ['comptes'],
  roles: ['terrain'],
  applications: ['caisse'],
  intelligence: ['analyse'],
  'multi-site': ['colis', 'IMMERSIVE_HERO'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Gestion d’épicerie et de gros alimentaire | ${NAME} — Grocery and food wholesale management | ${NAME} — Usimamizi wa duka la vyakula na jumla`,
    'Vrac, conditionnements, lots, dates, consignes, pertes, caisse et vente en gros pour épiceries, supérettes et distributeurs. | Bulk, packaging, batches, dates, deposits, waste, till and wholesale for groceries, mini-markets and distributors. | Za kupima, vifungashio, makundi, tarehe, amana, upotevu, kaunta na jumla kwa maduka, superette na wasambazaji.', m.marche, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Épiceries, supérettes, boissons, produits frais, grossistes | Groceries, mini-markets, drinks, fresh food, wholesalers | Maduka ya vyakula, superette, vinywaji, bidhaa safi, jumla'),
        title: t('Un sac de riz, cinquante clients | One bag of rice, fifty customers | Gunia moja la mchele, wateja hamsini'),
        lead: t('Acheté au sac, vendu au kilo, compté au gramme. Okapi Grocery fait le lien entre ce que vous achetez, ce que vous vendez et ce qui vous reste. | Bought by the bag, sold by the kilo, counted by the gram. Okapi Grocery links what you buy, what you sell and what you have left. | Hununuliwa kwa gunia, huuzwa kwa kilo, huhesabiwa kwa gramu. Okapi Grocery huunganisha unachonunua, unachouza na kinachobaki.'),
        media: m.marche, primaryLink: DEMO,
        secondaryLink: go('page:units', 'Voir comment on compte | See how we count | Ona tunavyohesabu'),
      }, { spacing: 'SPACIOUS' }),
      table('unites', 'Le même produit, plusieurs façons de le vendre | The same product, several ways to sell it | Bidhaa ileile, njia nyingi za kuiuza', null, ['Produit | Product | Bidhaa', 'Vous l’achetez | You buy it | Unanunua', 'Vous le vendez | You sell it | Unauza'], D.UNITS, SURFACE),
      showcase('chemin', 'De la récolte au panier | From harvest to basket | Kutoka mavuno hadi kikapu', [
        it('Ce qui arrive | What arrives | Kinachofika', 'Un lot, une date, un coût : trois informations prises à la porte. | A batch, a date, a cost: three facts taken at the door. | Kundi, tarehe, gharama: taarifa tatu mlangoni.', { media: m.entrepot }),
        it('Ce qui se vend | What sells | Kinachouzwa', 'Pesé, scanné ou pris au pack, sans ralentir la file. | Weighed, scanned or sold by the pack, without slowing the queue. | Hupimwa, huskaniwa au kwa pakiti, bila kuchelewesha foleni.', { media: m.caisse }),
        it('Ce qui se livre | What is delivered | Kinachowasilishwa', 'Le revendeur reçoit ses cartons et rend ses casiers vides. | The reseller receives cartons and returns empty crates. | Muuzaji hupokea katoni na kurudisha kreti tupu.', { media: m.colis }),
      ]),
      challenges('Là où part la marge | Where the margin goes | Faida inapokwenda', [
        ['Dans la poubelle | In the bin | Kwenye taka', 'Les dates proches sont signalées avant qu’il ne soit trop tard. | Near dates are flagged before it is too late. | Tarehe za karibu huonyeshwa mapema.'],
        ['Dans la balance | On the scale | Kwenye mizani', 'Chaque pesée est enregistrée, chaque écart se voit. | Every weighing is recorded, every difference shows. | Kila upimaji huandikwa, kila tofauti huonekana.'],
        ['Dans un prix d’achat qui grimpe | In a rising purchase price | Kwenye bei ya ununuzi inayopanda', 'Le nouveau coût alerte sur les prix à revoir. | The new cost flags the prices to review. | Gharama mpya huonyesha bei za kupitia.'],
        ['Dans les casiers jamais rendus | In crates never returned | Kwenye kreti zisizorudishwa', 'Les consignes ont leur propre compte. | Deposits have their own account. | Amana zina akaunti yake.'],
        ['Dans un carton compté deux fois | In a carton counted twice | Kwenye katoni iliyohesabiwa mara mbili', 'Unités, packs et cartons partagent un seul stock. | Units, packs and cartons share one stock. | Kimoja, pakiti na katoni hushiriki hifadhi moja.'],
        ['Dans un crédit oublié | In a forgotten credit | Kwenye deni lililosahaulika', 'Chaque client à crédit a son solde et sa limite. | Every credit customer has a balance and a limit. | Kila mteja wa mkopo ana salio na kikomo.'],
      ]),
      audiences('Trois commerces, une même exigence | Three businesses, one demand | Biashara tatu, hitaji moja', null, [
        it('Je tiens une épicerie | I run a grocery | Naendesha duka la vyakula', 'Vendre vite, racheter juste, connaître ma marge. | Sell fast, reorder right, know my margin. | Uza haraka, nunua sahihi, jua faida.', { link: go('page:shops', 'Voir les épiceries | See groceries | Ona maduka') }),
        it('Je gère une supérette | I manage a mini-market | Nasimamia superette', 'Des rayons, des caisses, du frais et une équipe. | Departments, tills, fresh goods and a team. | Rafu, kaunta, bidhaa safi na timu.', { link: go('page:units', 'Voir le frais et les dates | See fresh goods and dates | Ona bidhaa safi na tarehe') }),
        it('J’approvisionne les autres | I supply others | Nahudumia wengine', 'Des sacs, des tournées, des crédits à suivre. | Bags, rounds, credits to follow. | Magunia, safari, mikopo ya kufuatilia.', { link: go('page:workflows', 'Voir la vente en gros | See wholesale | Ona jumla') }),
      ], SURFACE),
      cta('Venez avec votre produit le plus compliqué | Bring your most complicated product | Njoo na bidhaa yako ngumu zaidi'),
    ]),
  ...sheetsOf(NAME, m, {
    shops: { title: 'Commerces | Businesses | Biashara', order: 10, seo: 'Épiceries, supérettes et grossistes | Groceries, mini-markets and wholesalers | Maduka, superette na jumla',
      description: 'Épiceries de quartier, alimentation générale, supérettes, spécialités, frais, boissons, grossistes et distributeurs. | Neighbourhood groceries, food stores, mini-markets, specialities, fresh, drinks, wholesalers and distributors. | Maduka ya mtaani, vyakula, superette, maalumu, safi, vinywaji, jumla na wasambazaji.', media: 'boutique',
      hero: ['Huit commerces alimentaires | Eight food businesses | Biashara nane za chakula', 'Du coin de la rue au dépôt régional | From the street corner to the regional depot | Kutoka kona ya mtaa hadi depo ya kanda', 'On y vend la même huile, jamais de la même façon. | They sell the same oil, never in the same way. | Huuza mafuta yaleyale, si kwa njia ileile.'],
      body: [lists('commerces', 'Votre commerce | Your business | Biashara yako', null, D.SHOPS), table('besoins', 'Par où commencer | Where to start | Pa kuanzia', null, ['Vous êtes | You are | Wewe ni', 'Votre priorité | Your priority | Kipaumbele chako'], D.PROFILES, SURFACE), table('choisir', 'Grocery, ou un autre produit Okapi ? | Grocery, or another Okapi product? | Grocery, au bidhaa nyingine ya Okapi?', null, ['Produit | Product | Bidhaa', 'Fait pour | Made for | Kwa ajili ya'], D.COMPARE)],
      cta: 'Parlez-nous de votre rue | Tell us about your street | Tuambie kuhusu mtaa wako' },
    units: { title: 'Mesures | Units | Vipimo', order: 15, seo: 'Vrac, conditionnements, dates et consignes | Bulk, packaging, dates and deposits | Za kupima, vifungashio, tarehe na amana',
      description: 'Vente au poids, conversions, lots et dates, froid, emballages consignés et suivi des pertes. | Sale by weight, conversions, batches and dates, cold storage, returnable packaging and waste. | Uuzaji kwa uzito, ubadilishaji, makundi na tarehe, baridi, vifungashio vya amana na upotevu.', media: 'vrac',
      hero: ['Poids, unités, dates | Weight, units, dates | Uzito, vipimo, tarehe', 'Six choses qu’un logiciel ordinaire ne sait pas compter | Six things ordinary software cannot count | Mambo sita ambayo programu ya kawaida haiwezi kuhesabu', 'Et qui décident pourtant de vos gains. | And yet they decide what you earn. | Na bado huamua faida yako.'],
      body: [lists('soins', 'Le métier, dans le détail | The trade, in detail | Kazi, kwa undani', null, D.CARE), flow('vrac', 'Vendre au poids | Selling by weight | Kuuza kwa uzito', 'Huit gestes, sans complication. | Eight actions, no fuss. | Hatua nane, bila usumbufu.', D.BULK, SURFACE), flow('consigne', 'Une bouteille consignée, aller et retour | A returnable bottle, there and back | Chupa ya amana, kwenda na kurudi', 'Elle part pleine, revient vide, et reste comptée. | It leaves full, returns empty, and stays counted. | Hutoka imejaa, hurudi tupu, na hubaki imehesabiwa.', D.DEPOSIT, { layout: 'TIMELINE' })],
      cta: 'Pesons le pour ensemble | Let’s weigh it up together | Tupime pamoja' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Référentiel alimentaire, prix, achats, stock, inventaires, qualité, caisse, fidélité, gros, finance et équipes. | Food master, prices, purchasing, stock, counts, quality, till, loyalty, wholesale, finance and teams. | Rejista ya vyakula, bei, ununuzi, hifadhi, hesabu, ubora, kaunta, uaminifu, jumla, fedha na timu.', media: 'entrepot',
      hero: ['Tout le commerce | The whole business | Biashara yote', 'Simple au comptoir, complet derrière | Simple at the counter, complete behind it | Rahisi kaunta, kamili nyuma yake', 'Le caissier voit trois boutons. Vous voyez toute l’épicerie. | The cashier sees three buttons. You see the whole grocery. | Mhudumu huona vitufe vitatu. Wewe unaona duka zima.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'CARDS' : 'ACCORDION' })),
      cta: 'Commençons par vos dix produits phares | Let’s start with your ten key products | Tuanze na bidhaa zako kumi kuu' },
    workflows: { seo: 'Parcours métier | Workflows | Michakato', description: 'Référencer, s’approvisionner, gérer les dates, vendre en gros, compter, transférer et traiter les imprévus. | List, supply, manage dates, sell wholesale, count, transfer and handle the unexpected. | Kuorodhesha, kununua, kusimamia tarehe, kuuza jumla, kuhesabu, kuhamisha na yasiyotarajiwa.', media: 'magasinier',
      hero: ['Du camion au panier | From truck to basket | Kutoka lori hadi kikapu', 'Six parcours qui se répètent toute l’année | Six journeys repeated all year long | Safari sita zinazojirudia mwaka mzima', 'Autant bien les faire, une fois pour toutes. | You may as well do them right, once and for all. | Bora kuzifanya vizuri, mara moja.', { secondaryLink: go('page:units', 'La vente au poids | Sale by weight | Uuzaji kwa uzito') }],
      body: [
        flow('referencer', 'Référencer un produit | Listing a product | Kuorodhesha bidhaa', 'Bien réglé au départ, juste à chaque vente. | Set right at the start, right at every sale. | Ikiwekwa vizuri mwanzoni, sahihi kila uuzaji.', D.LISTING),
        flow('approvisionner', 'Commander et recevoir | Ordering and receiving | Kuagiza na kupokea', 'Tout se joue sur le pas de la porte. | It all happens at the door. | Yote hufanyika mlangoni.', D.SUPPLY, SURFACE),
        flow('dates', 'Suivre une date courte | Following a short date | Kufuatilia tarehe fupi', 'Vendre tôt, retirer à temps. | Sell early, withdraw in time. | Uza mapema, ondoa kwa wakati.', D.EXPIRY),
        flow('gros', 'Vendre en gros | Selling wholesale | Kuuza jumla', 'De la commande au paiement. | From order to payment. | Kutoka oda hadi malipo.', D.WHOLESALE, SURFACE),
        flow('inventaire', 'Compter | Counting | Kuhesabu', 'Un peu chaque jour. | A little every day. | Kidogo kila siku.', D.COUNT),
        flow('transfert', 'Dépanner un autre magasin | Helping another store | Kusaidia duka lingine', 'Avant que la date ne décide. | Before the date decides. | Kabla tarehe haijaamua.', TRANSFER, SURFACE),
        table('exceptions', 'Les jours sans | The bad days | Siku mbaya', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS),
      ],
      cta: 'Suivons un carton pas à pas | Let’s follow a carton step by step | Tufuate katoni hatua kwa hatua' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Neuf tableaux de bord et seize indicateurs : marge, dates, pertes, fournisseurs, caisse, gros et clients. | Nine dashboards and sixteen indicators: margin, dates, waste, suppliers, till, wholesale and customers. | Dashibodi tisa na viashiria kumi na sita: faida, tarehe, upotevu, wasambazaji, kaunta, jumla na wateja.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Vendre beaucoup ne suffit pas | Selling a lot is not enough | Kuuza sana hakutoshi', 'Ce qui se vend, ce qui rapporte, ce qui dort, ce qui se perd. | What sells, what earns, what sleeps, what is lost. | Kinachouzwa, kinacholeta faida, kinacholala, kinachopotea.'],
      body: [lists('tableaux', 'Neuf tableaux de bord | Nine dashboards | Dashibodi tisa', null, D.DASHBOARDS), table('indicateurs', 'Seize indicateurs, sans jargon | Sixteen indicators, no jargon | Viashiria kumi na sita, kwa lugha rahisi', null, ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Trouvons où part votre marge | Let’s find where your margin goes | Tutafute faida yako inakwenda wapi' },
    roles: { seo: 'Gérants, caissiers et équipes | Owners, cashiers and teams | Wamiliki, wahudumu na timu', description: 'Gérant, caissier, vendeur, réceptionnaire, gestionnaire de stock, commercial, préparateur et livreur. | Owner, cashier, sales staff, receiving, stock manager, sales rep, picker and driver. | Mmiliki, mhudumu, muuzaji, mpokeaji, msimamizi wa hifadhi, wakala, mwandaaji na msafirishaji.', media: 'terrain',
      hero: ['Sept métiers | Seven roles | Kazi saba', 'Appris le matin, utilisé le soir | Learned in the morning, used by evening | Hujifunzwa asubuhi, hutumika jioni', 'De grands boutons, peu de mots, aucune manipulation inutile. | Large buttons, few words, no wasted steps. | Vitufe vikubwa, maneno machache, hakuna hatua za bure.'],
      body: [lists('metiers', 'À chacun sa part | A share for each | Kila mmoja na sehemu yake', null, D.ROLES), benefits('valeur', 'Ce qui change chaque jour | What changes every day | Kinachobadilika kila siku', null, [
        it('Une file qui avance | A queue that moves | Foleni inayosonga', 'Le poids et le prix tombent ensemble. | Weight and price land together. | Uzito na bei hutokea pamoja.'),
        it('Des commandes au bon moment | Orders at the right time | Oda kwa wakati', 'La liste se prépare avec les ventes. | The list builds with sales. | Orodha hujengwa na mauzo.'),
        it('Moins de produits jetés | Less thrown away | Taka kidogo', 'Les dates courtes passent devant. | Short dates move to the front. | Tarehe fupi huja mbele.'),
      ], SURFACE)],
      cta: 'Laissez votre caissier essayer | Let your cashier try it | Mwache mhudumu wako ajaribu' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Web, POS avec vente au poids, Operations, Desktop, portail grossiste et neuf applications mobiles. | Web, POS with sale by weight, Operations, Desktop, wholesale portal and nine mobile apps. | Web, POS yenye uuzaji kwa uzito, Operations, Desktop, lango la jumla na programu tisa za simu.', media: 'caisse',
      hero: ['Caisse, réserve, camion | Till, storeroom, truck | Kaunta, stoo, lori', 'Un téléphone suffit pour commencer | A phone is enough to start | Simu inatosha kuanza', 'Puis une caisse, une balance, un entrepôt : chaque application prend sa place. | Then a till, a scale, a warehouse: each application takes its place. | Kisha kaunta, mizani, ghala: kila programu huchukua nafasi yake.'],
      body: [lists('mobile', 'Dans la main | In hand | Mkononi', null, D.MOBILE, { layout: 'COLUMNS' }), lists('applications', 'Au magasin et au bureau | In store and at the desk | Dukani na ofisini', null, D.APPLICATIONS, SURFACE)],
      cta: 'Essayez la vente au poids | Try selling by weight | Jaribu kuuza kwa uzito' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Demande, réassort, gaspillage, prix, fournisseurs, distribution et anomalies, avec dix règles automatiques. | Demand, replenishment, waste, prices, suppliers, distribution and anomalies, with ten automatic rules. | Mahitaji, ujazaji, upotevu, bei, wasambazaji, usambazaji na kasoro, na kanuni kumi za otomatiki.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'La liste de courses de votre épicerie | Your grocery’s own shopping list | Orodha ya ununuzi ya duka lako', 'Écrite avec vos ventes, vos délais et la place qu’il vous reste. | Written from your sales, lead times and the space you have left. | Huandikwa kwa mauzo, muda na nafasi iliyobaki.'],
      body: [lists('copilote', 'Demandez comme à un associé | Ask as you would a partner | Uliza kama mshirika', null, D.COPILOT, { layout: 'COLUMNS' }), lists('analyses', 'Sept alliés discrets | Seven quiet allies | Washirika saba wa kimya', null, D.INTELLIGENCE, SURFACE), table('regles', 'Dix règles qui travaillent pour vous | Ten rules working for you | Kanuni kumi zinazokufanyia kazi', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Okapi aide à suivre les dates, les lots et les conditions indiquées par les fabricants. Il ne remplace ni vos procédures d’hygiène, ni les contrôles exigés dans votre pays. Un produit à la date dépassée ne doit pas être vendu. | Okapi helps follow the dates, batches and conditions stated by makers. It replaces neither your hygiene procedures nor the checks required in your country. A product past its use-by date must not be sold. | Okapi husaidia kufuatilia tarehe, makundi na masharti ya watengenezaji. Haichukui nafasi ya taratibu za usafi wala ukaguzi unaotakiwa nchini kwako. Bidhaa iliyopita tarehe ya mwisho haipaswi kuuzwa.')],
      cta: 'Que faut-il commander demain ? | What should you order tomorrow? | Uagize nini kesho?' },
    'multi-site': { seo: 'Réseaux et distribution | Networks and distribution | Mitandao na usambazaji', description: 'De l’épicerie de quartier au réseau de supérettes, au grossiste avec dépôts et au groupe alimentaire. | From the neighbourhood grocery to the mini-market network, wholesaler with depots and food group. | Kutoka duka la mtaani hadi mtandao wa superette, jumla yenye depo na kikundi cha chakula.', media: 'colis',
      hero: ['Magasins, dépôts, tournées | Stores, depots, rounds | Maduka, depo, safari', 'Beaucoup de grands ont commencé par un comptoir | Many big names began with a counter | Wakubwa wengi walianza na kaunta moja', 'Vos données grandissent avec vous, sans repartir de zéro. | Your data grows with you, without starting over. | Data yako hukua nawe, bila kuanza upya.'],
      body: [lists('niveaux', 'Sept tailles, un même fil | Seven sizes, one thread | Ukubwa saba, uzi mmoja', null, D.GROWTH)],
      cta: 'Jusqu’où voulez-vous aller ? | How far do you want to go? | Unataka kufika wapi?' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, de l’épicerie au groupe alimentaire. | Lite, Professional, Business / Advanced and Enterprise, from the grocery to the food group. | Lite, Professional, Business / Advanced na Enterprise, kutoka duka hadi kikundi cha chakula.', media: 'projet',
      hero: ['Quatre niveaux | Four levels | Viwango vinne', 'Le juste poids | The right weight | Uzito sahihi', 'Une petite épicerie n’a pas besoin d’un outil de grossiste. Pas encore. | A small grocery does not need a wholesaler’s tool. Not yet. | Duka dogo halihitaji zana ya jumla. Bado.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, D.OFFERS), drivers([it('Vos lieux | Your places | Maeneo yako', 'Magasins, caisses, entrepôts et dépôts. | Stores, tills, warehouses and depots. | Maduka, kaunta, maghala na depo.'), PRICE_DRIVERS[1], PRICE_DRIVERS[2], it('Votre activité de gros | Your wholesale activity | Shughuli ya jumla', 'Revendeurs, livraisons, intelligence et automatisations. | Resellers, deliveries, intelligence and automations. | Wauzaji, uwasilishaji, intelligence na otomatiki.')])],
      cta: 'Choisissez l’offre de votre épicerie | Choose the plan for your grocery | Chagua mpango wa duka lako' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Visite, unités, données, comptage avec dates, organisation, formation, essais et ouverture. | Visit, units, data, count with dates, organisation, training, trials and opening. | Ziara, vipimo, data, hesabu na tarehe, mpangilio, mafunzo, majaribio na ufunguzi.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'On règle les unités, le reste suit | We set the units, the rest follows | Tunaweka vipimo, mengine hufuata', 'Votre commerce continue de servir pendant l’installation. | Your business keeps serving during set-up. | Biashara yako inaendelea kuhudumia wakati wa usanidi.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes à votre rythme | Eight steps at your pace | Hatua nane kwa kasi yako', 'Du premier café à la première clôture. | From first coffee to first closing. | Kutoka kahawa ya kwanza hadi ufungaji wa kwanza.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Passons vous voir | Let us come and see you | Tuje kukuona' },
  }),
});
