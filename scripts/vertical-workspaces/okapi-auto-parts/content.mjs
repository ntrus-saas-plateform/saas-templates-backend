/**
 * Okapi Auto Parts: every public page of the product, from its product file.
 * No price, figure, customer, brand, certification or fitment guarantee is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, s, sheetsOf, showcase, SURFACE, t, table } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'AUTO_PARTS';
export const SLUG = 'okapi-auto-parts';
export const MEDIA = photos('automobile', 'cheffe', 'technicien', 'magasinier', 'allees', 'controle', 'accord', 'comptes', 'responsable', 'cliente', 'analyse', 'entrepot', 'projet', 'solutions', 'terrain');

const NAME = 'Okapi Auto Parts';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('La bonne pièce, pour le bon véhicule. | The right part, for the right vehicle. | Kipuri sahihi, kwa gari sahihi.'),
  summary: t('La gestion des magasins de pièces automobiles : véhicules, compatibilités, références croisées, niveaux de qualité, casiers, comptoir, garages, devis, retours et importation. | Management for auto parts stores: vehicles, fitments, cross-references, quality levels, bins, counter, garages, quotes, returns and imports. | Usimamizi wa maduka ya vipuri: magari, ulinganifu, rejea za mbadala, ubora, visanduku, kaunta, karakana, makadirio, marejesho na uagizaji.'),
  palette: { canvas: '#ffffff', surface: '#f1f2f4', ink: '#12161c', primary: '#28323e', onPrimary: '#ffffff', accent: '#ff6a3d' },
  typography: 'TECHNICAL',
  corners: 'SHARP',
  pattern: 'DIAGONAL',
  logoMediaId: null,
  coverMediaId: m.automobile,
});

const OPENINGS = {
  shops: ['allees', 'IMMERSIVE_HERO'],
  fitment: ['cheffe'],
  references: ['controle', 'IMMERSIVE_HERO'],
  garages: ['technicien'],
  features: ['entrepot', 'IMMERSIVE_HERO'],
  workflows: ['magasinier', 'IMMERSIVE_HERO'],
  management: ['comptes'],
  roles: ['responsable'],
  applications: ['cliente'],
  intelligence: ['analyse'],
  'multi-site': ['terrain'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Pièces, véhicules et compatibilités | ${NAME} — Parts, vehicles and fitments | ${NAME} — Vipuri, magari na ulinganifu`,
    'Recherche par véhicule ou référence, équivalences, qualités, casiers, comptoir, garages, retours et importation. | Search by vehicle or reference, equivalents, quality levels, bins, counter, garages, returns and imports. | Utafutaji kwa gari au rejea, mbadala, ubora, visanduku, kaunta, karakana na uagizaji.', m.automobile, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Pièces auto, moto, utilitaires et poids lourds | Car, motorcycle, van and truck parts | Vipuri vya magari, pikipiki na malori'),
        title: t('La bonne pièce, dès le premier essai | The right part, first time | Kipuri sahihi, mara ya kwanza'),
        lead: t('Même modèle, même année, et pourtant deux alternateurs. Okapi Auto Parts relie la pièce, le véhicule et le client avant que la boîte ne quitte le comptoir. | Same model, same year, and yet two alternators. Okapi Auto Parts connects part, vehicle and customer before the box leaves the counter. | Modeli ileile, mwaka uleule, lakini altaneta mbili. Okapi Auto Parts huunganisha kipuri, gari na mteja kabla boksi halijaondoka.'),
        media: m.automobile, primaryLink: DEMO,
        secondaryLink: go('page:fitment', 'Trouver par véhicule | Find by vehicle | Tafuta kwa gari'),
      }, { spacing: 'SPACIOUS' }),
      showcase('trio', 'Trois choses à relier | Three things to connect | Mambo matatu ya kuunganisha', [
        it('La pièce | The part | Kipuri', 'Ses noms, ses cotes, sa qualité, son casier. | Its names, dimensions, quality, bin. | Majina, vipimo, ubora, kisanduku chake.', { media: m.magasinier }),
        it('Le véhicule | The vehicle | Gari', 'Sa génération, son moteur, son équipement. | Its generation, engine, equipment. | Kizazi, injini, vifaa vyake.', { media: m.cheffe }),
        it('La relation | The relationship | Uhusiano', 'Un garage qui rappelle demain, parce qu’aujourd’hui c’était juste. | A garage that calls again tomorrow, because today was right. | Karakana itakayopiga simu kesho, kwa sababu leo ilikuwa sahihi.', { media: m.technicien }),
      ]),
      challenges('Entendu au comptoir | Overheard at the counter | Yanayosikika kaunta', [
        ['« C’est pour une voiture blanche, 2012. » | “It’s for a white car, 2012.” | “Ni ya gari jeupe, 2012.”', 'La recherche pose les questions suivantes, dans l’ordre utile. | The search asks the next questions, in useful order. | Utafutaji huuliza maswali yanayofuata, kwa mpangilio.'],
        ['« Le numéro est à moitié effacé. » | “The number is half worn off.” | “Namba imefutika nusu.”', 'Une partie de la référence suffit pour commencer. | Part of the reference is enough to start. | Sehemu ya rejea inatosha kuanza.'],
        ['« Ça ne rentre pas, je vous la ramène. » | “It doesn’t fit, I’m bringing it back.” | “Haiingii, nakurudishia.”', 'Le doute est signalé avant la vente, et l’erreur corrige la fiche. | Doubt is flagged before the sale, and the error corrects the record. | Shaka huonyeshwa kabla ya kuuza, na kosa hurekebisha rekodi.'],
        ['« Pourquoi celle-ci coûte trois fois plus ? » | “Why does this one cost three times more?” | “Kwa nini hii ni ghali mara tatu?”', 'Origine, qualité et garantie s’affichent côte à côte. | Origin, quality and warranty appear side by side. | Asili, ubora na dhamana huonekana pamoja.'],
        ['« Elle est en stock, mais où ? » | “It’s in stock, but where?” | “Ipo stoo, lakini wapi?”', 'Allée, travée, casier : chaque pièce a son adresse. | Aisle, bay, bin: every part has its address. | Njia, sehemu, kisanduku: kila kipuri kina anwani.'],
        ['« Mets ça sur le compte du garage. » | “Put it on the garage’s account.” | “Weka kwenye akaunti ya karakana.”', 'Prix négocié, plafond et solde sont lus avant de dire oui. | Negotiated price, limit and balance are read before saying yes. | Bei, kikomo na salio husomwa kabla ya kukubali.'],
      ]),
      audiences('Qui pousse votre porte ? | Who walks through your door? | Nani anaingia dukani kwako?', null, [
        it('L’automobiliste | The driver | Dereva', 'Il connaît sa voiture, pas la pièce. | Knows the car, not the part. | Anajua gari, si kipuri.', { link: go('page:fitment', 'L’aider à trouver | Help them find it | Msaidie kupata') }),
        it('Le mécanicien | The mechanic | Fundi', 'Il connaît la pièce et n’a pas le temps. | Knows the part and has no time. | Anajua kipuri na hana muda.', { link: go('page:garages', 'Servir un garage | Serve a garage | Hudumia karakana') }),
        it('Le connaisseur | The enthusiast | Mjuzi', 'Il vient pour une référence précise. | Comes for one exact reference. | Anakuja kwa rejea moja maalumu.', { link: go('page:references', 'Lire les références | Read references | Soma rejea') }),
      ], SURFACE),
      benefits('valeur', 'Le métier, en plus sûr | The trade, made safer | Kazi, kwa uhakika zaidi', null, [
        it('Moins de retours | Fewer returns | Marejesho machache', 'On vérifie quand il est encore temps. | You check while there is still time. | Unakagua wakati bado upo.'),
        it('Des étagères vivantes | Shelves that move | Rafu zinazouza', 'Ce qui dort se voit, ce qui manque aussi. | What sleeps shows, and what is missing too. | Kilicholala huonekana, na kinachokosekana pia.'),
        it('Des garages fidèles | Loyal garages | Karakana waaminifu', 'Réponse rapide, prix clair, livraison tenue. | Quick answer, clear price, delivery kept. | Jibu la haraka, bei wazi, mizigo kwa wakati.'),
        it('Un savoir partagé | Shared knowledge | Ujuzi wa pamoja', 'L’expérience ne part plus à la retraite. | Experience no longer retires. | Uzoefu haustaafu tena.'),
      ]),
      cta('Donnez-nous un véhicule, cherchons ensemble | Give us a vehicle, let’s search together | Tupe gari, tutafute pamoja'),
    ]),
  ...sheetsOf(NAME, m, {
    shops: { title: 'Magasins | Stores | Maduka', order: 10, seo: 'Auto, moto, poids lourds et engins | Cars, motorcycles, trucks | Magari, pikipiki, malori',
      description: 'Pièces auto, spécialistes d’un système, poids lourds, motos, engins, centres multimarques et importateurs. | Car parts, one-system specialists, trucks, motorcycles, machinery, multi-brand centres and importers. | Vipuri vya magari, malori, pikipiki, mitambo na waagizaji.', media: 'allees',
      hero: ['Six spécialités | Six specialities | Utaalamu sita', 'Tout ce qui roule finit par vous appeler | Everything that rolls ends up calling you | Kila kinachotembea hatimaye hukupigia', 'Deux-roues ou trente-huit tonnes : la règle reste de ne pas se tromper. | Two wheels or thirty-eight tonnes: the rule is still not to get it wrong. | Magurudumu mawili au tani thelathini na nane: usikosee.'],
      body: [lists('specialites', 'Votre spécialité | Your speciality | Utaalamu wako', null, D.SHOPS), table('profils', 'Votre défi principal | Your main challenge | Changamoto yako kuu', null, ['Profil | Profile | Wasifu', 'Besoin | Need | Hitaji'], D.PROFILES, SURFACE)],
      cta: 'Quels véhicules servez-vous ? | Which vehicles do you serve? | Unahudumia magari gani?' },
    fitment: { title: 'Compatibilités | Fitment | Ulinganifu', order: 11, seo: 'Compatibilité pièce et véhicule | Part and vehicle fitment | Ulinganifu wa kipuri na gari',
      description: 'Recherche par véhicule, référence, pièce ou VIN, avec un niveau de certitude affiché avant la vente. | Search by vehicle, reference, part or VIN, with a certainty level shown before the sale. | Utafutaji kwa gari, rejea, kipuri au VIN, na kiwango cha uhakika.', media: 'cheffe',
      hero: ['Compatibilité | Fitment | Ulinganifu', 'Sept questions, une pièce qui se monte | Seven questions, one part that fits | Maswali saba, kipuri kinachoingia', 'Entre « ça ressemble » et « ça va », il y a tout votre métier. | Between “looks like it” and “fits” lies your whole trade. | Kati ya “inafanana” na “inaingia” ndipo kazi yako ilipo.'],
      body: [flow('vehicule', 'Du constructeur à la pièce | From make to part | Kutoka mtengenezaji hadi kipuri', 'Chaque réponse écarte cent mauvaises pièces. | Each answer rules out a hundred wrong parts. | Kila jibu huondoa vipuri mia visivyofaa.', D.VEHICLE, { layout: 'TIMELINE' }), lists('recherche', 'Quatre portes d’entrée | Four ways in | Njia nne za kuingia', null, D.SEARCH, SURFACE), table('certitude', 'Dire ce que l’on sait vraiment | Saying what is really known | Kusema kinachojulikana kweli', null, ['Niveau | Level | Kiwango', 'Ce que cela veut dire | What it means | Maana yake', 'Le bon réflexe | The right move | Hatua sahihi'], D.CERTAINTY), notice('Un numéro de châssis affine la recherche ; il ne garantit pas à lui seul la compatibilité de chaque pièce. En cas de doute, la vérification physique reste la règle. | A chassis number narrows the search; it does not alone guarantee that every part fits. When in doubt, a physical check remains the rule. | Namba ya chasisi husaidia utafutaji; haihakikishi ulinganifu pekee. Ukiwa na shaka, kagua kipuri chenyewe.', 'Le bon usage du numéro de châssis | Using the chassis number well | Kutumia namba ya chasisi vizuri')],
      cta: 'Testez avec votre cas le plus difficile | Test with your hardest case | Jaribu na hali yako ngumu zaidi' },
    references: { title: 'Références et qualité | References and quality | Rejea na ubora', order: 12, seo: 'Références croisées et qualité | Cross-references and quality | Rejea za mbadala na ubora',
      description: 'Références constructeur, fabricant, fournisseur et internes, équivalences et sept niveaux de qualité. | Vehicle maker, part maker, supplier and internal references, equivalents and seven quality levels. | Rejea za mtengenezaji, msambazaji na za ndani, mbadala na viwango saba.', media: 'controle',
      hero: ['Références | References | Rejea', 'Un nom ne suffit jamais. Trois, parfois. | One name is never enough. Three, sometimes. | Jina moja halitoshi. Matatu, wakati mwingine.', 'Les bons liens entre références valent plus qu’une étagère pleine. | Good links between references are worth more than a full shelf. | Viungo vizuri kati ya rejea vina thamani kuliko rafu iliyojaa.'],
      body: [lists('familles', 'Trois familles de numéros | Three families of numbers | Aina tatu za namba', null, D.REFERENCES, { layout: 'COLUMNS' }), table('qualite', 'Sept qualités, aucune confusion | Seven quality levels, no confusion | Viwango saba, bila kuchanganya', 'Le client choisit en connaissance de cause. | The customer chooses knowingly. | Mteja huchagua akijua.', ['Niveau | Level | Kiwango', 'Ce que l’on précise | What is stated | Kinachoelezwa'], D.QUALITY, SURFACE), flow('referencer', 'Créer une référence propre | Creating a clean reference | Kuunda rejea safi', 'Dix minutes aujourd’hui, dix ans de tranquillité. | Ten minutes today, ten years of peace. | Dakika kumi leo, miaka kumi ya utulivu.', D.REFERENCING)],
      cta: 'Nettoyons votre catalogue | Let’s clean up your catalogue | Tusafishe orodha yako' },
    garages: { title: 'Garages | Garages | Karakana', order: 15, seo: 'Garages, devis, crédit et urgences | Garages, quotes, credit, urgent orders | Karakana, makadirio na mkopo',
      description: 'Comptes garages, tarifs négociés, devis, crédit, livraison à l’atelier et commandes urgentes. | Garage accounts, negotiated rates, quotes, credit, workshop delivery and urgent orders. | Akaunti za karakana, bei, makadirio, mkopo, mizigo na dharura.', media: 'technicien',
      hero: ['Professionnels | Professionals | Wataalamu', 'Le véhicule est sur le pont. Répondez vite. | The vehicle is on the lift. Answer fast. | Gari liko juu ya jeki. Jibu haraka.', 'Un garage choisit celui qui rappelle avec un prix, une date et la bonne pièce. | A garage picks whoever calls back with a price, a date and the right part. | Karakana huchagua anayerudi na bei, tarehe na kipuri sahihi.'],
      body: [lists('relation', 'Un compte qui travaille | An account that works | Akaunti inayofanya kazi', null, D.GARAGE, { layout: 'COLUMNS' }), flow('commande', 'La commande d’un garage | A garage’s order | Oda ya karakana', 'Neuf étapes, un seul interlocuteur. | Nine steps, a single contact. | Hatua tisa, mtu mmoja wa mawasiliano.', D.PROFESSIONAL, { ...SURFACE, layout: 'TIMELINE' }), flow('urgence', 'Quand c’est urgent | When it’s urgent | Inapokuwa dharura', 'Six gestes pour remettre un véhicule sur la route. | Six moves to put a vehicle back on the road. | Hatua sita za kurudisha gari barabarani.', D.URGENT)],
      cta: 'Invitez votre meilleur garage | Bring your best garage | Mwalike karakana wako bora' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Catalogue par système, fournisseurs, importation, casiers, kits, comptoir, devis, livraison, prix, retours, finance et audit. | Catalogue by system, suppliers, imports, bins, kits, counter, quotes, delivery, prices, returns, finance and audit. | Orodha, wasambazaji, uagizaji, visanduku, kaunta, mizigo, bei, fedha.', media: 'entrepot',
      hero: ['Quinze domaines | Fifteen domains | Maeneo kumi na tano', 'Un moteur bien réglé, du quai au comptoir | A well-tuned engine, from dock to counter | Injini iliyopangwa vizuri, kutoka mapokezi hadi kaunta', 'Chaque pièce du système fait tourner la suivante. | Every part of the system turns the next. | Kila sehemu ya mfumo huzungusha inayofuata.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'ACCORDION' : 'CARDS' })),
      cta: 'Ouvrons le capot | Let’s open the bonnet | Tufungue boneti' },
    workflows: { seo: 'Comptoir, achats et retours | Counter, purchasing, returns | Kaunta, ununuzi, marejesho', description: 'Vendre au comptoir, approvisionner, traiter un retour et neuf situations délicates. | Sell at the counter, supply, handle a return and nine delicate situations. | Kuuza kaunta, kununua, kupokea marejesho na hali tisa.', media: 'magasinier',
      hero: ['Parcours | Workflows | Michakato', 'Vite, oui. Au hasard, jamais. | Fast, yes. At random, never. | Haraka, ndiyo. Kwa kubahatisha, kamwe.', 'La file du samedi matin est le meilleur test. | The Saturday morning queue is the best test. | Foleni ya Jumamosi asubuhi ndiyo jaribio bora.', { secondaryLink: go('page:garages', 'Voir la commande garage | See the garage order | Ona oda ya karakana') }],
      body: [
        flow('comptoir', 'Vendre au comptoir | Selling at the counter | Kuuza kaunta', 'Neuf étapes qui tiennent en cinq minutes. | Nine steps that fit in five minutes. | Hatua tisa ndani ya dakika tano.', D.COUNTER, { layout: 'TIMELINE' }),
        flow('approvisionner', 'Remplir les casiers | Filling the bins | Kujaza visanduku', 'Le comptoir sait déjà ce qu’il faut acheter. | The counter already knows what to buy. | Kaunta tayari inajua cha kununua.', D.SUPPLY, SURFACE),
        flow('retour', 'Reprendre une pièce | Taking a part back | Kupokea kipuri', 'Juste avec le client, exigeant avec la cause. | Fair to the customer, demanding about the cause. | Haki kwa mteja, makini kwa chanzo.', D.RETURN),
        table('exceptions', 'Neuf cas délicats | Nine delicate cases | Hali tisa ngumu', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS, SURFACE),
      ],
      cta: 'Rejouons votre samedi | Let’s replay your Saturday | Turudie Jumamosi yako' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Sept tableaux de bord et quatorze indicateurs : demande servie, compatibilité, stock dormant, garages et retours. | Seven dashboards and fourteen indicators: fill rate, fitment, dead stock, garages and returns. | Dashibodi saba na viashiria kumi na vinne.', media: 'comptes',
      hero: ['Tableau de bord | Dashboard | Dashibodi', 'Les voyants qui comptent, et eux seuls | The warning lights that matter, only those | Taa muhimu tu', 'Une étagère pleine rassure. Un indicateur juste protège. | A full shelf reassures. A sound indicator protects. | Rafu iliyojaa hutuliza. Kiashiria sahihi hulinda.'],
      body: [lists('tableaux', 'Sept tableaux de bord | Seven dashboards | Dashibodi saba', null, D.DASHBOARDS), table('indicateurs', 'Quatorze indicateurs | Fourteen indicators | Viashiria kumi na vinne', 'Par référence, véhicule, marque, magasin, garage ou fournisseur, selon les droits. | By reference, vehicle, brand, store, garage or supplier, depending on rights. | Kwa rejea, gari, chapa, duka, karakana au msambazaji, kulingana na haki.', ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Quel voyant clignote chez vous ? | Which light is flashing in your shop? | Taa gani inawaka kwako?' },
    roles: { seo: 'Vendeur, magasinier, acheteur | Seller, stock keeper, buyer | Muuzaji, mtunza stoo, mnunuzi', description: 'Direction, comptoir, caisse, magasin, achats, garages, livraison et contrôle. | Management, counter, till, stores, purchasing, garages, delivery and control. | Uongozi, kaunta, stoo, ununuzi, karakana, uwasilishaji na udhibiti.', media: 'responsable',
      hero: ['Huit postes | Eight positions | Nafasi nane', 'Le savoir du plus ancien, au service du plus jeune | The veteran’s knowledge, serving the newcomer | Ujuzi wa mzoefu, kwa mgeni', 'Un vendeur débutant trouve la bonne pièce. L’expert garde les cas difficiles. | A beginner finds the right part. The expert keeps the hard cases. | Anayeanza hupata kipuri. Mtaalamu hubaki na hali ngumu.'],
      body: [lists('postes', 'Chacun à son poste | Everyone in position | Kila mtu mahali pake', null, D.ROLES)],
      cta: 'Réunissez comptoir et réserve | Bring counter and storeroom together | Kutanisha kaunta na stoo' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Sept espaces de travail et sept applications mobiles : comptoir, casiers, garages, livraison, direction et clients. | Seven workspaces and seven mobile apps: counter, bins, garages, delivery, management and customers. | Maeneo saba ya kazi na programu saba za simu.', media: 'cliente',
      hero: ['Quatorze applications | Fourteen applications | Programu kumi na nne', 'L’outil adapté, comme à l’atelier | The right tool, just like in the workshop | Zana inayofaa, kama karakana', 'Une connexion instable ne bloque ni le scan ni l’inventaire ; tout se synchronise ensuite. | An unstable connection blocks neither scanning nor counting; everything synchronises later. | Mtandao dhaifu hauzuii skani wala hesabu; husawazishwa baadaye.'],
      body: [lists('applications', 'Au magasin et en ligne | In store and online | Dukani na mtandaoni', null, D.APPLICATIONS), lists('mobile', 'Dans l’allée, chez le garage, sur la route | In the aisle, at the garage, on the road | Njiani, karakana, barabarani', null, D.MOBILE, { tone: 'SURFACE', layout: 'COLUMNS' })],
      cta: 'Scannons un casier | Let’s scan a bin | Tuskani kisanduku' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Compatibilité, demande, réassort, stock, prix, fournisseurs, garages et direction, avec douze automatisations. | Fitment, demand, replenishment, stock, prices, suppliers, garages and management, with twelve automations. | Ulinganifu, mahitaji, hifadhi, bei, wasambazaji na otomatiki kumi na mbili.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Écouter ce que demandent les voitures | Listen to what the cars are asking for | Sikiliza magari yanahitaji nini', 'La pièce que l’on ne trouve pas chez vous est une vente ailleurs. | The part not found in your shop is a sale elsewhere. | Kipuri kisichopatikana kwako ni mauzo kwingine.'],
      body: [lists('analyses', 'Huit analyses | Eight analyses | Uchambuzi nane', null, D.INTELLIGENCE), lists('copilote', 'Trois moments pour demander | Three moments to ask | Nyakati tatu za kuuliza', null, D.COPILOT, { tone: 'SURFACE', layout: 'COLUMNS' }), table('regles', 'Douze automatisations | Twelve automations | Otomatiki kumi na mbili', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Une suggestion de compatibilité s’accompagne de son niveau de certitude. Le vendeur confirme, surtout pour les organes de sécurité. | A fitment suggestion comes with its certainty level. The seller confirms, above all for safety parts. | Pendekezo la ulinganifu lina kiwango cha uhakika. Muuzaji huthibitisha, hasa kwa vipuri vya usalama.')],
      cta: 'Quelle pièce vous manque ? | Which part are you missing? | Kipuri gani kinakosekana?' },
    'multi-site': { seo: 'Magasins, garages et importation | Stores, garages and imports | Maduka, karakana na uagizaji', description: 'Du comptoir de quartier à l’importateur : garages, transferts, stock partagé, plateforme et revendeurs. | From neighbourhood counter to importer: garages, transfers, shared stock, platform and resellers. | Kutoka kaunta ya mtaani hadi mwagizaji.', media: 'terrain',
      hero: ['Quatre vitesses | Four gears | Gia nne', 'Passez la suivante quand vous êtes prêt | Shift up when you’re ready | Panda gia ukiwa tayari', 'Un référentiel solide supporte le deuxième magasin, puis le dixième. | A solid reference base carries the second store, then the tenth. | Rejista imara hubeba duka la pili, kisha la kumi.'],
      body: [lists('echelles', 'Votre rythme | Your pace | Kasi yako', null, D.GROWTH), table('gouvernance', 'Qui décide de quoi | Who decides what | Nani anaamua nini', null, ['Sujet | Subject | Mada', 'Décision | Decision | Uamuzi'], D.GOVERNANCE, SURFACE)],
      cta: 'Où ouvrez-vous ensuite ? | Where do you open next? | Unafungua wapi baadaye?' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, du petit magasin au réseau d’importation. | Lite, Professional, Business / Advanced and Enterprise, from small shop to import network. | Lite, Professional, Business / Advanced na Enterprise.', media: 'projet',
      hero: ['Quatre offres | Four offers | Ofa nne', 'Compatible avec votre magasin | Compatible with your store | Inalingana na duka lako', 'Même exigence que pour une pièce : elle doit être faite pour vous. | The same standard as for a part: it has to fit you. | Kama kipuri: lazima ikufae.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Les quatre niveaux | The four levels | Viwango vinne', null, D.OFFERS), drivers([PRICE_DRIVERS[0], it('Votre catalogue | Your catalogue | Orodha yako', 'Références, véhicules et mouvements. | References, vehicles and movements. | Rejea, magari na mienendo.'), PRICE_DRIVERS[2], it('Vos capacités | Your capabilities | Uwezo wako', 'Garages, vente en ligne, importation, intelligence, accompagnement. | Garages, online sales, imports, intelligence, support. | Karakana, mauzo mtandaoni, uagizaji, intelligence, msaada.')])],
      cta: 'Trouvons votre référence | Let’s find your reference | Tutafute rejea yako' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Références nettoyées, véhicules reliés, casiers étiquetés, garages repris, formation et démarrage. | References cleaned, vehicles linked, bins labelled, garages brought in, training and start. | Rejea kusafishwa, magari kuunganishwa, visanduku, karakana na mafunzo.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'Contact, démarrage, première vente | Ignition, start, first sale | Washa, anza, mauzo ya kwanza', 'Nous commençons par vos cent références les plus demandées. | We start with your hundred most requested references. | Tunaanza na rejea mia zinazoulizwa zaidi.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes | Eight steps | Hatua nane', 'Le comptoir reste ouvert pendant les travaux. | The counter stays open during the work. | Kaunta hubaki wazi wakati wa kazi.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Mettons le contact | Let’s turn the key | Tuwashe' },
  }),
});
