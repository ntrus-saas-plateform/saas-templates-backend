/**
 * Okapi Boutique: every public page of the product, from « Dossier 08 — Okapi Boutique ».
 * No price, figure, customer or certification is added.
 */
import { withOpenings } from '../dsl.mjs';
import { audiences, benefits, challenges, CONTACT, cta, DEMO, drivers, flow, go, it, lists, notice, page, photos, PRICE_DRIVERS, row, s, sheetsOf, showcase, SURFACE, t, table, TRANSFER } from '../retail-kit.mjs';
import * as D from './data.mjs';

export { settings } from '../retail-kit.mjs';
export const VERTICAL_CODE = 'BOUTIQUE';
export const SLUG = 'okapi-boutique';
export const MEDIA = photos('magasin', 'rayons', 'boutique', 'comptoir', 'encaissement', 'commercante', 'colis', 'comptes', 'analyse', 'equipe', 'accord', 'vision', 'solutions');

const NAME = 'Okapi Boutique';

export const identity = (m) => ({
  displayName: NAME,
  tagline: t('La bonne taille, la bonne couleur, la bonne saison. | The right size, the right colour, the right season. | Saizi sahihi, rangi sahihi, msimu sahihi.'),
  summary: t('La gestion des boutiques de mode, chaussures et accessoires : tailles et couleurs, collections, échanges, démarques, pièces uniques, clientèle et vente aux revendeurs. | Management for fashion, footwear and accessory boutiques: sizes and colours, collections, exchanges, markdowns, unique pieces, client relations and reseller sales. | Usimamizi wa boutique za mitindo, viatu na vifaa: saizi na rangi, mikusanyiko, kubadilisha, punguzo, vipande vya pekee, wateja na wauzaji.'),
  palette: { canvas: '#fffefb', surface: '#f3efe8', ink: '#191614', primary: '#2b2320', onPrimary: '#ffffff', accent: '#c98f54' },
  typography: 'EDITORIAL',
  corners: 'SHARP',
  pattern: 'NONE',
  logoMediaId: null,
  coverMediaId: m.magasin,
});

const OPENINGS = {
  shops: ['boutique', 'IMMERSIVE_HERO'],
  collections: ['rayons', 'IMMERSIVE_HERO'],
  features: ['encaissement', 'IMMERSIVE_HERO'],
  workflows: ['colis', 'IMMERSIVE_HERO'],
  management: ['comptes'],
  roles: ['commercante'],
  applications: ['comptoir'],
  intelligence: ['analyse'],
  'multi-site': ['equipe'],
  offers: ['vision'],
  'getting-started': ['solutions'],
};
export const pages = (m) => withOpenings(sheets(m), m, OPENINGS);

const sheets = (m) => ({
  home: page(`${NAME} | ${NAME} | ${NAME}`, 0,
    `${NAME} — Gestion de boutique de mode | ${NAME} — Fashion boutique management | ${NAME} — Usimamizi wa boutique ya mitindo`,
    'Tailles, couleurs, collections, échanges, démarques et pièces uniques pour les boutiques de mode, chaussures et accessoires. | Sizes, colours, collections, exchanges, markdowns and unique pieces for fashion, footwear and accessory boutiques. | Saizi, rangi, mikusanyiko, kubadilisha, punguzo na vipande vya pekee kwa boutique za mitindo, viatu na vifaa.', m.magasin, [
      s('ouverture', 'IMMERSIVE_HERO', {
        eyebrow: t('Mode, chaussures, maroquinerie, accessoires, vintage | Fashion, footwear, leather goods, accessories, vintage | Mitindo, viatu, ngozi, vifaa, vintage'),
        title: t('Une chemise, vingt-quatre histoires | One shirt, twenty-four stories | Shati moja, hadithi ishirini na nne'),
        lead: t('Quatre couleurs, six tailles, et une seule que votre client attend. Okapi Boutique sait où elle est. | Four colours, six sizes, and only one your customer is waiting for. Okapi Boutique knows where it is. | Rangi nne, saizi sita, na moja tu ambayo mteja anasubiri. Okapi Boutique inajua ilipo.'),
        media: m.magasin, primaryLink: DEMO,
        secondaryLink: go('page:collections', 'Voir la grille des tailles | See the size grid | Ona jedwali la saizi'),
      }, { spacing: 'SPACIOUS', layout: 'BOTTOM' }),
      table('grille', 'La même chemise, vue par Okapi | The same shirt, seen by Okapi | Shati lilelile, kwa macho ya Okapi', 'Un exemple de lecture : le total est bon, le détail raconte autre chose. | A sample reading: the total looks fine, the detail tells another story. | Mfano: jumla ni nzuri, undani unasema jambo lingine.', ['Couleur | Colour | Rangi', 'Tailles | Sizes | Saizi', 'Ce que vous décidez | What you decide | Unachoamua'], D.MATRIX),
      showcase('gestes', 'Trois moments où une boutique se distingue | Three moments when a boutique stands out | Nyakati tatu boutique inapong’ara', [
        it('En cabine | In the fitting room | Chumba cha kujaribia', 'Le vendeur trouve la taille au-dessus sans laisser le client seul. | Staff find the next size up without leaving the customer alone. | Muuzaji hupata saizi kubwa bila kumwacha mteja peke yake.', { media: m.rayons }),
        it('Au comptoir | At the counter | Kaunta', 'Un échange se règle avec le sourire, et le stock reste juste. | An exchange is settled with a smile, and stock stays right. | Kubadilisha hufanyika kwa tabasamu, na hifadhi hubaki sahihi.', { media: m.comptoir }),
        it('En fin de saison | At the end of the season | Mwisho wa msimu', 'Vous savez quoi démarquer, quoi déplacer, et quoi garder au prix plein. | You know what to mark down, what to move and what to keep at full price. | Unajua cha kupunguza, kuhamisha na kubakiza kwa bei kamili.', { media: m.boutique }),
      ]),
      challenges('Ce que la mode ne pardonne pas | What fashion does not forgive | Mitindo haisamehi', [
        ['« Il m’en reste », mais pas en 40 | “I have some left”, but not in a 40 | “Ninazo”, lakini si saizi 40', 'Chaque pointure et chaque taille a son propre stock. | Every size has its own stock. | Kila saizi ina hifadhi yake.'],
        ['Une collection qui vieillit en réserve | A collection ageing in the storeroom | Mkusanyiko unaozeeka stoo', 'Les pièces lentes se signalent avant la fin de saison. | Slow pieces show up before the season ends. | Vipande vinavyosuasua huonekana kabla ya msimu kuisha.'],
        ['Des soldes décidées à l’instinct | Sales decided on instinct | Punguzo la kubahatisha', 'La marge après remise s’affiche avant de valider. | Margin after discount shows before you approve. | Faida baada ya punguzo huonekana kabla ya kuidhinisha.'],
        ['Trop de S, jamais assez de L | Too many S, never enough L | S nyingi, L hazitoshi', 'La commande suit la courbe réelle de vos ventes. | The order follows your real sales curve. | Oda hufuata mgawanyo halisi wa mauzo.'],
        ['Une pièce vintage vendue deux fois | A vintage piece sold twice | Kipande cha vintage kimeuzwa mara mbili', 'Unique dans la réalité, unique dans le système. | Unique in reality, unique in the system. | Cha pekee kiuhalisia, cha pekee kwenye mfumo.'],
        ['Un client fidèle que personne ne reconnaît | A loyal customer nobody recognises | Mteja mwaminifu asiyetambuliwa', 'Ses tailles et ses goûts restent, s’il l’a souhaité. | Their sizes and tastes remain, if they wished. | Saizi na mapendeleo yake hubaki, akitaka.'],
      ]),
      cta('Habillons votre boutique ensemble | Let’s dress your boutique together | Tuipambe boutique yako pamoja'),
    ]),
  ...sheetsOf(NAME, m, {
    shops: { title: 'Boutiques | Boutiques | Boutique', order: 10, seo: 'Mode, chaussures, luxe et vintage | Fashion, footwear, luxury and vintage | Mitindo, viatu, anasa na vintage',
      description: 'Prêt-à-porter, chaussures, maroquinerie, accessoires, premium, concept stores, enfants, seconde main et grossistes. | Ready-to-wear, footwear, leather goods, accessories, premium, concept stores, children, second-hand and wholesalers. | Nguo, viatu, ngozi, vifaa, premium, concept store, watoto, mitumba na jumla.', media: 'boutique',
      hero: ['Neuf univers | Nine worlds | Ulimwengu tisa', 'De la sneaker à la pièce unique | From the sneaker to the one-off piece | Kutoka sneaker hadi kipande cha pekee', 'Une boutique se reconnaît à ce qu’elle choisit de vendre. | A boutique is known by what it chooses to sell. | Boutique hutambulika kwa inachochagua kuuza.'],
      body: [lists('univers', 'Votre univers | Your world | Ulimwengu wako', null, D.SHOPS), table('besoins', 'Ce qui compte pour vous | What matters to you | Kilicho muhimu kwako', null, ['Boutique | Boutique | Boutique', 'Priorité | Priority | Kipaumbele'], D.PROFILES, SURFACE)],
      cta: 'Racontez-nous votre style | Tell us about your style | Tuambie mtindo wako' },
    collections: { title: 'Collections | Collections | Mitindo', order: 15, seo: 'Tailles, couleurs et collections | Sizes, colours and collections | Saizi, rangi na mikusanyiko',
      description: 'Grille des variantes, saisons, assortiments, échange de taille, démarques et pièces uniques. | Variant grid, seasons, assortments, size exchange, markdowns and unique pieces. | Jedwali la aina, misimu, uteuzi, kubadilisha saizi, punguzo na vipande vya pekee.', media: 'rayons',
      hero: ['Tailles, couleurs, collections | Sizes, colours, collections | Saizi, rangi, mikusanyiko', 'La mode se compte en variantes | Fashion is counted in variants | Mitindo huhesabiwa kwa aina', 'Un total rassure. Une grille renseigne. | A total reassures. A grid informs. | Jumla hutuliza. Jedwali hueleza.'],
      body: [
        lists('metier', 'Six savoir-faire de boutique | Six boutique skills | Ujuzi sita wa boutique', null, D.CRAFT),
        flow('echange', 'Échanger une taille | Exchanging a size | Kubadilisha saizi', 'Le service le plus demandé après l’achat. | The most requested service after a purchase. | Huduma inayoombwa zaidi baada ya ununuzi.', D.EXCHANGE, SURFACE),
        flow('fin', 'Bien finir une saison | Ending a season well | Kumaliza msimu vizuri', 'Six décisions pour libérer la place et préserver la marge. | Six decisions to free space and protect margin. | Maamuzi sita ya kuacha nafasi na kulinda faida.', D.SEASON_END, { layout: 'TIMELINE' }),
      ],
      cta: 'Essayez avec une de vos pièces | Try it with one of your pieces | Jaribu na kipande chako' },
    features: { seo: 'Fonctionnalités | Features | Vipengele', description: 'Référentiel mode, marques, chaussures, présentation, achats, stock par variante, vente, clientèle, gros et finance. | Fashion master, brands, footwear, presentation, purchasing, stock by variant, sales, client relations, wholesale and finance. | Rejista ya mitindo, chapa, viatu, maonyesho, ununuzi, hifadhi kwa aina, mauzo, wateja, jumla na fedha.', media: 'encaissement',
      hero: ['L’envers du décor | Behind the scenes | Nyuma ya pazia', 'Tout ce qui tient la boutique debout | Everything that keeps the boutique standing | Kila kinachosimamisha boutique', 'Le client voit une belle pièce. Vous voyez son coût, sa taille voisine et sa saison. | Customers see a beautiful piece. You see its cost, its next size and its season. | Mteja huona kipande kizuri. Wewe unaona gharama, saizi jirani na msimu.'],
      body: D.FAMILIES.map((f, i) => lists(f.id, f.title, f.lead, f.groups, { tone: i % 2 ? 'SURFACE' : 'CANVAS', layout: 'ACCORDION' })),
      cta: 'Que voulez-vous voir en premier ? | What would you like to see first? | Unataka kuona nini kwanza?' },
    workflows: { seo: 'Parcours métier | Workflows | Michakato', description: 'Créer une pièce, préparer une saison, conseiller, servir un revendeur, transférer et traiter les imprévus. | Create a piece, prepare a season, advise, serve a reseller, transfer and handle the unexpected. | Kuunda kipande, kuandaa msimu, kushauri, kumhudumia muuzaji, kuhamisha na yasiyotarajiwa.', media: 'colis',
      hero: ['Du carton au cintre | From carton to hanger | Kutoka katoni hadi hanga', 'Une pièce, son parcours | A piece and its journey | Kipande na safari yake', 'Choisie, commandée, étiquetée, essayée, adoptée. | Chosen, ordered, tagged, tried on, adopted. | Kimechaguliwa, kimeagizwa, kimewekwa lebo, kimejaribiwa, kimependwa.', { secondaryLink: go('page:collections', 'L’échange de taille | Size exchange | Kubadilisha saizi') }],
      body: [
        flow('creation', 'Faire naître une pièce | Creating a piece | Kuunda kipande', 'Toutes ses variantes en une seule fois. | All its variants in one go. | Aina zake zote kwa mara moja.', D.CREATE),
        flow('saison', 'Acheter une saison | Buying a season | Kununua msimu', 'Décider tôt, avec des ventes sous les yeux. | Decide early, with sales in view. | Amua mapema, ukiona mauzo.', D.SUPPLY, SURFACE),
        flow('vente', 'Conseiller et vendre | Advising and selling | Kushauri na kuuza', 'Sept instants, une seule impression. | Seven instants, one impression. | Nyakati saba, taswira moja.', D.SALE, { layout: 'TIMELINE' }),
        flow('revendeur', 'Servir un revendeur | Serving a reseller | Kumhudumia muuzaji', 'La série complète, au bon tarif. | The full run, at the right price. | Seti kamili, kwa bei sahihi.', D.B2B, SURFACE),
        flow('transfert', 'Rapprocher une taille de son client | Bringing a size to its customer | Kupeleka saizi kwa mteja', 'D’une boutique à l’autre, sans la perdre. | From one shop to another, without losing it. | Kutoka duka moja hadi lingine, bila kuipoteza.', TRANSFER),
        table('exceptions', 'Les faux plis | The creases | Mikunjo', null, ['Situation | Situation | Hali', 'Traitement | Handling | Hatua'], D.EXCEPTIONS, SURFACE),
      ],
      cta: 'Déroulons une saison ensemble | Let’s run through a season | Tupitie msimu pamoja' },
    management: { seo: 'Pilotage et indicateurs | Management and indicators | Usimamizi na viashiria', description: 'Huit tableaux de bord et douze indicateurs de mode : écoulement, tailles, démarques, marques, stock et clientèle. | Eight dashboards and twelve fashion indicators: sell-through, sizes, markdowns, brands, stock and customers. | Dashibodi nane na viashiria kumi na viwili: kuuzika, saizi, punguzo, chapa, hifadhi na wateja.', media: 'comptes',
      hero: ['Pilotage | Management | Usimamizi', 'Le goût choisit. Les chiffres confirment. | Taste chooses. Figures confirm. | Ladha huchagua. Takwimu huthibitisha.', 'Une belle saison se voit en vitrine, une bonne saison se voit ici. | A beautiful season shows in the window, a good one shows here. | Msimu mzuri huonekana dirishani, wenye faida huonekana hapa.'],
      body: [table('indicateurs', 'Douze indicateurs de saison | Twelve season indicators | Viashiria kumi na viwili vya msimu', null, ['Indicateur | Indicator | Kiashiria', 'À quoi il sert | What it is for | Matumizi yake'], D.KPIS), lists('tableaux', 'Huit tableaux de bord | Eight dashboards | Dashibodi nane', null, D.DASHBOARDS, SURFACE)],
      cta: 'Analysons votre dernière saison | Let’s analyse your last season | Tuchambue msimu wako uliopita' },
    roles: { seo: 'Vendeurs, stylistes et équipes | Sales staff, stylists and teams | Wauzaji, washauri na timu', description: 'Direction, responsable, vendeur, caissier, acheteur, gestionnaire de stock et commercial. | Management, shop manager, sales staff, cashier, buyer, stock manager and sales rep. | Uongozi, msimamizi, muuzaji, mhudumu, mnunuzi, msimamizi wa hifadhi na wakala.', media: 'commercante',
      hero: ['Sept métiers | Seven roles | Kazi saba', 'Du temps pour conseiller | Time to advise | Muda wa kushauri', 'Chaque minute gagnée en réserve est rendue au client. | Every minute saved in the storeroom goes back to the customer. | Kila dakika iliyookolewa stoo hurudi kwa mteja.'],
      body: [lists('metiers', 'Chacun son essentiel | The essentials for each | Muhimu kwa kila mmoja', null, D.ROLES), benefits('valeur', 'L’élégance du service | The elegance of service | Umaridadi wa huduma', null, [
        it('Répondre tout de suite | Answer right away | Jibu mara moja', 'Taille, couleur, boutique : en trois touches. | Size, colour, shop: in three taps. | Saizi, rangi, duka: kwa miguso mitatu.'),
        it('Se souvenir avec tact | Remember with tact | Kumbuka kwa heshima', 'Seulement ce que le client a accepté. | Only what the customer agreed to. | Kile tu mteja alichokubali.'),
        it('Vendre juste | Sell fairly | Uza kwa haki', 'Le même prix et les mêmes avantages pour tous. | The same price and benefits for everyone. | Bei na manufaa sawa kwa wote.'),
      ], SURFACE)],
      cta: 'Confiez la démonstration à vos vendeurs | Hand the demo to your sales staff | Wape wauzaji wako onyesho' },
    applications: { seo: 'Applications et mobilité | Applications and mobility | Programu na simu', description: 'Web, POS, Operations, Desktop, portail professionnel et neuf applications mobiles. | Web, POS, Operations, Desktop, business portal and nine mobile apps. | Web, POS, Operations, Desktop, lango la biashara na programu tisa za simu.', media: 'comptoir',
      hero: ['Boutique, pop-up, showroom | Boutique, pop-up, showroom | Boutique, pop-up, showroom', 'La collection vous suit partout | The collection follows you everywhere | Mkusanyiko unakufuata kila mahali', 'Une vente privée un soir, un salon le week-end, la boutique le lundi. | A private sale one evening, a fair at the weekend, the shop on Monday. | Mauzo ya faragha jioni, maonyesho wikendi, duka Jumatatu.'],
      body: [lists('applications', 'Les applications de la boutique | The boutique’s applications | Programu za boutique', null, D.APPLICATIONS, { layout: 'COLUMNS' }), lists('mobile', 'Dans la poche | In your pocket | Mfukoni', null, D.MOBILE, SURFACE)],
      cta: 'Prenez-la en main | Get hands-on | Ijaribu mwenyewe' },
    intelligence: { seo: 'Intelligence et automatisations | Intelligence and automations | Intelligence na otomatiki', description: 'Tailles et assortiments, demande, collections, démarques, clientèle, revendeurs et anomalies. | Sizes and assortments, demand, collections, markdowns, customers, resellers and anomalies. | Saizi na uteuzi, mahitaji, mikusanyiko, punguzo, wateja, wauzaji na kasoro.', media: 'analyse',
      hero: ['Okapi Intelligence | Okapi Intelligence | Okapi Intelligence', 'Votre prochaine commande, à la taille de vos clients | Your next order, cut to your customers | Oda yako ijayo, kwa saizi ya wateja wako', 'Les ventes de la saison dessinent les achats de la suivante. | This season’s sales draw next season’s purchases. | Mauzo ya msimu huu huchora ununuzi ujao.'],
      body: [lists('copilote', 'Vos questions de saison | Your season questions | Maswali yako ya msimu', null, D.COPILOT, { layout: 'COLUMNS' }), lists('analyses', 'Sept éclairages | Seven insights | Mitazamo saba', null, D.INTELLIGENCE, SURFACE), table('regles', 'Ce qui se déclenche tout seul | What triggers by itself | Kinachojiendesha chenyewe', null, ['Quand… | When… | Wakati…', 'Okapi… | Okapi… | Okapi…'], D.RULES),
        notice('Les recommandations s’appuient sur vos ventes et vos stocks. Elles ne prédisent pas la mode : vos choix de style, de prix et de collection restent les vôtres. Les préférences des clients ne sont gardées qu’avec leur accord. | Recommendations rely on your sales and stock. They do not predict fashion: your choices of style, price and collection remain yours. Customer preferences are kept only with their consent. | Mapendekezo hutegemea mauzo na hifadhi yako. Hayatabiri mitindo: chaguo la mtindo, bei na mkusanyiko ni lako. Mapendeleo ya wateja huhifadhiwa kwa ridhaa yao tu.')],
      cta: 'Regardons votre courbe de tailles | Let’s look at your size curve | Tutazame mgawanyo wa saizi zako' },
    'multi-site': { seo: 'Réseaux et enseignes | Networks and brands | Mitandao na chapa', description: 'De la boutique indépendante au réseau, à la distribution, à la franchise et au groupe multimarque. | From the independent boutique to the network, distribution, franchise and multi-brand group. | Kutoka boutique huru hadi mtandao, usambazaji, franchise na kikundi cha chapa nyingi.', media: 'equipe',
      hero: ['Réseau | Network | Mtandao', 'Plus d’adresses, la même allure | More addresses, the same style | Maduka zaidi, mtindo uleule', 'Les boutiques s’entraident au lieu de se comparer dans le vide. | Shops help each other instead of comparing in the dark. | Maduka husaidiana badala ya kulinganishwa gizani.'],
      body: [lists('niveaux', 'Grandir sans perdre sa patte | Grow without losing your touch | Kua bila kupoteza mtindo wako', null, D.GROWTH)],
      cta: 'Préparons votre deuxième adresse | Let’s prepare your second address | Tuandae duka lako la pili' },
    offers: { seo: 'Offres | Offers | Ofa', description: 'Lite, Professional, Business / Advanced et Enterprise, de la boutique indépendante au groupe de mode. | Lite, Professional, Business / Advanced and Enterprise, from the independent boutique to the fashion group. | Lite, Professional, Business / Advanced na Enterprise, kutoka boutique huru hadi kikundi cha mitindo.', media: 'vision',
      hero: ['Quatre niveaux | Four levels | Viwango vinne', 'Une offre qui tombe bien | An offer that fits | Ofa inayokufaa', 'Ajustée à votre boutique, retouchée quand vous grandissez. | Fitted to your boutique, altered as you grow. | Imeshonwa kwa boutique yako, hurekebishwa unapokua.', { secondaryLink: CONTACT }],
      body: [lists('niveaux', 'Quatre niveaux | Four levels | Viwango vinne', null, D.OFFERS), drivers([PRICE_DRIVERS[0], PRICE_DRIVERS[1], it('Votre collection | Your collection | Mkusanyiko wako', 'Le nombre de références et de variantes. | The number of references and variants. | Idadi ya bidhaa na aina.'), PRICE_DRIVERS[3]])],
      cta: 'Choisissez l’offre à votre taille | Choose the plan that fits you | Chagua mpango unaokufaa' },
    'getting-started': { seo: 'Mise en place | Getting started | Kuanza', description: 'Style, grilles de tailles, données, règles d’échange, boutiques, formation et première saison. | Style, size grids, data, exchange rules, shops, training and first season. | Mtindo, majedwali ya saizi, data, kanuni za kubadilisha, maduka, mafunzo na msimu wa kwanza.', media: 'solutions',
      hero: ['Mise en place | Getting started | Kuanza', 'Prêt avant la prochaine collection | Ready before the next collection | Tayari kabla ya mkusanyiko ujao', 'Le meilleur moment, c’est entre deux saisons. | The best time is between two seasons. | Wakati bora ni kati ya misimu miwili.', { primaryLink: CONTACT }],
      body: [flow('etapes', 'Huit étapes sur mesure | Eight made-to-measure steps | Hatua nane kwa kipimo chako', 'De la première rencontre au premier client. | From first meeting to first customer. | Kutoka mkutano wa kwanza hadi mteja wa kwanza.', D.ONBOARDING, { layout: 'TIMELINE' })],
      cta: 'Prenons les mesures | Let’s take the measurements | Tuchukue vipimo' },
  }),
});
