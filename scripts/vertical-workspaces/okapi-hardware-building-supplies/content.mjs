/**
 * Okapi Hardware & Building Supplies: every public page of the product, from « Dossier 11 ».
 * No price, figure, customer or certification is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, s, sheetsOf, showcase, SURFACE, t, table, TRANSFER } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'HARDWARE_BUILDING_SUPPLIES';
export const SLUG = 'okapi-hardware-building-supplies';
export const MEDIA = photos('controle', 'cheffe', 'technicien', 'magasinier', 'allees', 'entrepot', 'comptes', 'atelier', 'comptoir', 'bureau', 'analyse', 'groupe', 'projet', 'solutions', 'accord');

const NAME = 'Okapi Hardware & Building Supplies';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('De la vis au chantier, rien ne se perd. | From the screw to the building site, nothing gets lost. | Kutoka skrubu hadi mradi, hakuna kinachopotea.'),
  summary: t('La gestion des quincailleries, négoces de matériaux et importateurs : références techniques, unités et conversions, devis de chantier, dépôts, livraisons, comptes professionnels et garanties. | Management for hardware stores, building merchants and importers: technical references, units and conversions, project quotes, depots, deliveries, trade accounts and warranties. | Usimamizi wa maduka ya vifaa vya ujenzi, wauzaji na waagizaji: bidhaa za kiufundi, vipimo, makadirio ya miradi, depo, mizigo, akaunti na dhamana.'),
  palette: { canvas: '#ffffff', surface: '#f5f1ea', ink: '#211a14', primary: '#a8480c', onPrimary: '#ffffff', accent: '#ffc53d' },
  typography: 'TECHNICAL',
  corners: 'SHARP',
  pattern: 'GRID',
  logoMediaId: null,
  coverMediaId: m.controle,
});

const OPENINGS = {
  trades: ['cheffe'],
  units: ['allees', 'IMMERSIVE_HERO'],
  projects: ['atelier', 'IMMERSIVE_HERO'],
  features: ['entrepot', 'IMMERSIVE_HERO'],
  workflows: ['magasinier'],
  management: ['comptes'],
  roles: ['technicien'],
  applications: ['bureau'],
  intelligence: ['analyse'],
  'multi-site': ['groupe', 'IMMERSIVE_HERO'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    'Okapi Hardware — Quincaillerie et négoce de matériaux | Okapi Hardware — Hardware stores and building merchants | Okapi Hardware — Vifaa vya ujenzi',
    'Références techniques, unités, devis de chantier, dépôts, livraisons et comptes professionnels pour la quincaillerie et les matériaux. | Technical references, units, project quotes, depots, deliveries and trade accounts for hardware and building materials. | Bidhaa za kiufundi, vipimo, makadirio, depo, mizigo na akaunti kwa vifaa vya ujenzi.', m.controle, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Quincaillerie, matériaux et négoce | Hardware, materials and trade | Vifaa, malighafi na biashara'),
        title: t('Le chantier de votre client commence chez vous | Your customer’s building site starts with you | Mradi wa mteja wako huanzia kwako'),
        lead: t('Une vis au détail, un câble au mètre, trente tonnes de ciment à livrer jeudi. Okapi tient les trois sans se tromper d’unité. | One screw, a cable by the metre, thirty tonnes of cement due Thursday. Okapi handles all three without getting a unit wrong. | Skrubu moja, waya kwa mita, tani thelathini za saruji Alhamisi. Okapi husimamia yote matatu bila kukosea kipimo.'),
        media: m.controle, primaryLink: DEMO,
        secondaryLink: go('page:projects', 'Suivre un chantier | Follow a project | Fuatilia mradi'),
      }, { spacing: 'SPACIOUS' }),
      showcase('trajet', 'Une commande, trois endroits | One order, three places | Oda moja, sehemu tatu', [
        it('Au comptoir | At the counter | Kaunta', 'Le client montre une pièce usée. Le vendeur trouve la référence par sa mesure. | The customer shows a worn part. The salesperson finds the reference by its size. | Mteja huonyesha kipuri kilichochakaa. Muuzaji hupata bidhaa kwa kipimo chake.', { media: m.comptoir }),
        it('Au dépôt | At the depot | Depo', 'La liste est claire, le poids connu, le camion choisi. | The list is clear, the weight known, the truck chosen. | Orodha ni wazi, uzito unajulikana, lori limechaguliwa.', { media: m.magasinier }),
        it('Sur le chantier | On site | Mradini', 'Une photo, une signature : la livraison ne se discute plus. | A photo, a signature: the delivery is no longer in dispute. | Picha, saini: hakuna tena ubishi wa mzigo.', { media: m.technicien }),
      ]),
      challenges('Entendu derrière le comptoir | Heard behind the counter | Yanayosikika kaunta', [
        ['« Je l’achète au rouleau, je le vends au mètre, et le stock est toujours faux. » | “I buy it by the roll, sell by the metre, and stock is always wrong.” | “Nanunua kwa roli, nauza kwa mita, hifadhi si sahihi kamwe.”', 'La conversion est fixée une fois. Achat, stock et vente la partagent. | The conversion is set once. Purchase, stock and sale share it. | Ubadilishaji huwekwa mara moja na hutumika kila mahali.'],
        ['« Ce n’était pas la bonne section. » | “It wasn’t the right cross-section.” | “Haikuwa unene sahihi.”', 'Les caractéristiques s’affichent avant l’encaissement, avec les équivalents. | Specifications show before payment, with equivalents. | Sifa huonekana kabla ya malipo, pamoja na mbadala.'],
        ['« Quel devis a-t-il accepté, le deux ou le trois ? » | “Which quote did they accept, two or three?” | “Alikubali kadirio gani, la pili au la tatu?”', 'Chaque version est datée. Celle qui est acceptée devient la commande. | Every version is dated. The accepted one becomes the order. | Kila toleo lina tarehe. Lililokubaliwa huwa oda.'],
        ['« Le conteneur est arrivé, je ne sais pas ce qu’il m’a coûté. » | “The container arrived, I don’t know what it cost me.” | “Kontena limefika, sijui limenigharimu kiasi gani.”', 'Fret, droits et transport rejoignent le coût de chaque article. | Freight, duties and transport join each item’s cost. | Usafirishaji, ushuru na usafiri huongezwa kwenye gharama ya kila bidhaa.'],
        ['« Le chantier dit qu’il manque deux palettes. » | “The site says two pallets are missing.” | “Mradi unasema godoro mbili hazipo.”', 'Préparé, chargé, livré : trois quantités, trois preuves. | Prepared, loaded, delivered: three quantities, three proofs. | Imeandaliwa, imepakiwa, imefika: idadi tatu, ushahidi tatu.'],
        ['« Mon meilleur client me doit trois mois. » | “My best customer owes me three months.” | “Mteja wangu bora ananidai miezi mitatu.”', 'L’encours et la limite se voient avant d’accepter la commande suivante. | Balance and limit show before accepting the next order. | Deni na kikomo huonekana kabla ya kukubali oda inayofuata.'],
      ]),
      audiences('Votre maison | Your business | Biashara yako', null, [
        it('Une quincaillerie | A hardware store | Duka la vifaa', 'Du comptoir au dépôt. | From counter to depot. | Kutoka kaunta hadi depo.', { link: go('page:trades', 'Voir les douze métiers | See the twelve trades | Ona biashara kumi na mbili') }),
        it('Un négoce de matériaux | A building merchant | Muuzaji wa vifaa vya ujenzi', 'Des devis, des camions, des comptes. | Quotes, trucks, accounts. | Makadirio, malori, akaunti.', { link: go('page:projects', 'Voir les chantiers | See projects | Ona miradi') }),
        it('Un importateur | An importer | Mwagizaji', 'Des conteneurs, des dépôts, un réseau. | Containers, depots, a network. | Makontena, depo, mtandao.', { link: go('page:multi-site', 'Voir le réseau | See the network | Ona mtandao') }),
      ], SURFACE),
      benefits('valeur', 'Ce qui devient solide | What becomes solid | Kinachokuwa imara', null, [
        it('La référence | The reference | Bidhaa', 'La bonne pièce, du premier coup. | The right part, first time. | Kipuri sahihi, mara ya kwanza.'),
        it('L’unité | The unit | Kipimo', 'Un mètre reste un mètre jusqu’à la facture. | A metre stays a metre up to the invoice. | Mita hubaki mita hadi ankara.'),
        it('Le devis | The quote | Kadirio', 'Sa marge est connue avant l’envoi. | Its margin is known before sending. | Faida yake hujulikana kabla ya kutuma.'),
        it('La livraison | The delivery | Uwasilishaji', 'Pesée, chargée, prouvée. | Weighed, loaded, proven. | Hupimwa, hupakiwa, huthibitishwa.'),
      ]),
      cta('Apportez-nous votre référence la plus compliquée | Bring us your trickiest reference | Tuletee bidhaa yako ngumu zaidi'),
    ]),
  ...sheetsOf('Okapi Hardware', m, {
    trades: { title: 'Métiers | Trades | Biashara', order: 10, seo: 'Quincaillerie, matériaux, outillage, plomberie | Hardware, materials, tools, electrical, plumbing | Vifaa, malighafi, zana, umeme, mabomba',
      description: 'Douze métiers : quincaillerie, négoce, outillage, électricité, plomberie, peinture, bois, toiture, carrelage, protection, importation et chantiers. | Twelve trades: hardware, merchants, tools, electrical, plumbing, paint, timber, roofing, tiling, safety, importing and projects. | Biashara kumi na mbili za vifaa vya ujenzi.', media: 'cheffe',
      hero: ['Douze métiers | Twelve trades | Biashara kumi na mbili', 'Personne ne vend une tôle comme un boulon | Nobody sells a roofing sheet like a bolt | Hakuna anayeuza bati kama boliti', 'Le produit s’adapte à ce que vous vendez, jusque dans la manière de le mesurer. | The product adapts to what you sell, right down to how you measure it. | Bidhaa hii hulingana na unachouza, hadi namna ya kukipima.'],
      body: [lists('metiers', 'Trouvez votre rayon | Find your aisle | Tafuta eneo lako', null, D.TRADES), notice('Vous vendez surtout en volume à des revendeurs ? Okapi Wholesale sera votre point de départ. | Do you mostly sell in volume to resellers? Okapi Wholesale is your starting point. | Unauza hasa kwa wingi kwa wauzaji? Anza na Okapi Wholesale.', 'Un autre modèle ? | Another model? | Aina nyingine?')],
      cta: 'Que vendez-vous le plus ? | What do you sell most? | Unauza nini zaidi?' },
    units: { title: 'Unités et références | Units and references | Vipimo na bidhaa', order: 12, seo: 'Références techniques, unités et conversions | Technical references, units and conversions | Bidhaa za kiufundi, vipimo na ubadilishaji',
      description: 'Section, diamètre, classe, rendement : les caractéristiques de dix familles et leurs conversions, de la palette à la pièce. | Section, diameter, class, coverage: the specifications of ten families and their conversions, from pallet to piece. | Unene, kipenyo, daraja, eneo: sifa za familia kumi na ubadilishaji wake.', media: 'allees',
      hero: ['Le cœur du métier | The heart of the trade | Kiini cha biashara', 'Acheté au rouleau, vendu au mètre, juste au centimètre | Bought by the roll, sold by the metre, right to the centimetre | Hununuliwa kwa roli, huuzwa kwa mita, sahihi hadi sentimita', 'Ici, une erreur d’unité coûte plus cher qu’une erreur de prix. | Here, a unit mistake costs more than a price mistake. | Hapa, kosa la kipimo hugharimu zaidi ya kosa la bei.'],
      body: [table('familles', 'Dix familles, leurs vraies mesures | Ten families, their real measurements | Familia kumi, vipimo vyake halisi', null, ['Famille | Family | Familia', 'Ce qui la définit | What defines it | Kinachoitambulisha', 'Comment elle se convertit | How it converts | Inavyobadilishwa'], D.TECHNICAL), lists('regles', 'Trois garde-fous | Three safeguards | Kinga tatu', null, D.UNITS, { ...SURFACE, layout: 'COLUMNS' }), flow('referencer', 'Créer une bonne fiche | Creating a good record | Kuunda rekodi nzuri', 'Dix minutes bien employées, des années sans erreur. | Ten minutes well spent, years without mistakes. | Dakika kumi zenye faida, miaka bila makosa.', D.LISTING)],
      cta: 'Testons vos conversions | Let’s test your conversions | Tujaribu ubadilishaji wako' },
    projects: { title: 'Devis et chantiers | Quotes and projects | Makadirio na miradi', order: 15, seo: 'Devis, chantiers et comptes professionnels | Quotes, projects and trade accounts | Makadirio, miradi na akaunti',
      description: 'Des devis à plusieurs versions, avec alternatives et marge, convertis en commandes, réservés, livrés et facturés par chantier. | Multi-version quotes, with alternatives and margin, converted to orders, reserved, delivered and invoiced by project. | Makadirio yenye matoleo, mbadala na faida, hadi oda, uwasilishaji na ankara kwa mradi.', media: 'atelier',
      hero: ['Devis et chantiers | Quotes and projects | Makadirio na miradi', 'Un chantier, un dossier, du premier appel au solde | One project, one file, from first call to final payment | Mradi mmoja, faili moja, kutoka simu ya kwanza hadi malipo', 'Votre client pense en maison, en étage, en dalle. Votre devis aussi. | Your customer thinks in houses, floors and slabs. So does your quote. | Mteja wako hufikiria nyumba, ghorofa, sakafu. Kadirio lako pia.'],
      body: [lists('devis', 'Un devis qui travaille | A quote that works | Kadirio linalofanya kazi', null, D.QUOTE, { layout: 'COLUMNS' }), flow('chantier', 'Le parcours d’un chantier | The journey of a project | Safari ya mradi', 'Qui fait quoi, de la demande au règlement. | Who does what, from request to payment. | Nani anafanya nini, kutoka ombi hadi malipo.', D.PROJECT, { ...SURFACE, layout: 'TIMELINE' })],
      cta: 'Refaisons ensemble votre dernier devis | Let’s redo your last quote together | Turudie pamoja kadirio lako la mwisho' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Achats, importation, réceptions, dépôts, unités, comptoir, prix, comptes, commandes, services, garanties et finance. | Purchasing, importing, receiving, depots, units, counter, prices, accounts, orders, services, warranties and finance. | Ununuzi, uagizaji, mapokezi, depo, vipimo, kaunta, bei, akaunti, oda, huduma, dhamana na fedha.', media: 'entrepot',
      hero: ['Tout le métier | The whole trade | Biashara nzima', 'Du port d’arrivée à la brouette | From the arrival port to the wheelbarrow | Kutoka bandarini hadi toroli', 'Chaque marchandise a un coût, une place et une destination. | Every item has a cost, a place and a destination. | Kila bidhaa ina gharama, mahali na mwisho wa safari.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'ACCORDION' : 'CARDS' })),
      cta: 'Montrez-nous votre parc | Show us your yard | Tuonyeshe yadi yako' },
    workflows: { seo: 'Parcours métier | Workflows | Michakato', description: 'Acheter, vendre au comptoir, livrer un chantier, reprendre un produit, transférer et traiter onze exceptions. | Buy, sell at the counter, deliver a site, take back a product, transfer and handle eleven exceptions. | Kununua, kuuza, kuwasilisha, kupokea marejesho, kuhamisha na kushughulikia hali maalumu.', media: 'magasinier',
      hero: ['Au quotidien | Day to day | Kila siku', 'Bien chargé le matin, bien livré le midi | Well loaded in the morning, well delivered by noon | Kupakiwa vizuri asubuhi, kufika vizuri mchana', 'Cinq parcours, et ce que l’on fait quand le terrain décide autrement. | Five journeys, and what to do when the field decides otherwise. | Safari tano, na cha kufanya hali ikibadilika.', { secondaryLink: go('page:projects', 'Le parcours d’un chantier | A project’s journey | Safari ya mradi') }],
      body: [
        flow('acheter', 'Acheter au juste coût | Buying at the right cost | Kununua kwa gharama sahihi', 'Du besoin à la facture vérifiée. | From need to checked invoice. | Kutoka hitaji hadi ankara iliyokaguliwa.', D.PURCHASE),
        flow('comptoir', 'Vendre au comptoir | Selling at the counter | Kuuza kaunta', 'La technique d’abord, la caisse ensuite. | Technique first, till second. | Ufundi kwanza, kaunta baadaye.', D.COUNTER, SURFACE),
        flow('livrer', 'Livrer un chantier | Delivering to a site | Kuwasilisha mradini', 'Dix étapes, quatre métiers, une seule vérité. | Ten steps, four roles, one truth. | Hatua kumi, kazi nne, ukweli mmoja.', D.DELIVERY, { layout: 'TIMELINE' }),
        flow('retours', 'Reprendre un produit | Taking a product back | Kupokea marejesho', 'Juste pour le client, sain pour le stock. | Fair to the customer, sound for the stock. | Haki kwa mteja, salama kwa hifadhi.', D.RETURNS, SURFACE),
        flow('transfert', 'Transférer entre dépôts | Transferring between depots | Kuhamisha kati ya depo', 'Avant d’acheter, regardez chez vous. | Before buying, look in your own depots. | Kabla ya kununua, angalia kwako.', TRANSFER),
        table('exceptions', 'Quand rien ne se passe comme prévu | When nothing goes to plan | Mambo yasipoenda kama ilivyopangwa', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS, SURFACE),
      ],
      cta: 'Préparons un camion ensemble | Let’s prepare a truck together | Tuandae lori pamoja' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Six tableaux de bord et quinze indicateurs : devis, stocks, importations, livraisons, créances et marges par famille. | Six dashboards and fifteen indicators: quotes, stock, imports, deliveries, receivables and margins by family. | Dashibodi sita na viashiria kumi na tano.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Combien dort dans votre parc ? | How much is asleep in your yard? | Kiasi gani kimelala kwenye yadi yako?', 'Le stock est lourd, l’argent qu’il immobilise aussi. | Stock is heavy, and so is the money it ties up. | Hifadhi ni nzito, na fedha inazofunga pia.'],
      body: [lists('tableaux', 'Six tableaux de bord | Six dashboards | Dashibodi sita', null, D.DASHBOARDS), table('indicateurs', 'Quinze indicateurs | Fifteen indicators | Viashiria kumi na tano', 'Par période, dépôt, famille, client ou commercial, selon les droits de chacun. | By period, depot, family, customer or salesperson, depending on rights. | Kwa kipindi, depo, familia, mteja au muuzaji, kulingana na haki.', ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Pesons votre stock dormant | Let’s weigh your dormant stock | Tupime hifadhi yako iliyolala' },
    roles: { seo: 'Vendeurs, commerciaux, dépôt et chauffeurs | Counter, sales, depot and drivers | Wauzaji, depo na madereva', description: 'Direction, comptoir, commercial, acheteur, magasinier, logistique, comptabilité et client professionnel. | Management, counter, sales, buyer, storekeeper, logistics, accounting and trade customer. | Uongozi, kaunta, mauzo, mnunuzi, mtunza stoo, usafirishaji, uhasibu na mteja.', media: 'technicien',
      hero: ['Huit métiers | Eight roles | Kazi nane', 'Des mains occupées, des écrans simples | Busy hands, simple screens | Mikono yenye kazi, skrini rahisi', 'Au comptoir, au parc ou au volant, on n’a pas le temps de chercher. | At the counter, in the yard or at the wheel, there is no time to search. | Kaunta, yadi au barabarani, hakuna muda wa kutafuta.'],
      body: [lists('metiers', 'Ce que chacun voit | What each person sees | Anachokiona kila mmoja', null, D.ROLES)],
      cta: 'Invitez votre chef de dépôt | Invite your depot manager | Mwalike mkuu wa depo' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Web, POS, Operations, Business Management, portail professionnel, Desktop et huit applications mobiles. | Web, POS, Operations, Business Management, trade portal, Desktop and eight mobile apps. | Web, POS, Operations, Business Management, lango la wataalamu, Desktop na programu nane za simu.', media: 'bureau',
      hero: ['Quatorze applications | Fourteen applications | Programu kumi na nne', 'Le stock suit ceux qui travaillent | Stock follows the people who work | Hifadhi huwafuata wanaofanya kazi', 'Le vendeur, le magasinier et le chauffeur parlent de la même commande. | Salesperson, storekeeper and driver talk about the same order. | Muuzaji, mtunza stoo na dereva huzungumzia oda ileile.'],
      body: [lists('applications', 'Les postes de travail | Workstations | Vituo vya kazi', null, D.APPLICATIONS), lists('mobile', 'Avec des gants, sous le soleil | With gloves on, in the sun | Ukiwa na glavu, juani', null, D.MOBILE, { tone: 'SURFACE', layout: 'COLUMNS' })],
      cta: 'Suivez une commande sur trois écrans | Follow one order across three screens | Fuata oda moja kwenye skrini tatu' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Neuf analyses : produits, demande, achats, marges, devis, chantiers, fournisseurs, logistique et anomalies, avec douze automatisations. | Nine analyses: products, demand, purchasing, margins, quotes, projects, suppliers, logistics and anomalies, with twelve automations. | Uchambuzi tisa na otomatiki kumi na mbili.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'La saison sèche s’annonce dans vos ventes | The dry season shows up in your sales first | Kiangazi huonekana kwanza kwenye mauzo yako', 'Okapi lit vos devis, vos stocks et vos délais, puis vous dit où regarder. | Okapi reads your quotes, stock and lead times, then tells you where to look. | Okapi husoma makadirio, hifadhi na muda, kisha hukuambia pa kuangalia.'],
      body: [lists('analyses', 'Neuf analyses | Nine analyses | Uchambuzi tisa', null, D.INTELLIGENCE), lists('copilote', 'Demandez au copilote | Ask the copilot | Muulize msaidizi', null, D.COPILOT, { tone: 'SURFACE', layout: 'COLUMNS' }), table('regles', 'Douze automatisations | Twelve automations | Otomatiki kumi na mbili', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Okapi vérifie la cohérence commerciale d’un devis, pas la résistance d’un ouvrage. Le choix technique et le calcul restent ceux des professionnels du chantier. | Okapi checks that a quote is commercially consistent, not that a structure will hold. Technical choices and calculations remain with building professionals. | Okapi hukagua uwiano wa kibiashara wa kadirio, si uimara wa jengo. Maamuzi ya kiufundi ni ya wataalamu wa ujenzi.', 'Le calcul reste un métier | Calculation remains a profession | Hesabu ni kazi ya mtaalamu')],
      cta: 'Posez votre première question | Ask your first question | Uliza swali lako la kwanza' },
    'multi-site': { seo: 'Dépôts, réseaux et importateurs | Depots, networks and importers | Depo, mitandao na waagizaji', description: 'Du comptoir unique au groupe multimarque : dépôts, transferts, importations, régions et gouvernance. | From a single counter to a multi-brand group: depots, transfers, imports, regions and governance. | Kutoka kaunta moja hadi kikundi cha chapa nyingi.', media: 'groupe',
      hero: ['Six échelles | Six scales | Viwango sita', 'Bâtir un réseau, assise après assise | Building a network, course by course | Kujenga mtandao, tofali kwa tofali', 'Chaque étage repose sur le précédent. Rien n’est à refaire. | Every level rests on the one before. Nothing to redo. | Kila hatua hutegemea iliyotangulia. Hakuna cha kurudia.'],
      body: [lists('echelles', 'Où en êtes-vous ? | Where are you now? | Uko wapi sasa?', null, D.GROWTH), table('gouvernance', 'Qui décide de quoi | Who decides what | Nani anaamua nini', null, ['Sujet | Subject | Mada', 'Décision | Decision | Uamuzi'], D.GOVERNANCE, SURFACE)],
      cta: 'Posons la prochaine assise | Let’s lay the next course | Tuweke tofali linalofuata' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, du comptoir à l’importateur national. | Lite, Professional, Business / Advanced and Enterprise, from counter to national importer. | Lite, Professional, Business / Advanced na Enterprise.', media: 'projet',
      hero: ['Quatre offres | Four offers | Ofa nne', 'Prenez la mesure, pas plus | Take the right measure, no more | Chukua kipimo sahihi, si zaidi', 'On ne vend pas une poutre à qui cherche un tasseau. | You don’t sell a beam to someone who needs a batten. | Hauuzi boriti kwa anayetaka kipande kidogo.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Votre offre | Your offer | Ofa yako', null, D.OFFERS), drivers([it('Vos sites | Your sites | Matawi yako', 'Magasins, dépôts, parcs et caisses. | Stores, depots, yards and tills. | Maduka, depo, yadi na kaunta.'), PRICE_DRIVERS[1], it('Votre activité | Your activity | Shughuli yako', 'Références, devis, commandes et livraisons. | References, quotes, orders and deliveries. | Bidhaa, makadirio, oda na mizigo.'), it('Vos capacités | Your capabilities | Uwezo wako', 'Importation, portail, intelligence, intégrations. | Imports, portal, intelligence, integrations. | Uagizaji, lango, intelligence, muunganisho.')])],
      cta: 'Choisissez votre offre, c’est votre tour | Choose your plan, it’s your turn | Chagua mpango wako, ni zamu yako' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Visite, catalogue, unités, inventaire, comptes, équipements, formation et démarrage. | Visit, catalogue, units, stock count, accounts, equipment, training and start. | Ziara, orodha, vipimo, hesabu, akaunti, vifaa, mafunzo na kuanza.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'D’abord les fondations | Foundations first | Msingi kwanza', 'Un catalogue propre et des unités justes portent tout le reste. | A clean catalogue and correct units carry everything else. | Orodha safi na vipimo sahihi hubeba yote.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes | Eight steps | Hatua nane', 'Le comptoir ne ferme pas un seul jour. | The counter does not close a single day. | Kaunta haifungi hata siku moja.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Commençons par une famille | Let’s start with one family | Tuanze na familia moja' },
  }),
});
