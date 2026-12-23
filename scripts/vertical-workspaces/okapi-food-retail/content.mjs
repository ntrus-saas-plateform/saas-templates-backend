/**
 * Okapi Food Retail: every public page of the product, from its product file.
 * No price, figure, customer, certification or food-safety claim is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, s, sheetsOf, showcase, SURFACE, t, table } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'FOOD_RETAIL';
export const SLUG = 'okapi-food-retail';
export const MEDIA = photos('legumes', 'marche', 'vrac', 'recolte', 'grandesurface', 'clientele', 'caisse', 'comptes', 'commercante', 'equipe', 'analyse', 'groupe', 'projet', 'solutions', 'cliente');

const NAME = 'Okapi Food Retail';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('Le frais n’attend pas. Vous non plus. | Fresh food does not wait. Neither do you. | Vyakula safi havisubiri. Wewe pia.'),
  summary: t('La gestion des commerces alimentaires : produits frais, boucherie, poisson, laitages, surgelés, vrac, pesée, dates, lots, préparations, pertes, qualité et caisse. | Management for food shops: fresh produce, butchery, fish, dairy, frozen, bulk, weighing, dates, batches, preparations, waste, quality and till. | Usimamizi wa maduka ya vyakula: matunda, nyama, samaki, maziwa, zilizogandishwa, wingi, kupima, tarehe, makundi, maandalizi, upotevu, ubora na kaunta.'),
  palette: { canvas: '#fffdfa', surface: '#fbefe6', ink: '#2a1512', primary: '#b3321f', onPrimary: '#ffffff', accent: '#a9cf4f' },
  typography: 'EDITORIAL',
  corners: 'ROUND',
  pattern: 'WAVES',
  logoMediaId: null,
  coverMediaId: m.legumes,
});

const OPENINGS = {
  shops: ['grandesurface', 'IMMERSIVE_HERO'],
  freshness: ['marche', 'IMMERSIVE_HERO'],
  traceability: ['recolte', 'IMMERSIVE_HERO'],
  features: ['vrac', 'IMMERSIVE_HERO'],
  workflows: ['clientele', 'IMMERSIVE_HERO'],
  management: ['comptes'],
  roles: ['commercante'],
  applications: ['caisse'],
  intelligence: ['analyse'],
  'multi-site': ['groupe', 'IMMERSIVE_HERO'],
  offers: ['projet'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Commerces alimentaires et produits frais | ${NAME} — Food shops and fresh produce | ${NAME} — Maduka ya vyakula na bidhaa safi`,
    'Primeur, boucherie, poissonnerie, crémerie, surgelés et vrac : pesée, dates, lots, découpe, pertes et caisse. | Greengrocer, butcher, fishmonger, dairy, frozen and bulk: weighing, dates, batches, cutting, waste and till. | Mboga, nyama, samaki, maziwa na bidhaa za wingi: kupima, tarehe, makundi, upotevu na kaunta.', m.legumes, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Commerces alimentaires et métiers du frais | Food shops and fresh trades | Maduka ya vyakula na bidhaa safi'),
        title: t('Vendre aujourd’hui ce qui est bon aujourd’hui | Sell today what is good today | Uza leo kilicho kizuri leo'),
        lead: t('Une tomate, une côte de bœuf et un sac de riz n’ont ni la même horloge ni la même balance. Okapi Food Retail connaît les trois. | A tomato, a rib of beef and a sack of rice share neither clock nor scale. Okapi Food Retail knows all three. | Nyanya, nyama na gunia la mchele havina saa wala mizani sawa. Okapi Food Retail inazijua zote.'),
        media: m.legumes, primaryLink: DEMO,
        secondaryLink: go('page:freshness', 'Suivre la fraîcheur | Follow freshness | Fuatilia usafi'),
      }, { spacing: 'SPACIOUS' }),
      showcase('horloge', 'L’horloge du frais | The fresh clock | Saa ya bidhaa safi', [
        it('5 h, l’arrivage | 5 am, the arrival | Saa 11 alfajiri, mzigo', 'On pèse, on sent, on refuse s’il le faut. Le prix du jour se fixe ici. | Weigh, smell, refuse if needed. The day’s price is set here. | Pima, nusa, kataa ikibidi. Bei ya siku huwekwa hapa.', { media: m.recolte }),
        it('10 h, l’étal | 10 am, the stall | Saa 4 asubuhi, meza', 'Le plus ancien devant, le plus beau au-dessus. | Oldest in front, best on top. | Ya zamani mbele, nzuri juu.', { media: m.marche }),
        it('18 h, le dernier choix | 6 pm, the last choice | Saa 12 jioni, uamuzi wa mwisho', 'Démarquer, transformer ou garder au froid : on décide avant de jeter. | Mark down, transform or keep cold: decide before throwing away. | Punguza bei, andaa au hifadhi: amua kabla ya kutupa.', { media: m.vrac }),
      ]),
      challenges('Ce que le métier nous apprend | What the trade teaches us | Tunachojifunza kwenye kazi', [
        ['« Je gagne bien sur les fruits, et je perds tout au tri. » | “I earn well on fruit, then lose it all in sorting.” | “Napata faida kwa matunda, kisha napoteza kwenye uchambuzi.”', 'La marge s’affiche une fois les pertes déduites, produit par produit. | Margin shows after waste, product by product. | Faida huonekana baada ya upotevu, bidhaa kwa bidhaa.'],
        ['« Le sac pesait vingt-trois kilos, pas vingt-cinq. » | “The sack weighed twenty-three kilos, not twenty-five.” | “Gunia lilikuwa kilo ishirini na tatu, si ishirini na tano.”', 'Le poids réel entre en stock, et la facture le suit. | The real weight goes into stock, and the invoice follows. | Uzito halisi huingia stoo, na ankara hufuata.'],
        ['« Combien me revient vraiment ce filet ? » | “What does this fillet really cost me?” | “Minofu hii inanigharimu kiasi gani kweli?”', 'Le coût de la carcasse se répartit entre morceaux et parures. | The carcass’s cost is spread over cuts and trimmings. | Gharama ya mzoga hugawanywa kwa vipande na mabaki.'],
        ['« Personne n’a vu que la date était passée. » | “Nobody saw the date had passed.” | “Hakuna aliyeona tarehe imepita.”', 'Le rayon est prévenu avant, la caisse bloque après. | The department is told before, the till blocks after. | Rafu hujulishwa kabla, kaunta huzuia baada.'],
        ['« Le congélateur a lâché cette nuit. » | “The freezer failed last night.” | “Friza iliharibika usiku.”', 'Les lots concernés sont connus et isolés, sans deviner. | The batches concerned are known and isolated, no guessing. | Makundi husika hujulikana na kutengwa.'],
        ['« Un client demande d’où vient ce poisson. » | “A customer asks where this fish is from.” | “Mteja anauliza samaki huyu ametoka wapi.”', 'L’origine, l’arrivage et le fournisseur tiennent sur un écran. | Origin, arrival and supplier fit on one screen. | Asili, kufika na msambazaji viko kwenye skrini moja.'],
      ]),
      audiences('Votre métier | Your trade | Kazi yako', null, [
        it('Le frais | Fresh food | Bidhaa safi', 'Primeur, boucher, poissonnier, crémier. | Greengrocer, butcher, fishmonger, dairy. | Mboga, nyama, samaki, maziwa.', { link: go('page:freshness', 'Entrer dans le frais | Step into fresh | Ingia kwenye safi') }),
        it('L’épicerie et le vrac | Grocery and bulk | Vyakula na wingi', 'Du sachet au sac de cinquante kilos. | From sachet to fifty-kilo sack. | Kutoka pakiti hadi gunia la kilo hamsini.', { link: go('page:shops', 'Trouver mon commerce | Find my shop | Tafuta duka langu') }),
        it('Plusieurs rayons | Several departments | Rafu kadhaa', 'Des métiers différents, une seule caisse. | Different trades, a single till. | Kazi tofauti, kaunta moja.', { link: go('page:multi-site', 'Voir l’évolution | See the growth | Ona ukuaji') }),
      ], SURFACE),
      benefits('valeur', 'Ce qui change dans la semaine | What changes within the week | Kinachobadilika ndani ya wiki', null, [
        it('Moins de poubelle | Less in the bin | Taka chache', 'On agit pendant que le produit est encore bon. | You act while the product is still good. | Unachukua hatua bidhaa ikiwa bado nzuri.'),
        it('Plus de justesse | More accuracy | Usahihi zaidi', 'Le gramme pesé est le gramme compté. | The gram weighed is the gram counted. | Gramu iliyopimwa ndiyo iliyohesabiwa.'),
        it('Des réponses | Answers | Majibu', 'D’où vient ce lot, où est-il allé. | Where this batch came from, where it went. | Kundi lilitoka wapi, lilienda wapi.'),
        it('Une vraie marge | A real margin | Faida halisi', 'Celle qui reste quand le rideau tombe. | The one left when the shutter closes. | Inayobaki duka likifungwa.'),
      ]),
      cta('Venez avec votre produit le plus fragile | Bring your most delicate product | Njoo na bidhaa yako dhaifu zaidi'),
    ]),
  ...sheetsOf(NAME, m, {
    shops: { title: 'Commerces | Shops | Maduka', order: 10, seo: 'Primeur, boucherie, poisson, vrac, épicerie | Greengrocer, butcher, fish, bulk | Mboga, nyama, samaki, wingi',
      description: 'Dix commerces alimentaires et les règles propres à chaque famille de produits. | Ten food shops and the rules specific to each product family. | Maduka kumi ya vyakula na kanuni za kila aina ya bidhaa.', media: 'grandesurface',
      hero: ['Dix commerces | Ten shops | Maduka kumi', 'Le poissonnier se lève avant l’épicier | The fishmonger rises before the grocer | Muuza samaki huamka kabla ya muuza duka', 'Même clientèle, mais pas le même produit, ni la même urgence. | Same customers, but not the same product or urgency. | Wateja walewale, bidhaa na haraka tofauti.'],
      body: [lists('commerces', 'Reconnaissez votre étal | Recognise your stall | Tambua meza yako', null, D.SHOPS), table('regles', 'À chaque famille sa règle | A rule for each family | Kanuni kwa kila aina', null, ['Famille | Family | Aina', 'Ce que l’on suit | What is tracked | Kinachofuatiliwa', 'Ce que l’on fait | What is done | Kinachofanyika'], D.RULEBOOK, SURFACE), notice('Votre activité principale est l’épicerie de quartier ou la grande surface ? Okapi Grocery et Okapi Supermarket sont conçus pour ces formats. | Is your main business the neighbourhood grocery or the large store? Okapi Grocery and Okapi Supermarket are designed for those formats. | Biashara yako kuu ni duka la mtaani au supermarket? Okapi Grocery na Okapi Supermarket zimeundwa kwa hizo.', 'Un autre format ? | Another format? | Muundo mwingine?')],
      cta: 'Que vendez-vous de plus fragile ? | What is your most delicate product? | Bidhaa gani ni dhaifu zaidi?' },
    freshness: { title: 'Fraîcheur | Freshness | Usafi', order: 12, seo: 'Fraîcheur, dates et découpe | Freshness, dates and cutting | Usafi, tarehe na ukataji',
      description: 'Réception du frais, dates courtes, démarque, vente au poids et rendement de découpe. | Fresh receiving, short dates, markdown, sale by weight and cutting yield. | Mapokezi, tarehe fupi, punguzo, kuuza kwa uzito na mavuno ya kukata.', media: 'marche',
      hero: ['Fraîcheur | Freshness | Usafi', 'Chaque heure compte, alors comptons-les | Every hour counts, so let’s count them | Kila saa ina thamani, basi tuzihesabu', 'Le frais se gagne à la réception, se garde au froid et se décide avant le soir. | Fresh is won at receiving, kept in the cold and decided before evening. | Usafi hushindwa mapokezi, huhifadhiwa kwenye baridi, huamuliwa kabla ya jioni.'],
      body: [lists('journee', 'Trois rendez-vous par jour | Three appointments a day | Miadi mitatu kwa siku', null, D.FRESH, { layout: 'COLUMNS' }), flow('recevoir', 'Recevoir du frais | Receiving fresh goods | Kupokea bidhaa safi', 'Deux minutes à la porte évitent une perte en rayon. | Two minutes at the door avoid a loss on the shelf. | Dakika mbili mlangoni huzuia hasara rafuni.', D.RECEIVING, SURFACE), flow('dates', 'Quand la date approche | When the date approaches | Tarehe inapokaribia', 'Huit gestes pour vendre à temps, ou retirer sans hésiter. | Eight actions to sell in time, or withdraw without hesitation. | Hatua nane za kuuza kwa wakati au kuondoa.', D.NEAR, { layout: 'TIMELINE' }), flow('decoupe', 'De la carcasse au comptoir | From carcass to counter | Kutoka mzoga hadi kaunta', 'Le rendement n’est plus une impression. | Yield is no longer a feeling. | Mavuno si hisia tena.', D.CUTTING, SURFACE)],
      cta: 'Suivons un arrivage ensemble | Let’s follow an arrival together | Tufuate mzigo mmoja pamoja' },
    traceability: { title: 'Traçabilité | Traceability | Ufuatiliaji', order: 15, seo: 'Origine, lots, qualité et rappels | Origin, batches, quality and recalls | Asili, makundi, ubora na marejesho',
      description: 'Origine, transformations, ventes et rappels par lot, avec blocage et quarantaine en cas d’incident. | Origin, transformations, sales and recalls by batch, with blocking and quarantine in an incident. | Asili, maandalizi, mauzo na marejesho kwa kundi, na karantini.', media: 'recolte',
      hero: ['Traçabilité | Traceability | Ufuatiliaji', 'Du champ à l’assiette, sans page arrachée | From field to plate, no page torn out | Kutoka shamba hadi sahani, bila ukurasa kukosekana', 'Vos clients posent de bonnes questions. Ayez de bonnes réponses. | Your customers ask good questions. Have good answers. | Wateja wako huuliza maswali mazuri. Kuwa na majibu mazuri.'],
      body: [lists('fil', 'Le fil d’un lot | The thread of a batch | Uzi wa kundi', null, D.TRACE, { layout: 'COLUMNS' }), flow('incident', 'Quand un doute apparaît | When a doubt appears | Shaka inapojitokeza', 'On bloque d’abord. On comprend ensuite. | Block first. Understand next. | Zuia kwanza. Elewa baadaye.', D.INCIDENT, { ...SURFACE, layout: 'TIMELINE' }), notice('Okapi soutient vos contrôles et votre démarche d’analyse des risques ; il ne délivre aucune certification sanitaire. Les obligations de votre pays restent la référence, et la décision finale appartient à une personne habilitée. | Okapi supports your checks and your hazard-analysis approach; it issues no health certification. Your country’s obligations remain the reference, and the final decision belongs to an authorised person. | Okapi husaidia ukaguzi wako; haitoi cheti cha afya. Sheria za nchi yako ndizo rejea, na uamuzi wa mwisho ni wa mtu mwenye mamlaka.', 'Ce que fait Okapi, et ce qu’il ne fait pas | What Okapi does, and does not do | Okapi hufanya nini, na haifanyi nini')],
      cta: 'Remontons un lot jusqu’au producteur | Let’s trace a batch to its producer | Tufuate kundi hadi kwa mzalishaji' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Référentiel, assortiment, prix, fournisseurs, froid, découpe, préparations, pertes, balance, commandes, qualité et finance. | Master data, range, prices, suppliers, cold storage, cutting, preparations, waste, scale, orders, quality, finance. | Rejista, bei, wasambazaji, baridi, maandalizi, upotevu, mizani, oda, ubora, fedha.', media: 'vrac',
      hero: ['Tout le magasin | The whole shop | Duka zima', 'Du sac de cinquante kilos à la pincée d’épices | From the fifty-kilo sack to a pinch of spice | Kutoka gunia la kilo hamsini hadi kiungo kidogo', 'L’alimentaire se pèse, se coupe, se périme. L’outil devait le savoir. | Food is weighed, cut, and expires. The tool had to know that. | Vyakula hupimwa, hukatwa, huisha. Zana ilipaswa kujua.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: i % 2 ? 'ACCORDION' : 'CARDS' })),
      cta: 'Faites le tour avec nous | Take the tour with us | Tembea nasi' },
    workflows: { seo: 'Parcours métier | Workflows | Michakato', description: 'Approvisionner, vendre au poids, livrer du frais et traiter neuf imprévus alimentaires. | Supply, sell by weight, deliver fresh goods and handle nine food surprises. | Kuleta bidhaa, kuuza kwa uzito, kuwasilisha na dharura tisa.', media: 'clientele',
      hero: ['Au quotidien | Day to day | Kila siku', 'Trois gestes sûrs avant la cohue de midi | Three sure moves before the midday rush | Hatua tatu za uhakika kabla ya msongamano', 'Commander, peser, livrer : le quotidien, sans calcul de tête. | Order, weigh, deliver: daily work, no mental arithmetic. | Agiza, pima, wasilisha: kila siku, bila hesabu kichwani.', { secondaryLink: go('page:freshness', 'Voir le parcours du frais | See the fresh journey | Ona safari ya safi') }],
      body: [
        flow('approvisionner', 'Commander juste assez | Ordering just enough | Kuagiza kiasi sahihi', 'Le stock le plus frais est celui de demain matin. | The freshest stock is tomorrow morning’s. | Hifadhi safi zaidi ni ya kesho asubuhi.', D.SUPPLY),
        flow('peser', 'Vendre au poids | Selling by weight | Kuuza kwa uzito', 'Six gestes, une confiance. | Six moves, one trust. | Hatua sita, uaminifu mmoja.', D.WEIGHED, SURFACE),
        flow('livrer', 'Livrer du frais | Delivering fresh | Kuwasilisha bidhaa safi', 'L’ordre de préparation protège le produit. | The order of preparation protects the product. | Mpangilio wa maandalizi hulinda bidhaa.', D.DELIVERY),
        table('exceptions', 'Neuf mauvais matins | Nine bad mornings | Asubuhi tisa mbaya', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS, SURFACE),
      ],
      cta: 'Pesons, encaissons, regardons | Weigh, charge, watch | Pima, pokea, tazama' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Sept tableaux de bord et quatorze indicateurs : fraîcheur, pertes, rendement, contrôles et marge par rayon. | Seven dashboards and fourteen indicators: freshness, waste, yield, checks and margin by department. | Dashibodi saba na viashiria kumi na vinne.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Ce que la balance ne dit pas | What the scale does not say | Kisichosemwa na mizani', 'Un rayon peut être plein, beau, et vous coûter de l’argent. | A department can be full, beautiful and cost you money. | Rafu inaweza kujaa, kupendeza, na kukugharimu.'],
      body: [lists('tableaux', 'Sept tableaux de bord | Seven dashboards | Dashibodi saba', null, D.DASHBOARDS), table('indicateurs', 'Quatorze indicateurs | Fourteen indicators | Viashiria kumi na vinne', 'Par rayon, produit, lot, fournisseur ou magasin, selon les droits. | By department, product, batch, supplier or shop, depending on rights. | Kwa rafu, bidhaa, kundi, msambazaji au duka, kulingana na haki.', ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS, SURFACE)],
      cta: 'Mesurons vos pertes, sans jugement | Let’s measure waste, without judgement | Tupime upotevu, bila lawama' },
    roles: { seo: 'Gérant, boucher, primeur et caissier | Owner, butcher, greengrocer, cashier | Mmiliki, muuza nyama, mhudumu', description: 'Gérant, primeur, boucher, poissonnier, caissier, rayon, réception, qualité et livraison. | Owner, greengrocer, butcher, fishmonger, cashier, shelf, receiving, quality and delivery. | Mmiliki, muuza mboga, muuza nyama, mhudumu, mapokezi, ubora na uwasilishaji.', media: 'commercante',
      hero: ['Huit savoir-faire | Eight crafts | Ujuzi nane', 'Le métier reste dans vos mains | The craft stays in your hands | Ujuzi hubaki mikononi mwako', 'Okapi tient les comptes, pas le couteau. | Okapi keeps the accounts, not the knife. | Okapi hushika hesabu, si kisu.'],
      body: [lists('metiers', 'À chacun son écran | A screen for each | Skrini kwa kila mmoja', null, D.ROLES)],
      cta: 'Montrez-le à votre boucher | Show it to your butcher | Mwonyeshe muuza nyama wako' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Huit espaces de travail et sept applications mobiles, utilisables même quand la connexion manque. | Eight workspaces and seven mobile apps, usable even when the connection drops. | Maeneo manane ya kazi na programu saba za simu, hata bila mtandao.', media: 'caisse',
      hero: ['Quinze applications | Fifteen applications | Programu kumi na tano', 'À l’étal, au froid, en caisse | At the stall, in the cold room, at the till | Mezani, kwenye baridi, kaunta', 'Ventes, inventaires et contrôles s’enregistrent même quand la connexion manque, puis se synchronisent. | Sales, counts and checks are saved even without a connection, then synchronised. | Mauzo, hesabu na ukaguzi huhifadhiwa hata bila mtandao, kisha husawazishwa.'],
      body: [lists('applications', 'Dans le magasin | In the shop | Dukani', null, D.APPLICATIONS), lists('mobile', 'Dans la main | In the hand | Mkononi', null, D.MOBILE, { tone: 'SURFACE', layout: 'COLUMNS' })],
      cta: 'Essayez la balance | Try the scale | Jaribu mizani' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Demande, fraîcheur, gaspillage, achats, prix, sécurité, clients et magasins, avec dix automatisations. | Demand, freshness, waste, purchasing, prices, safety, customers and stores, with ten automations. | Mahitaji, usafi, taka, ununuzi, bei, usalama, wateja na otomatiki kumi.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Acheter une caisse de moins, au bon moment | Buy one crate less, at the right time | Nunua kreti moja pungufu, kwa wakati', 'La meilleure perte est celle que l’on n’a jamais achetée. | The best waste is the one you never bought. | Upotevu bora ni ule ambao hukuununua.'],
      body: [lists('analyses', 'Huit aides à la décision | Eight decision aids | Misaada minane ya uamuzi', null, D.INTELLIGENCE), lists('copilote', 'Trois moments pour demander | Three moments to ask | Nyakati tatu za kuuliza', null, D.COPILOT, { tone: 'SURFACE', layout: 'COLUMNS' }), table('regles', 'Dix automatisations | Ten automations | Otomatiki kumi', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Aucune analyse ne remplace l’œil, le nez et la responsabilité d’un professionnel. Un produit douteux ne se vend pas, même si l’écran ne dit rien. | No analysis replaces the eye, nose and responsibility of a professional. A doubtful product is not sold, even if the screen says nothing. | Hakuna uchambuzi unaochukua nafasi ya mtaalamu. Bidhaa yenye shaka haiuzwi, hata skrini ikinyamaza.')],
      cta: 'Que commander demain ? | What to order tomorrow? | Niagize nini kesho?' },
    'multi-site': { seo: 'Rayons, magasins et enseignes | Departments, shops and banners | Rafu, maduka na chapa', description: 'Du comptoir indépendant à l’enseigne alimentaire : rayons, achats communs, plateformes et qualité partagée. | From independent counter to food banner: departments, shared purchasing, platforms and shared quality. | Kutoka kaunta moja hadi chapa ya vyakula.', media: 'groupe',
      hero: ['Quatre tailles | Four sizes | Ukubwa nne', 'Grandir sans perdre le goût | Grow without losing the taste | Kukua bila kupoteza ladha', 'Le deuxième magasin doit sentir aussi bon que le premier. | The second shop should smell as good as the first. | Duka la pili linuke vizuri kama la kwanza.'],
      body: [lists('echelles', 'Pas à pas | Step by step | Hatua kwa hatua', null, D.GROWTH), table('gouvernance', 'Qui décide de quoi | Who decides what | Nani anaamua nini', null, ['Sujet | Subject | Mada', 'Décision | Decision | Uamuzi'], D.GOVERNANCE, SURFACE)],
      cta: 'Rêvons du prochain magasin | Let’s dream up the next shop | Tuote duka lijalo' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, pour chaque taille de commerce alimentaire. | Lite, Professional, Business / Advanced and Enterprise, for every size of food shop. | Lite, Professional, Business / Advanced na Enterprise.', media: 'projet',
      hero: ['Quatre offres | Four offers | Ofa nne', 'Servez-vous, à votre faim | Help yourself, to your appetite | Jihudumie, kwa hamu yako', 'Un petit commerce n’a pas à payer pour une plateforme régionale. | A small shop should not pay for a regional platform. | Duka dogo halipaswi kulipia kituo cha kanda.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Votre portion | Your portion | Sehemu yako', null, D.OFFERS), drivers([it('Vos points de vente | Your shops | Maduka yako', 'Magasins, rayons, caisses et balances. | Shops, departments, tills and scales. | Maduka, rafu, kaunta na mizani.'), PRICE_DRIVERS[1], PRICE_DRIVERS[2], it('Vos capacités | Your capabilities | Uwezo wako', 'Découpe, qualité, commandes, intelligence, accompagnement. | Cutting, quality, orders, intelligence, support. | Kukata, ubora, oda, intelligence, msaada.')])],
      cta: 'Choisissez l’offre de votre commerce | Choose the plan for your shop | Chagua mpango wa biashara yako' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Une matinée chez vous, vos rayons, vos produits, vos balances, vos contrôles et une formation au comptoir. | A morning with you, your departments, products, scales and checks, and training at the counter. | Asubuhi dukani, rafu, bidhaa, mizani, ukaguzi na mafunzo kaunta.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'On commence à votre heure, c’est-à-dire tôt | We start at your hour, meaning early | Tunaanza saa yako, yaani mapema', 'Rien ne vaut un matin d’arrivage pour comprendre un commerce. | Nothing explains a shop like an arrival morning. | Hakuna kinachoeleza duka kama asubuhi ya mzigo.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Sept étapes | Seven steps | Hatua saba', 'Le rideau se lève chaque jour, comme d’habitude. | The shutter goes up every day, as usual. | Duka hufunguliwa kila siku, kama kawaida.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Fixons une matinée | Let’s set a morning | Tupange asubuhi moja' },
  }),
});
