/**
 * Okapi Electronics Retail: every public page of the product, from its product file.
 * No price, figure, customer, brand or certification is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, s, sheetsOf, showcase, SURFACE, t, table } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'ELECTRONICS_RETAIL';
export const SLUG = 'okapi-electronics-retail';
export const MEDIA = photos('bureau', 'paiement', 'technicien', 'accord', 'comptes', 'responsable', 'cliente', 'analyse', 'institution', 'projet', 'solutions', 'entrepot', 'equipe', 'controle');

const NAME = 'Okapi Electronics Retail';
const SHORT = 'Okapi Electronics';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Deux boîtes identiques, deux histoires différentes. | Two identical boxes, two different stories. | Maboksi mawili sawa, historia mbili tofauti.'),
  summary: t('La gestion des magasins de téléphonie, d’informatique et d’électronique : configurations, numéros de série et IMEI, stock par appareil, coût rendu, garanties, réparations, showroom et vente en ligne. | Management for phone, computer and electronics stores: configurations, serial numbers and IMEI, stock by device, landed cost, warranties, repairs, showroom and online sales. | Usimamizi wa maduka ya simu, kompyuta na elektroniki: usanidi, namba za serial na IMEI, hifadhi kwa kifaa, dhamana, ukarabati na mauzo mtandaoni.'),
  palette: { canvas: '#ffffff', surface: '#eef0ff', ink: '#0d0f2b', primary: '#2f33c9', onPrimary: '#ffffff', accent: '#3de0c4' },
  typography: 'TECHNICAL',
  corners: 'ROUND',
  pattern: 'GRID',
  logoMediaId: null,
  coverMediaId: m.bureau,
});

const OPENINGS = {
  shops: ['paiement'],
  devices: ['controle', 'IMMERSIVE_HERO'],
  service: ['technicien'],
  features: ['bureau'],
  workflows: ['accord', 'IMMERSIVE_HERO'],
  management: ['comptes'],
  roles: ['responsable'],
  applications: ['cliente'],
  intelligence: ['analyse'],
  'multi-site': ['entrepot', 'IMMERSIVE_HERO'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Séries, IMEI et garanties | ${NAME} — Serials, IMEI, warranties | ${NAME} — Serial, IMEI na dhamana`,
    'Téléphonie, informatique, image, son et énergie : chaque appareil suivi de la réception à la réparation. | Phones, computers, picture, sound and power: every device tracked from receiving to repair. | Simu, kompyuta, picha, sauti na nishati: kila kifaa hufuatiliwa.', m.bureau, [
      s('ouverture', 'SPLIT_HERO', {
        eyebrow: t('Téléphonie, informatique, électronique et énergie | Phones, computers, electronics and power | Simu, kompyuta, elektroniki na nishati'),
        title: t('Chaque appareil a une histoire. Gardez-la entière. | Every device has a story. Keep it whole. | Kila kifaa kina historia. Ihifadhi yote.'),
        lead: t('D’où il vient, ce qu’il a coûté, à qui il a été vendu, quand il est revenu. Okapi Electronics Retail suit l’appareil, pas seulement le modèle. | Where it came from, what it cost, who bought it, when it came back. Okapi Electronics Retail tracks the device, not just the model. | Kilikotoka, gharama yake, aliyekinunua, kiliporudi. Okapi Electronics Retail hufuatilia kifaa, si modeli tu.'),
        media: m.bureau, primaryLink: DEMO,
        secondaryLink: go('page:devices', 'Suivre un appareil | Follow a device | Fuatilia kifaa'),
      }, { spacing: 'SPACIOUS' }),
      flow('vie', 'La vie d’un appareil | The life of a device | Maisha ya kifaa', 'Un numéro, six moments, aucune page blanche. | One number, six moments, no blank page. | Namba moja, nyakati sita, hakuna ukurasa mtupu.', D.LIFE, SURFACE),
      showcase('moments', 'Trois minutes qui comptent | Three minutes that matter | Dakika tatu muhimu', [
        it('« Vous l’avez en 256 ? » | “Do you have it in 256?” | “Mnacho cha 256?”', 'La réponse vient avec le magasin, l’étagère et la date d’arrivée. | The answer comes with the store, the shelf and the arrival date. | Jibu huja na duka, rafu na tarehe ya kufika.', { media: m.paiement }),
        it('« Il ne s’allume plus. » | “It won’t turn on.” | “Hakiwaki tena.”', 'Un scan : acheté ici, en mars, encore couvert. Le client se détend. | One scan: bought here, in March, still covered. The customer relaxes. | Skani moja: kimenunuliwa hapa, Machi, bado kina dhamana. Mteja anatulia.', { media: m.technicien }),
        it('« On garde ce modèle ? » | “Do we keep this model?” | “Tuendelee na modeli hii?”', 'Quatre mois d’étagère, une nouvelle génération annoncée : le choix s’éclaire. | Four months on the shelf, a new generation coming: the choice is clearer. | Miezi minne rafuni, kizazi kipya kinakuja: uamuzi unakuwa wazi.', { media: m.responsable }),
      ]),
      challenges('Le métier vous dit… | The trade tells you… | Kazi inakuambia…', [
        ['« Il manque un téléphone. Mais lequel ? » | “A phone is missing. Which one?” | “Simu moja imekosekana. Ipi?”', 'L’inventaire compare des numéros, pas des quantités. | The count compares numbers, not quantities. | Hesabu hulinganisha namba, si idadi.'],
        ['« Ce client dit l’avoir acheté chez nous. » | “This customer says it was bought here.” | “Mteja anasema alikinunua kwetu.”', 'Le numéro répond : oui, non, et quand. | The number answers: yes, no, and when. | Namba hujibu: ndiyo, hapana, na lini.'],
        ['« Le nouveau modèle sort, il nous en reste douze. » | “The new model is out, we still have twelve.” | “Modeli mpya imetoka, tuna kumi na mbili za zamani.”', 'Les stocks qui vieillissent sont signalés tant qu’ils valent encore. | Ageing stock is flagged while it still has value. | Hifadhi inayozeeka huonyeshwa ikiwa bado ina thamani.'],
        ['« Avec la douane, on n’a presque rien gagné. » | “After customs, we barely earned.” | “Baada ya forodha, hatukupata kitu.”', 'Transport, taxes et change entrent dans le coût de chaque appareil. | Transport, taxes and exchange go into each device’s cost. | Usafiri, kodi na sarafu huingia kwenye gharama ya kila kifaa.'],
        ['« Où en est ma réparation ? » | “Where is my repair?” | “Ukarabati wangu uko wapi?”', 'L’accueil lit l’étape, le délai et la prochaine action. | The front desk reads the stage, the delay and the next action. | Mapokezi husoma hatua, muda na kinachofuata.'],
        ['« Il lui faut aussi un chargeur, lequel ? » | “It needs a charger too, which one?” | “Kinahitaji chaja pia, ipi?”', 'Les accessoires compatibles sont proposés, pas devinés. | Compatible accessories are suggested, not guessed. | Vifaa vinavyolingana hupendekezwa, si kubahatisha.'],
      ], { tone: 'CANVAS' }),
      audiences('Votre univers | Your world | Ulimwengu wako', null, [
        it('Téléphones et tablettes | Phones and tablets | Simu na tableti', 'IMEI, versions, accessoires. | IMEI, versions, accessories. | IMEI, matoleo, vifaa.', { link: go('page:devices', 'Voir l’identité | See identity | Ona utambulisho') }),
        it('Ordinateurs et composants | Computers and components | Kompyuta na vipengele', 'Configurer, assembler, tester. | Configure, assemble, test. | Sanidi, unganisha, jaribu.', { link: go('page:workflows', 'Voir le montage | See assembly | Ona uunganishaji') }),
        it('Atelier et réparations | Workshop and repairs | Karakana na ukarabati', 'Réparer, prévenir, rendre. | Repair, inform, return. | Rekebisha, julisha, rudisha.', { link: go('page:service', 'Entrer dans l’atelier | Enter the workshop | Ingia karakana') }),
      ], SURFACE),
      benefits('valeur', 'Ce que vous gagnez | What you gain | Unachopata', null, [
        it('Une certitude | Certainty | Uhakika', 'Quel appareil, quel client, quelle date. | Which device, customer, date. | Kifaa gani, mteja gani, tarehe gani.'),
        it('Un stock plus jeune | Younger stock | Hifadhi mpya', 'On vend avant que la valeur parte. | You sell before the value goes. | Unauza kabla thamani haijapotea.'),
        it('Des ventes complètes | Complete sales | Mauzo kamili', 'Le client repart avec tout ce qu’il lui faut. | The customer leaves with everything needed. | Mteja huondoka na kila anachohitaji.'),
        it('Un service qui fidélise | Service that earns loyalty | Huduma inayojenga uaminifu', 'La panne devient une bonne expérience. | The fault becomes a good experience. | Hitilafu huwa uzoefu mzuri.'),
      ]),
      cta('Apportez un appareil, nous scannons | Bring a device, we’ll scan it | Lete kifaa, tutaskani'),
    ]),
  ...sheetsOf(SHORT, m, {
    shops: { title: 'Magasins | Stores | Maduka', order: 10, seo: 'Téléphonie, informatique, énergie | Phones, computers, power | Simu, kompyuta, nishati',
      description: 'Téléphonie, informatique, image et son, énergie, boutiques multi-technologies, revendeurs agréés et réseaux. | Phones, computers, picture and sound, power, multi-tech shops, authorised resellers and networks. | Simu, kompyuta, picha na sauti, nishati na mitandao.', media: 'paiement',
      hero: ['Six magasins | Six stores | Maduka sita', 'La technologie change. Le bon conseil reste. | Technology changes. Good advice stays. | Teknolojia hubadilika. Ushauri mzuri hubaki.', 'Du chargeur oublié au kit solaire complet, chaque rayon a ses questions. | From a forgotten charger to a full solar kit, every department has its questions. | Kutoka chaja iliyosahaulika hadi mfumo wa jua, kila rafu ina maswali yake.'],
      body: [lists('univers', 'Votre magasin est ici | Your store is here | Duka lako liko hapa', null, D.SHOPS), table('profils', 'Votre priorité | Your priority | Kipaumbele chako', null, ['Profil | Profile | Wasifu', 'Ce qui compte le plus | What matters most | Muhimu zaidi'], D.PROFILES, SURFACE)],
      cta: 'Que cherche-t-on le plus chez vous ? | What do people seek most in your store? | Watu hutafuta nini zaidi kwako?' },
    devices: { title: 'Appareils | Devices | Vifaa', order: 12, seo: 'Numéros de série, IMEI et statuts | Serial numbers, IMEI and statuses | Serial, IMEI na hali',
      description: 'Modèle, configuration et appareil individuel, avec fiche technique, numéro de série, IMEI et dix statuts. | Model, configuration and individual device, with data sheet, serial number, IMEI and ten statuses. | Modeli, usanidi na kifaa, na serial, IMEI na hali kumi.', media: 'controle',
      hero: ['Identité | Identity | Utambulisho', 'Pas trois téléphones. Ces trois-là. | Not three phones. Those three. | Si simu tatu. Hizo tatu.', 'Compter suffit pour des stylos. Pour des appareils de valeur, il faut les reconnaître. | Counting is enough for pens. Valuable devices must be recognised. | Kuhesabu kunatosha kwa kalamu. Vifaa vya thamani lazima vitambuliwe.'],
      body: [lists('identite', 'Trois niveaux de précision | Three levels of precision | Ngazi tatu za usahihi', null, D.IDENTITY, { layout: 'COLUMNS' }), table('statuts', 'Dix statuts, zéro ambiguïté | Ten statuses, no ambiguity | Hali kumi, bila utata', 'Seul un appareil disponible peut être vendu librement. | Only an available device can be freely sold. | Kifaa kinachopatikana tu ndicho huuzwa.', ['Statut | Status | Hali', 'Ce que cela veut dire | What it means | Maana yake'], D.STATUSES, SURFACE), table('fiches', 'La bonne fiche pour chaque famille | The right sheet for each family | Maelezo sahihi kwa kila aina', null, ['Famille | Family | Aina', 'Caractéristiques suivies | Tracked features | Sifa zinazofuatiliwa'], D.SPECS)],
      cta: 'Scannons votre première étagère | Let’s scan your first shelf | Tuskani rafu yako ya kwanza' },
    service: { title: 'Atelier et garanties | Service and warranties | Karakana na dhamana', order: 15, seo: 'Garanties, réparations et retours | Warranties, repairs and returns | Dhamana na ukarabati',
      description: 'Garantie constructeur, magasin et extension, diagnostic, devis, pièces, réparation et restitution. | Manufacturer, shop and extended warranty, diagnosis, quote, parts, repair and return. | Dhamana, uchunguzi, makadirio, vipuri, ukarabati na kurudisha.', media: 'technicien',
      hero: ['Atelier | Workshop | Karakana', 'La panne arrive. La confiance peut rester. | Faults happen. Trust can stay. | Hitilafu hutokea. Uaminifu unaweza kubaki.', 'Un client bien dépanné parle mieux de vous qu’une affiche. | A customer well looked after speaks better of you than a poster. | Mteja aliyehudumiwa vizuri hukusifu kuliko bango.'],
      body: [lists('garanties', 'Trois promesses, à ne pas mélanger | Three promises, not to be mixed up | Ahadi tatu, zisichanganywe', null, D.COVER, { layout: 'COLUMNS' }), flow('reparation', 'Dix étapes, du dépôt au sourire | Ten steps, from drop-off to smile | Hatua kumi, hadi tabasamu', 'Le client sait toujours où il en est. | The customer always knows where things stand. | Mteja hujua daima hali ilivyo.', D.REPAIR, { ...SURFACE, layout: 'TIMELINE' }), table('attentes', 'Pourquoi un appareil attend | Why a device is waiting | Kwa nini kifaa kinasubiri', null, ['Situation | Situation | Hali', 'Ce que l’équipe voit | What the team sees | Timu inaona nini'], D.FAULTY)],
      cta: 'Mettons de l’ordre sur l’établi | Let’s tidy the bench | Tupange meza ya kazi' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Catalogue, packs, prix, fournisseurs, importation, stock par appareil, showroom, vente en ligne, clients, finance et audit. | Catalogue, bundles, prices, suppliers, imports, stock by device, showroom, online sales, customers, finance, audit. | Orodha, pakiti, bei, uagizaji, hifadhi, maonyesho, wateja, fedha.', media: 'bureau',
      hero: ['Treize domaines | Thirteen domains | Maeneo kumi na matatu', 'Autant de mémoire que vos appareils | As much memory as your devices | Kumbukumbu kama vifaa vyako', 'La configuration, le coût, la remise, la garantie : rien ne repose sur un cahier. | Configuration, cost, discount, warranty: nothing rests on a notebook. | Usanidi, gharama, punguzo, dhamana: hakuna kinachotegemea daftari.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'ACCORDION' : 'CARDS' })),
      cta: 'Testez avec votre modèle vedette | Test with your star model | Jaribu na modeli yako maarufu' },
    workflows: { seo: 'Achat, vente, réservation, montage | Buying, selling, reserving, building | Ununuzi, mauzo, uunganishaji', description: 'Approvisionner, vendre un appareil sérialisé, réserver, configurer une machine et neuf contrôles sensibles. | Supply, sell a serialised device, reserve, configure a machine and nine sensitive checks. | Kununua, kuuza, kuhifadhi, kusanidi na ukaguzi tisa.', media: 'accord',
      hero: ['Parcours | Workflows | Michakato', 'Le bon appareil, dans la bonne main | The right device, in the right hand | Kifaa sahihi, mkono sahihi', 'Un scan au bon moment évite une heure de recherche. | One scan at the right time saves an hour of searching. | Skani moja kwa wakati huokoa saa moja ya kutafuta.', { secondaryLink: go('page:service', 'Voir la réparation | See repairs | Ona ukarabati') }],
      body: [
        flow('vendre', 'Vendre un appareil | Selling a device | Kuuza kifaa', 'De l’usage du client à la preuve d’achat. | From the customer’s use to the proof of purchase. | Kutoka matumizi hadi uthibitisho.', D.SALE),
        flow('approvisionner', 'Faire entrer un arrivage | Bringing in an arrival | Kuingiza mzigo', 'Aucun appareil n’entre sans nom. | No device enters without a name. | Hakuna kifaa kinachoingia bila jina.', D.SUPPLY, { ...SURFACE, layout: 'TIMELINE' }),
        flow('reserver', 'Garder un appareil | Holding a device | Kuhifadhi kifaa', 'Une promesse avec une date de fin. | A promise with an end date. | Ahadi yenye tarehe ya mwisho.', D.RESERVE),
        flow('configurer', 'Monter une machine | Building a machine | Kuunganisha mashine', 'Sept étapes, un numéro au bout. | Seven steps, one number at the end. | Hatua saba, namba moja mwishoni.', D.CONFIGURE, SURFACE),
        table('controles', 'Neuf opérations sous contrôle | Nine controlled operations | Shughuli tisa chini ya udhibiti', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS),
      ],
      cta: 'Vendons-en un ensemble | Let’s sell one together | Tuuze kimoja pamoja' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Six tableaux de bord et douze indicateurs : vieillissement, écoulement, accessoires, retours, réparations et garanties. | Six dashboards and twelve indicators: ageing, sell-through, accessories, returns, repairs and warranties. | Dashibodi sita na viashiria kumi na viwili.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Le temps est votre concurrent le plus direct | Time is your closest competitor | Muda ndio mshindani wako mkuu', 'Chaque semaine sur l’étagère a un prix. Autant le connaître. | Every week on the shelf has a price. Better to know it. | Kila wiki rafuni ina gharama. Bora uijue.'],
      body: [lists('tableaux', 'Six tableaux de bord | Six dashboards | Dashibodi sita', null, D.DASHBOARDS), table('indicateurs', 'Douze indicateurs | Twelve indicators | Viashiria kumi na viwili', 'Par marque, modèle, magasin, vendeur ou fournisseur, selon les droits. | By brand, model, store, seller or supplier, depending on rights. | Kwa chapa, modeli, duka, muuzaji au msambazaji, kulingana na haki.', ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Quel âge a votre stock ? | How old is your stock? | Hifadhi yako ina umri gani?' },
    roles: { seo: 'Conseiller, technicien et direction | Adviser, technician, management | Mshauri, fundi, uongozi', description: 'Direction, magasin, conseil, caisse, stock, achats, technique et service après-vente. | Management, store, advice, till, stock, purchasing, technical and after-sales. | Uongozi, duka, ushauri, kaunta, hifadhi, ununuzi, ufundi na huduma.', media: 'responsable',
      hero: ['Huit rôles | Eight roles | Majukumu manane', 'Une équipe qui sait de quoi elle parle | A team that knows its subject | Timu inayojua inachosema', 'Le vendeur voit ce que le technicien sait, et l’inverse. | The seller sees what the technician knows, and vice versa. | Muuzaji huona anachojua fundi, na kinyume chake.'],
      body: [lists('roles', 'Chacun son écran | A screen for each | Skrini kwa kila mmoja', null, D.ROLES)],
      cta: 'Présentez-nous l’équipe | Introduce us to the team | Tutambulishe kwa timu' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Sept espaces de travail et six applications mobiles pour la vente, le stock, l’atelier, la direction et les clients. | Seven workspaces and six mobile apps for sales, stock, workshop, management and customers. | Maeneo saba ya kazi na programu sita za simu.', media: 'cliente',
      hero: ['Treize applications | Thirteen applications | Programu kumi na tatu', 'Votre magasin mérite d’aussi bons écrans que ceux qu’il vend | Your store deserves screens as good as those it sells | Duka lako linastahili skrini nzuri kama linazouza', 'Rapides au comptoir, précis en réserve, clairs pour le client. | Quick at the counter, precise in the storeroom, clear for the customer. | Haraka kaunta, sahihi stoo, wazi kwa mteja.'],
      body: [lists('applications', 'Au magasin | In the store | Dukani', null, D.APPLICATIONS), lists('mobile', 'En main | In hand | Mkononi', 'Une connexion fragile n’arrête pas le scan ; la synchronisation suit. | A weak connection does not stop scanning; synchronisation follows. | Mtandao dhaifu hauzuii skani; usawazishaji hufuata.', D.MOBILE, { tone: 'SURFACE', layout: 'COLUMNS' })],
      cta: 'Prenez-les en main | Get your hands on them | Zishike mkononi' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Demande, obsolescence, réassort, marge, pannes, clients et direction, avec douze automatisations. | Demand, obsolescence, replenishment, margin, faults, customers and management, with twelve automations. | Mahitaji, kupitwa na wakati, faida, hitilafu na otomatiki kumi na mbili.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Voir la fin de série avant la fin de mois | See the end of line before the end of the month | Kuona mwisho wa toleo kabla ya mwisho wa mwezi', 'Le marché envoie des signaux. Okapi les met dans l’ordre. | The market sends signals. Okapi puts them in order. | Soko hutuma ishara. Okapi huzipanga.'],
      body: [lists('analyses', 'Sept analyses | Seven analyses | Uchambuzi saba', null, D.INTELLIGENCE), lists('copilote', 'Demandez avant de décider | Ask before deciding | Uliza kabla ya kuamua', null, D.COPILOT, { tone: 'SURFACE', layout: 'COLUMNS' }), table('regles', 'Douze automatisations | Twelve automations | Otomatiki kumi na mbili', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Les analyses éclairent ; les prix, les achats, les remises et les décisions de garantie restent signés par vos équipes. | The analyses inform; prices, purchases, discounts and warranty decisions stay signed by your teams. | Uchambuzi huangaza; bei, ununuzi, punguzo na dhamana huamuliwa na timu yako.')],
      cta: 'Quel modèle faut-il arrêter ? | Which model should you drop? | Modeli gani iachwe?' },
    'multi-site': { seo: 'Magasins, ateliers et réseau | Stores, workshops and network | Maduka, karakana na mtandao', description: 'De la boutique au revendeur national : transferts, retrait, atelier commun, showroom et importation. | From shop to national reseller: transfers, pick-up, shared workshop, showroom and imports. | Kutoka duka hadi muuzaji wa taifa.', media: 'entrepot',
      hero: ['Quatre moments | Four moments | Nyakati nne', 'Un seul stock, plusieurs vitrines | One stock, several windows | Hifadhi moja, madirisha kadhaa', 'Quand un magasin dit non, le réseau peut encore dire oui. | When one store says no, the network can still say yes. | Duka moja likisema hapana, mtandao unaweza kusema ndiyo.'],
      body: [lists('echelles', 'Votre progression | Your progress | Maendeleo yako', null, D.GROWTH), table('gouvernance', 'Qui décide de quoi | Who decides what | Nani anaamua nini', null, ['Sujet | Subject | Mada', 'Décision | Decision | Uamuzi'], D.GOVERNANCE, SURFACE)],
      cta: 'Relions vos magasins | Let’s connect your stores | Tuunganishe maduka yako' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, de la boutique indépendante au réseau national. | Lite, Professional, Business / Advanced and Enterprise, from independent shop to national network. | Lite, Professional, Business / Advanced na Enterprise.', media: 'projet',
      hero: ['Quatre versions | Four versions | Matoleo manne', 'Choisissez votre configuration | Choose your configuration | Chagua usanidi wako', 'Comme pour vos clients : ni trop, ni trop peu. | As with your customers: neither too much nor too little. | Kama kwa wateja wako: si nyingi mno, si chache mno.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Les versions | The versions | Matoleo', null, D.OFFERS), drivers([it('Vos magasins | Your stores | Maduka yako', 'Points de vente, caisses, réserves et ateliers. | Points of sale, tills, storerooms and workshops. | Maduka, kaunta, stoo na karakana.'), it('Vos appareils | Your devices | Vifaa vyako', 'Modèles, numéros suivis et mouvements. | Models, tracked numbers and movements. | Modeli, namba na mienendo.'), PRICE_DRIVERS[2], it('Vos capacités | Your capabilities | Uwezo wako', 'Atelier, vente en ligne, importation, intelligence, accompagnement. | Workshop, online sales, imports, intelligence, support. | Karakana, mauzo mtandaoni, uagizaji, intelligence, msaada.')])],
      cta: 'Configurons votre offre | Let’s configure your offer | Tusanidi ofa yako' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Catalogue, garanties, scan du stock, historique, atelier, formation et ouverture accompagnée. | Catalogue, warranties, stock scan, history, workshop, training and supported opening. | Orodha, dhamana, skani ya hifadhi, historia, karakana na mafunzo.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'Premier démarrage, sans mode d’emploi | First start-up, no manual needed | Kuwasha mara ya kwanza, bila mwongozo', 'Nous scannons avec vous, jusqu’à la dernière boîte. | We scan with you, down to the last box. | Tunaskani nawe, hadi boksi la mwisho.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes | Eight steps | Hatua nane', 'La vente continue, l’inventaire avance. | Sales go on, the count moves forward. | Mauzo yanaendelea, hesabu inasonga.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Allumons-le ensemble | Let’s switch it on together | Tuiwashe pamoja' },
  }),
});
