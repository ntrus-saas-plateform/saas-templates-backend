/** Facts of the product, from « Dossier 08 — Okapi Boutique ». */
import { APP, e, g, group, KPI, row, same, step } from '../retail-kit.mjs';

export const SHOPS = [
  g('Prêt-à-porter | Ready-to-wear | Nguo', 'Femme, homme, enfant, cérémonie ou tradition. | Women, men, children, formal or traditional wear. | Wanawake, wanaume, watoto, sherehe au asili.', 'Modèles, coupes et matières; Tailles et couleurs; Collections de saison; Tenues professionnelles | Models, cuts and fabrics; Sizes and colours; Seasonal collections; Workwear | Modeli, mikato na vitambaa; Saizi na rangi; Mikusanyiko ya msimu; Nguo za kazi'),
  g('Chaussures | Footwear | Viatu', 'Une pointure manquante, une vente perdue. | One missing size, one lost sale. | Saizi moja ikikosekana, uuzaji umepotea.', 'Ville, sport et sneakers; Cérémonie et sandales; Systèmes de pointures; Produits d’entretien | Formal, sport and sneakers; Ceremony and sandals; Size systems; Care products | Rasmi, michezo na sneakers; Sherehe na sandali; Mifumo ya saizi; Bidhaa za matunzo'),
  g('Sacs et maroquinerie | Bags and leather goods | Mikoba na ngozi', 'La matière et la finition font le prix. | Material and finish make the price. | Malighafi na umaliziaji huamua bei.', 'Sacs à main et de voyage; Portefeuilles et ceintures; Dimensions et couleurs; Bagages | Handbags and travel bags; Wallets and belts; Dimensions and colours; Luggage | Mikoba ya mkono na safari; Pochi na mikanda; Vipimo na rangi; Mizigo'),
  g('Accessoires de mode | Fashion accessories | Vifaa vya mitindo', 'Petits articles, belles marges, inventaires délicats. | Small items, good margins, delicate counts. | Bidhaa ndogo, faida nzuri, hesabu nyeti.', 'Bijoux fantaisie et montres; Lunettes; Foulards et chapeaux; Cravates et gants | Costume jewellery and watches; Glasses; Scarves and hats; Ties and gloves | Vito vya mitindo na saa; Miwani; Skafu na kofia; Tai na glavu'),
  g('Premium et luxe | Premium and luxury | Premium na anasa', 'Peu de pièces, beaucoup d’attention. | Few pieces, much attention. | Vipande vichache, uangalifu mwingi.', 'Références limitées; Commandes spéciales; Ventes privées; Relation client personnalisée | Limited references; Special orders; Private sales; Personal client relations | Bidhaa chache; Oda maalumu; Mauzo ya faragha; Uhusiano binafsi na mteja'),
  g('Concept stores | Concept stores | Concept store', 'Mode, objets et cadeaux dans une même histoire. | Fashion, objects and gifts in one story. | Mitindo, vitu na zawadi katika hadithi moja.', 'Mode et décoration; Artisanat; Créateurs; Collections exclusives | Fashion and decoration; Crafts; Designers; Exclusive collections | Mitindo na mapambo; Kazi za mikono; Wabunifu; Mikusanyiko ya kipekee'),
  g('Mode enfantine | Children’s fashion | Mitindo ya watoto', 'Une taille qui change tous les six mois. | A size that changes every six months. | Saizi inayobadilika kila miezi sita.', 'Tailles par âge ou mensuration; Ensembles et coffrets; Naissance; Chaussures enfants | Sizes by age or measurement; Outfits and sets; Newborn; Children’s shoes | Saizi kwa umri au kipimo; Seti; Watoto wachanga; Viatu vya watoto'),
  g('Seconde main et vintage | Second-hand and vintage | Mitumba na vintage', 'Chaque pièce est unique, et le reste. | Every piece is unique, and stays so. | Kila kipande ni cha pekee.', 'État et défauts décrits; Provenance; Prix d’achat et de vente; Vendue une seule fois | Condition and flaws described; Provenance; Purchase and sale price; Sold only once | Hali na kasoro huelezwa; Asili; Bei ya kununua na kuuza; Huuzwa mara moja tu'),
  g('Grossistes de mode | Fashion wholesalers | Jumla ya mitindo', 'Vendre un assortiment complet de tailles. | Sell a full run of sizes. | Kuuza seti kamili ya saizi.', 'Lots et cartons; Tarifs revendeurs; Importation; Dépôts et territoires | Batches and cartons; Reseller prices; Import; Depots and territories | Makundi na katoni; Bei za wauzaji; Uagizaji; Depo na maeneo'),
];
export const PROFILES = [
  row('Boutique indépendante | Independent boutique | Boutique huru', 'Ventes, stocks et achats | Sales, stock and purchasing | Mauzo, hifadhi na ununuzi'),
  row('Boutique multimarque | Multi-brand boutique | Boutique ya chapa nyingi', 'Marques et collections | Brands and collections | Chapa na mikusanyiko'),
  row('Vêtements | Clothing | Nguo', 'Tailles, couleurs et modèles | Sizes, colours and models | Saizi, rangi na modeli'),
  row('Chaussures | Footwear | Viatu', 'Pointures et variantes | Shoe sizes and variants | Saizi za viatu na aina'),
  row('Maroquinerie | Leather goods | Bidhaa za ngozi', 'Matières, couleurs et finitions | Materials, colours and finishes | Malighafi, rangi na umaliziaji'),
  row('Concept store | Concept store | Concept store', 'Un assortiment de plusieurs univers | A range across several worlds | Bidhaa za ulimwengu kadhaa'),
  row('Enseigne premium | Premium brand | Chapa ya premium', 'Le service personnalisé | Personal service | Huduma binafsi'),
  row('Grossiste et distributeur | Wholesaler and distributor | Jumla na msambazaji', 'Tarifs professionnels, entrepôts et livraison | Business prices, warehouses and delivery | Bei za biashara, maghala na uwasilishaji'),
  row('Réseau de magasins | Store network | Mtandao wa maduka', 'Centraliser et comparer | Centralise and compare | Kuunganisha na kulinganisha'),
];

export const MATRIX = [
  row('Blanc | White | Nyeupe', 'S · M · L épuisé · XL | S · M · L sold out · XL | S · M · L imeisha · XL', 'Un L attend dans l’autre boutique | An L is waiting in the other shop | L moja ipo duka lingine'),
  row('Bleu ciel | Sky blue | Bluu ya anga', 'Toutes les tailles présentes | Every size present | Saizi zote zipo', 'Rien à faire | Nothing to do | Hakuna cha kufanya'),
  row('Noir | Black | Nyeusi', 'S et XXL seulement | Only S and XXL | S na XXL tu', 'Réassort proposé sur M, L et XL | Restock suggested for M, L and XL | Ujazaji wapendekezwa kwa M, L na XL'),
  row('Rouille | Rust | Kutu', 'Complet, mais presque invendu | Complete, but barely sold | Kamili, lakini haiuziki', 'Mise en avant ou démarque à étudier | Highlight or markdown to consider | Kuonyeshwa au punguzo kuzingatiwa'),
];
export const CRAFT = [
  g('La grille tailles-couleurs | The size-colour grid | Jedwali la saizi na rangi', 'Une chemise, quatre couleurs, six tailles : vingt-quatre articles. | One shirt, four colours, six sizes: twenty-four items. | Shati moja, rangi nne, saizi sita: bidhaa ishirini na nne.', 'Code et code-barres par combinaison; Prix, coût et stock propres; Lecture en un coup d’œil; Tailles manquantes visibles | Code and barcode per combination; Own price, cost and stock; Read at a glance; Missing sizes visible | Msimbo kwa kila muunganiko; Bei, gharama na hifadhi yake; Kusomeka mara moja; Saizi zinazokosekana huonekana'),
  g('Les collections | Collections | Mikusanyiko', 'Une naissance, une saison, une fin. | A birth, a season, an end. | Kuzaliwa, msimu, mwisho.', 'Printemps-été, automne-hiver; Capsules et éditions limitées; Permanents; Lancement et fin de vie | Spring-summer, autumn-winter; Capsules and limited editions; Permanent lines; Launch and end of life | Majira ya joto na baridi; Kapsuli na matoleo maalumu; Za kudumu; Uzinduzi na mwisho'),
  g('Les assortiments | Assortments | Uteuzi wa saizi', 'Combien de S, combien de L : vos ventes le savent. | How many S, how many L: your sales know. | S ngapi, L ngapi: mauzo yako yanajua.', 'Répartition par taille et couleur; Selon la clientèle de chaque boutique; Précommandes; Arrivages planifiés | Split by size and colour; To suit each shop’s customers; Pre-orders; Planned arrivals | Mgawanyo kwa saizi na rangi; Kulingana na wateja wa duka; Oda za mapema; Mizigo iliyopangwa'),
  g('Les échanges | Exchanges | Kubadilisha', 'Le M contre un L, sans défaire toute la vente. | The M for an L, without undoing the whole sale. | M kwa L, bila kufuta uuzaji wote.', 'Taille, couleur ou modèle; Complément ou avoir; État contrôlé; Deux stocks corrigés ensemble | Size, colour or model; Top-up or credit note; Condition checked; Both stocks corrected together | Saizi, rangi au modeli; Nyongeza au mkopo; Hali hukaguliwa; Hifadhi zote mbili husahihishwa'),
  g('Les démarques | Markdowns | Punguzo la bei', 'Baisser au bon moment, pas trop tôt. | Mark down at the right moment, not too soon. | Punguza kwa wakati sahihi, si mapema mno.', 'Soldes et ventes privées; Par marque ou collection; Marge après remise; Liquidation suivie | Sales and private sales; By brand or collection; Margin after discount; Clearance followed | Mauzo ya punguzo na faragha; Kwa chapa au mkusanyiko; Faida baada ya punguzo; Umalizaji hufuatiliwa'),
  g('Les pièces uniques | Unique pieces | Vipande vya pekee', 'Elle n’a pas de stock. Elle existe, ou elle est vendue. | It has no stock. It exists, or it is sold. | Haina hifadhi. Ipo, au imeuzwa.', 'Fiche individuelle et photos; État et défauts; Provenance et prix; Retirée dès la vente | Individual sheet and photos; Condition and flaws; Provenance and price; Removed once sold | Maelezo binafsi na picha; Hali na kasoro; Asili na bei; Huondolewa ikiuzwa'),
];
export const EXCHANGE = [
  step('Retrouver la vente | Find the sale | Tafuta uuzaji', 'Par le ticket ou la fiche client. | By receipt or customer file. | Kwa risiti au faili la mteja.'),
  step('Désigner l’article | Pick the item | Chagua bidhaa', 'Un seul de la vente suffit. | Just one from the sale. | Moja tu ya uuzaji.'),
  step('Regarder | Inspect | Kagua', 'L’état et les étiquettes. | Condition and tags. | Hali na lebo.'),
  step('Choisir la taille | Choose the size | Chagua saizi', 'La grille montre ce qui reste. | The grid shows what is left. | Jedwali huonyesha kilichobaki.'),
  step('Vérifier | Check | Hakiki', 'Ici ou dans une autre boutique. | Here or in another shop. | Hapa au duka lingine.'),
  step('Calculer | Calculate | Kokotoa', 'La différence, s’il y en a une. | The difference, if any. | Tofauti, ikiwepo.'),
  step('Valider | Approve | Idhinisha', 'Selon vos règles d’échange. | Following your exchange rules. | Kwa kanuni zako.'),
  step('Corriger | Correct | Sahihisha', 'Une taille rentre, l’autre sort. | One size in, the other out. | Saizi moja huingia, nyingine hutoka.'),
  step('Remettre | Hand over | Kabidhi', 'Avec le nouveau justificatif. | With the new receipt. | Pamoja na risiti mpya.'),
];

export const FAMILIES = [
  { id: 'collection', title: 'La collection | The collection | Mkusanyiko', lead: 'Du croquis de saison à la pièce étiquetée. | From the season’s idea to the tagged piece. | Kutoka wazo la msimu hadi kipande chenye lebo.', groups: [
    g('Référentiel mode | Fashion master | Rejista ya mitindo', 'Tout ce que l’étiquette ne dit pas. | Everything the label does not say. | Yote ambayo lebo haisemi.', 'Modèle, coupe et motif; Matière et composition; Genre ou public; Entretien et origine; Photos | Model, cut and pattern; Material and composition; Audience; Care and origin; Photos | Modeli, mkato na muundo; Malighafi na muundo; Walengwa; Matunzo na asili; Picha'),
    g('Marques | Brands | Chapa', 'Chaque marque a ses tailles et ses conditions. | Every brand has its sizes and terms. | Kila chapa ina saizi na masharti.', 'Collections par marque; Conditions d’achat; Références actives; Marge et performance | Collections by brand; Purchase terms; Active references; Margin and performance | Mikusanyiko kwa chapa; Masharti ya ununuzi; Bidhaa hai; Faida na utendaji'),
    g('Chaussures et maroquinerie | Footwear and leather goods | Viatu na ngozi', 'Pointure d’un côté, dimensions de l’autre. | Shoe size on one side, dimensions on the other. | Saizi upande mmoja, vipimo upande mwingine.', 'Systèmes de tailles; Matières et finitions; Dimensions; Accessoires d’entretien | Size systems; Materials and finishes; Dimensions; Care accessories | Mifumo ya saizi; Malighafi na umaliziaji; Vipimo; Vifaa vya matunzo'),
    g('Présentation | Presentation | Maonyesho', 'Les bonnes pièces devant, au bon moment. | The right pieces in front, at the right time. | Vipande sahihi mbele, kwa wakati sahihi.', 'Assortiment par boutique; Nouveautés en avant; Articles phares; Résultat par présentation | Range by shop; New arrivals in front; Key items; Result by display | Uteuzi kwa duka; Mapya mbele; Bidhaa kuu; Matokeo kwa maonyesho'),
  ] },
  { id: 'approvisionnement', title: 'Les achats et le stock | Purchasing and stock | Ununuzi na hifadhi', lead: 'La mode s’achète des mois avant de se vendre. | Fashion is bought months before it sells. | Mitindo hununuliwa miezi kabla ya kuuzwa.', groups: [
    g('Achats | Purchasing | Ununuzi', 'Commander une courbe de tailles, pas un carton au hasard. | Order a size curve, not a random carton. | Agiza mgawanyo wa saizi, si katoni bila mpango.', 'Offres comparées; Précommandes; Assortiments définis; Écarts et avoirs; Coûts d’importation | Offers compared; Pre-orders; Defined assortments; Differences and credits; Import costs | Ofa kulinganishwa; Oda za mapema; Mgawanyo uliowekwa; Tofauti na mikopo; Gharama za kuagiza'),
    g('Stock par variante | Stock by variant | Hifadhi kwa aina', 'Le stock se lit en tailles, pas en total. | Stock reads in sizes, not in totals. | Hifadhi husomwa kwa saizi, si jumla.', 'Par taille, couleur et collection; Réservé et en transit; Retours et abîmés; Rotation | By size, colour and collection; Reserved and in transit; Returns and damaged; Turnover | Kwa saizi, rangi na mkusanyiko; Iliyohifadhiwa na njiani; Marejesho na zilizoharibika; Mzunguko'),
    g('Inventaires et transferts | Counts and transfers | Hesabu na uhamisho', 'Un scan par étiquette, une boutique en une matinée. | One scan per tag, a shop in a morning. | Skani moja kwa lebo, duka asubuhi moja.', 'Comptage au scan; Transferts entre boutiques; Écarts par variante; Ajustements validés | Counting by scan; Transfers between shops; Differences by variant; Adjustments approved | Kuhesabu kwa skani; Uhamisho kati ya maduka; Tofauti kwa aina; Marekebisho huidhinishwa'),
  ] },
  { id: 'salon', title: 'La vente et la relation | Sales and relationship | Mauzo na uhusiano', lead: 'Un vestiaire, un conseil, une fidélité. | A wardrobe, advice, loyalty. | Kabati, ushauri, uaminifu.', groups: [
    g('Vente | Sales | Mauzo', 'En boutique, en événement ou à distance. | In the shop, at an event or remotely. | Dukani, kwenye tukio au kwa mbali.', 'Modèle, taille, couleur; Remises et avantages; Paiements; Commandes et réservations; Retours et avoirs | Model, size, colour; Discounts and benefits; Payments; Orders and reservations; Returns and credits | Modeli, saizi, rangi; Punguzo na manufaa; Malipo; Oda na uhifadhi; Marejesho na mikopo'),
    g('Clientèle suivie | Client relations | Uhusiano na wateja', 'Sa taille, sa couleur, sa liste d’envies. | Their size, colour and wish list. | Saizi, rangi na orodha ya matamanio.', 'Préférences déclarées; Tailles habituelles; Réservations; Récompenses; Échanges passés | Stated preferences; Usual sizes; Reservations; Rewards; Past exchanges | Mapendeleo; Saizi za kawaida; Uhifadhi; Zawadi; Mabadilishano ya awali'),
    g('Vente aux revendeurs | Selling to resellers | Kuuzia wauzaji', 'Des séries complètes, à leur tarif. | Complete runs, at their price. | Seti kamili, kwa bei yao.', 'Catalogue professionnel; Prix par volume et carton; Crédit et échéances; Préparation et livraison | Business catalogue; Prices by volume and carton; Credit and due dates; Preparation and delivery | Orodha ya biashara; Bei kwa kiasi na katoni; Mkopo na tarehe; Maandalizi na uwasilishaji'),
  ] },
  { id: 'maison', title: 'La maison | The house | Biashara', lead: 'Le style ne dispense pas des comptes. | Style does not excuse you from accounting. | Mtindo hauondoi hesabu.', groups: [
    g('Finance | Finance | Fedha', 'La saison a-t-elle été rentable, soldes comprises ? | Was the season profitable, sales included? | Je, msimu ulikuwa na faida, pamoja na punguzo?', 'Marges par collection; Effet des démarques; Trésorerie et dépenses; Créances et dettes | Margins by collection; Effect of markdowns; Cash and expenses; Receivables and payables | Faida kwa mkusanyiko; Athari za punguzo; Fedha na matumizi; Madeni'),
    g('Équipes | Teams | Timu', 'Vendeurs, caissiers, acheteurs, préparateurs. | Sales staff, cashiers, buyers, pickers. | Wauzaji, wahudumu, wanunuzi, waandaaji.', 'Affectations; Objectifs; Activités du jour; Performance | Assignments; Targets; Daily activities; Performance | Ugawaji; Malengo; Shughuli za siku; Utendaji'),
    g('Contrôle | Control | Udhibiti', 'Une remise exceptionnelle porte un nom. | An exceptional discount carries a name. | Punguzo la kipekee lina jina la mhusika.', 'Prix et remises; Annulations; Caisse; Historique complet | Prices and discounts; Cancellations; Till; Full history | Bei na punguzo; Ughairi; Kaunta; Historia kamili'),
  ] },
];

export const CREATE = [
  step('Le modèle | The model | Modeli', 'Marque, catégorie, collection. | Brand, category, collection. | Chapa, kundi, mkusanyiko.'),
  step('Le caractère | The character | Sifa', 'Coupe, matière, motif. | Cut, fabric, pattern. | Mkato, kitambaa, muundo.'),
  step('Les déclinaisons | Variations | Aina', 'Tailles et couleurs en une grille. | Sizes and colours in a grid. | Saizi na rangi katika jedwali.'),
  step('Les étiquettes | Tags | Lebo', 'Un code-barres par variante. | One barcode per variant. | Msimbopau kwa kila aina.'),
  step('Le prix | Price | Bei', 'Coût, prix et marge. | Cost, price and margin. | Gharama, bei na faida.'),
  step('Les seuils | Thresholds | Viwango', 'Par taille si besoin. | By size if needed. | Kwa saizi ikihitajika.'),
  step('La mise en vente | On sale | Kuuzwa', 'La pièce est validée. | The piece is approved. | Kipande huidhinishwa.'),
];
export const SUPPLY = [
  step('Regarder la saison | Look at the season | Tazama msimu', 'Ventes passées et objectifs. | Past sales and targets. | Mauzo ya awali na malengo.'),
  step('Choisir | Select | Chagua', 'Fournisseurs et modèles. | Suppliers and models. | Wasambazaji na modeli.'),
  step('Répartir | Split | Gawanya', 'Tailles et couleurs. | Sizes and colours. | Saizi na rangi.'),
  step('Commander | Order | Agiza', 'Ou précommander. | Or pre-order. | Au agiza mapema.'),
  step('Recevoir | Receive | Pokea', 'Modèle par modèle. | Model by model. | Modeli kwa modeli.'),
  step('Contrôler | Check | Kagua', 'Tailles, étiquettes, qualité visible. | Sizes, tags, visible quality. | Saizi, lebo, ubora unaoonekana.'),
  step('Chiffrer | Cost | Gharimu', 'Le coût réel est enregistré. | The real cost is recorded. | Gharama halisi huandikwa.'),
  step('Exposer | Display | Onyesha', 'La nouveauté entre en boutique. | The new arrival enters the shop. | Bidhaa mpya huingia dukani.'),
];
export const SALE = [
  step('Accueillir | Welcome | Karibisha', 'Une envie, une occasion. | A wish, an occasion. | Hamu, tukio.'),
  step('Trouver | Find | Tafuta', 'Le modèle, puis ses voisins. | The model, then its neighbours. | Modeli, kisha zinazofanana.'),
  step('Ajuster | Fit | Rekebisha', 'La taille et la couleur. | Size and colour. | Saizi na rangi.'),
  step('Chercher ailleurs | Look elsewhere | Tafuta kwingine', 'Si elle manque ici. | If it is missing here. | Ikikosekana hapa.'),
  step('Assortir | Match | Oanisha', 'L’accessoire qui complète. | The accessory that completes it. | Kifaa kinachokamilisha.'),
  step('Encaisser | Take payment | Pokea malipo', 'Avantages appliqués. | Benefits applied. | Manufaa hutumika.'),
  step('Fidéliser | Build loyalty | Jenga uaminifu', 'La taille est retenue, avec son accord. | The size is kept, with consent. | Saizi huhifadhiwa, kwa ridhaa.'),
];
export const B2B = [
  step('Recevoir le revendeur | Welcome the reseller | Mpokee muuzaji', 'Son compte et ses conditions. | Their account and terms. | Akaunti na masharti yake.'),
  step('Composer | Compose | Unganisha', 'Modèles et séries de tailles. | Models and size runs. | Modeli na seti za saizi.'),
  step('Appliquer le tarif | Apply the price | Weka bei', 'Selon le volume. | By volume. | Kwa kiasi.'),
  step('Contrôler | Check | Hakiki', 'Stock et crédit. | Stock and credit. | Hifadhi na mkopo.'),
  step('Confirmer | Confirm | Thibitisha', 'Le devis devient commande. | The quote becomes an order. | Nukuu huwa oda.'),
  step('Préparer | Prepare | Andaa', 'Variante par variante. | Variant by variant. | Aina kwa aina.'),
  step('Expédier | Ship | Tuma', 'Cartons identifiés. | Labelled cartons. | Katoni zenye lebo.'),
  step('Encaisser | Collect | Kusanya', 'Facture et échéance suivies. | Invoice and due date followed. | Ankara na tarehe hufuatiliwa.'),
];
export const SEASON_END = [
  step('Compter ce qui reste | Count what is left | Hesabu kilichobaki', 'Par modèle, taille et boutique. | By model, size and shop. | Kwa modeli, saizi na duka.'),
  step('Regrouper | Regroup | Kusanya pamoja', 'Les séries incomplètes se rejoignent. | Broken runs are reunited. | Seti zisizo kamili huunganishwa.'),
  step('Choisir l’action | Choose the action | Chagua hatua', 'Mise en avant, transfert ou démarque. | Highlight, transfer or markdown. | Kuonyesha, kuhamisha au kupunguza bei.'),
  step('Fixer les règles | Set the rules | Weka kanuni', 'Dates, cumul et marge minimale. | Dates, stacking and minimum margin. | Tarehe, mrundikano na faida ya chini.'),
  step('Vendre | Sell | Uza', 'Les prix changent partout ensemble. | Prices change everywhere together. | Bei hubadilika kila mahali pamoja.'),
  step('Tirer la leçon | Learn | Jifunze', 'Elle guide les achats suivants. | It guides the next purchases. | Huongoza ununuzi unaofuata.'),
];
export const EXCEPTIONS = [
  row('La taille n’existe plus | The size is gone | Saizi imeisha', 'Recherche dans le réseau, réservation ou commande. | Search across the network, reservation or order. | Tafuta kwenye mtandao, hifadhi au agiza.'),
  row('Mauvaise couleur livrée | Wrong colour delivered | Rangi isiyo sahihi imeletwa', 'Réception en attente, échange ou avoir. | Receipt on hold, exchange or credit. | Mapokezi husubiri, kubadilisha au mkopo.'),
  row('Étiquette manquante | Missing tag | Lebo haipo', 'La variante est retrouvée, l’étiquette réimprimée. | The variant is found, the tag reprinted. | Aina hupatikana, lebo huchapishwa tena.'),
  row('Retour sans ticket | Return without receipt | Rejesho bila risiti', 'Recherche par client, décision d’un responsable. | Search by customer, manager’s decision. | Tafuta kwa mteja, uamuzi wa msimamizi.'),
  row('Pièce unique déjà vendue | Unique piece already sold | Kipande cha pekee kimeuzwa', 'Elle est bloquée partout dès la première vente. | It is blocked everywhere from the first sale. | Huzuiwa kila mahali baada ya kuuzwa.'),
  row('Commande partiellement prête | Order partly ready | Oda iko tayari kwa sehemu', 'Livraison partielle ou attente, au choix du client. | Partial delivery or wait, as the customer prefers. | Uwasilishaji wa sehemu au kusubiri, kwa chaguo la mteja.'),
  row('Transfert jamais reçu | Transfer never received | Uhamisho haujapokelewa', 'Alerte et recherche entre les deux boutiques. | Alert and search between both shops. | Tahadhari na utafutaji kati ya maduka.'),
];
export const DASHBOARDS = [
  g('Direction | Management | Uongozi', 'La saison en une page. | The season on one page. | Msimu kwenye ukurasa mmoja.', 'Ventes, marge, panier; Valeur du stock; Invendus et démarques; Boutiques comparées | Sales, margin, basket; Stock value; Unsold and markdowns; Shops compared | Mauzo, faida, kikapu; Thamani ya hifadhi; Zisizouzwa na punguzo; Maduka kulinganishwa'),
  g('Collections | Collections | Mikusanyiko', 'Celles qui trouvent leur public. | The ones that find their audience. | Zinazopata wateja wake.', 'Écoulement; Stock restant; Marge par période; Pièces demandées | Sell-through; Remaining stock; Margin by period; Requested pieces | Kiwango cha kuuzika; Hifadhi iliyobaki; Faida kwa kipindi; Vipande vinavyoombwa'),
  g('Tailles et couleurs | Sizes and colours | Saizi na rangi', 'La courbe réelle de votre clientèle. | Your customers’ real curve. | Mgawanyo halisi wa wateja wako.', 'Ventes par taille; Ventes par couleur; Tailles manquantes; Équilibre des assortiments | Sales by size; Sales by colour; Missing sizes; Assortment balance | Mauzo kwa saizi; Mauzo kwa rangi; Saizi zinazokosekana; Uwiano wa uteuzi'),
  g('Marques | Brands | Chapa', 'À renforcer, à garder, à quitter. | To strengthen, keep or drop. | Za kuimarisha, kubaki au kuacha.', 'Ventes et marge; Volume; Rotation; Meilleures références | Sales and margin; Volume; Turnover; Best references | Mauzo na faida; Kiasi; Mzunguko; Bidhaa bora'),
  g('Stock | Stock | Hifadhi', 'L’argent suspendu aux cintres. | Money hanging on the rails. | Fedha zilizoning’inia kwenye hanga.', 'Couverture; Dormants; Ruptures; Écarts | Coverage; Dormant; Shortages; Differences | Muda; Zilizolala; Upungufu; Tofauti'),
  g('Démarques | Markdowns | Punguzo', 'Ce qu’une remise a vraiment rapporté. | What a discount really earned. | Punguzo lilileta nini kweli.', 'Remises accordées; Marge après remise; Campagnes; Reste à écouler | Discounts granted; Margin after discount; Campaigns; Left to clear | Punguzo zilizotolewa; Faida baada ya punguzo; Kampeni; Kilichobaki'),
  g('Clientèle | Customers | Wateja', 'Votre vestiaire de fidèles. | Your wardrobe of regulars. | Wateja wako waaminifu.', 'Nouveaux et récurrents; Fréquence; Panier; Campagnes | New and returning; Frequency; Basket; Campaigns | Wapya na wanaorudi; Mara; Kikapu; Kampeni'),
  g('Vente en gros | Wholesale | Jumla', 'Les revendeurs qui comptent. | The resellers that matter. | Wauzaji muhimu.', 'Par revendeur et territoire; Commandes en attente; Délais; Créances | By reseller and territory; Pending orders; Lead times; Receivables | Kwa muuzaji na eneo; Oda zinazosubiri; Muda; Madeni'),
];
export const KPIS = [
  row('Taux d’écoulement | Sell-through | Kiwango cha kuuzika', 'Savoir si la collection plaît | Know whether the collection appeals | Kujua kama mkusanyiko unapendwa'),
  row('Ventes au prix plein | Full-price sales | Mauzo ya bei kamili', 'Mesurer ce qui part sans remise | Measure what sells without a discount | Kupima kinachouzwa bila punguzo'),
  row('Taux de démarque | Markdown rate | Kiwango cha punguzo', 'Mesurer le poids des remises | Measure the weight of discounts | Kupima uzito wa punguzo'),
  row('Disponibilité des tailles | Size availability | Upatikanaji wa saizi', 'Ne pas décevoir en cabine | Avoid fitting-room disappointment | Kutomkatisha tamaa mteja'),
  row('Rupture par variante | Stockout by variant | Upungufu kwa aina', 'Voir le trou derrière le total | See the gap behind the total | Kuona pengo nyuma ya jumla'),
  row('Stock sur ventes | Stock-to-sales | Hifadhi kwa mauzo', 'Équilibrer achats et demande | Balance purchasing and demand | Kusawazisha ununuzi na mahitaji'),
  KPI.turnover, KPI.margin, KPI.basket, KPI.items,
  row('Retours et échanges | Returns and exchanges | Marejesho na kubadilisha', 'Repérer une coupe qui taille mal | Spot a cut that fits badly | Kutambua mkato usiofaa'),
  KPI.dormant,
];
export const ROLES = [
  g('Direction | Management | Uongozi', 'Juger la saison à mi-parcours, pas à la fin. | Judge the season midway, not at the end. | Pima msimu katikati, si mwishoni.', 'Collections et marges; Boutiques; Démarques à valider; Alertes | Collections and margins; Shops; Markdowns to approve; Alerts | Mikusanyiko na faida; Maduka; Punguzo za kuidhinisha; Tahadhari'),
  g('Responsable de boutique | Shop manager | Msimamizi wa duka', 'L’équipe, la vitrine et les tailles qui manquent. | The team, the window and the missing sizes. | Timu, dirisha na saizi zinazokosekana.', 'Ventes du jour; Réassort; Échanges; Planning | Today’s sales; Restocking; Exchanges; Schedule | Mauzo ya leo; Ujazaji; Kubadilisha; Ratiba'),
  g('Vendeur et conseiller | Sales staff and stylist | Muuzaji na mshauri', 'Ne plus disparaître dix minutes en réserve. | No more vanishing into the storeroom for ten minutes. | Hakuna tena kupotea stoo dakika kumi.', 'Tailles et couleurs; Autres boutiques; Réservations; Envies des clients | Sizes and colours; Other shops; Reservations; Customer wishes | Saizi na rangi; Maduka mengine; Uhifadhi; Matamanio ya wateja'),
  g('Caissier | Cashier | Mhudumu wa kaunta', 'L’échange se fait en moins de mots. | Exchanges take fewer words. | Kubadilisha kwa maneno machache.', 'Scan de l’étiquette; Avantages; Échanges et avoirs; Clôture | Tag scan; Benefits; Exchanges and credits; Closing | Skani ya lebo; Manufaa; Kubadilisha na mikopo; Ufungaji'),
  g('Acheteur | Buyer | Mnunuzi', 'Acheter la bonne courbe de tailles. | Buy the right size curve. | Nunua mgawanyo sahihi wa saizi.', 'Historique par variante; Offres; Précommandes; Arrivages | History by variant; Offers; Pre-orders; Arrivals | Historia kwa aina; Ofa; Oda za mapema; Mizigo'),
  g('Gestionnaire de stock | Stock manager | Msimamizi wa hifadhi', 'Des cintres et des chiffres d’accord. | Rails and figures that agree. | Hanga na takwimu zinazolingana.', 'Réceptions; Inventaires; Transferts; Écarts | Receipts; Counts; Transfers; Differences | Mapokezi; Hesabu; Uhamisho; Tofauti'),
  g('Commercial | Sales rep | Wakala wa mauzo', 'La collection à présenter aux revendeurs. | The collection to show resellers. | Mkusanyiko wa kuonyesha wauzaji.', 'Visites; Catalogue et tarifs; Commandes; Objectifs | Visits; Catalogue and prices; Orders; Targets | Ziara; Orodha na bei; Oda; Malengo'),
];
export const APPLICATIONS = [
  e('Espace central | Central workspace | Eneo kuu', same('Okapi Boutique Web'), 'La collection, les boutiques et les comptes. | The collection, the shops and the accounts. | Mkusanyiko, maduka na hesabu.', 'Articles et collections; Marques et fournisseurs; Achats et stocks; Ventes et clients; Finance et rapports | Items and collections; Brands and suppliers; Purchasing and stock; Sales and customers; Finance and reports | Bidhaa na mikusanyiko; Chapa na wasambazaji; Ununuzi na hifadhi; Mauzo na wateja; Fedha na ripoti'),
  APP.pos('La grille des tailles s’ouvre au scan. | The size grid opens on scan. | Jedwali la saizi hufunguka kwa skani.', 'Tailles et couleurs; Remises; Échanges et retours; Paiements; Clôture | Sizes and colours; Discounts; Exchanges and returns; Payments; Closing | Saizi na rangi; Punguzo; Kubadilisha na marejesho; Malipo; Ufungaji'),
  APP.operations('L’arrivage déballé, étiqueté, exposé. | The delivery unpacked, tagged, displayed. | Mzigo umefunguliwa, umewekwa lebo, umeonyeshwa.', 'Réceptions; Inventaires; Transferts; Tâches | Receipts; Counts; Transfers; Tasks | Mapokezi; Hesabu; Uhamisho; Kazi'),
  e('Revendeurs | Resellers | Wauzaji', same('Okapi Fashion & Wholesale Portal'), 'Votre collection, ouverte aux professionnels. | Your collection, open to professionals. | Mkusanyiko wako, wazi kwa wataalamu.', 'Catalogue professionnel; Devis; Commandes; Livraisons | Business catalogue; Quotes; Orders; Deliveries | Orodha ya biashara; Nukuu; Oda; Uwasilishaji'),
  APP.business('Les saisons comparées d’une année à l’autre. | Seasons compared from year to year. | Misimu kulinganishwa mwaka hadi mwaka.', 'Rentabilité; Organisation; Équipes; Finance | Profitability; Organisation; Teams; Finance | Faida; Mpangilio; Timu; Fedha'),
  APP.desktop('Pour préparer une collection entière au calme. | To prepare a whole collection in peace. | Kuandaa mkusanyiko mzima kwa utulivu.', 'Grilles de variantes; Prix; Achats; Contrôles | Variant grids; Prices; Purchasing; Checks | Jedwali la aina; Bei; Ununuzi; Ukaguzi'),
];
export const MOBILE = [
  g(same('Okapi Sales Associate Mobile'), 'La réserve et les autres boutiques, depuis la cabine. | The storeroom and other shops, from the fitting room. | Stoo na maduka mengine, kutoka chumba cha kujaribia.', 'Tailles et couleurs; Autres magasins; Réservation; Objectifs | Sizes and colours; Other stores; Reservation; Targets | Saizi na rangi; Maduka mengine; Uhifadhi; Malengo'),
  g(same('Okapi Boutique Mobile'), 'Pour les responsables. | For managers. | Kwa wasimamizi.', 'Ventes; Stocks; Collections; Alertes | Sales; Stock; Collections; Alerts | Mauzo; Hifadhi; Mikusanyiko; Tahadhari'),
  g(same('Okapi POS Mobile'), 'Pop-up, salons et ventes privées. | Pop-ups, fairs and private sales. | Pop-up, maonyesho na mauzo ya faragha.', 'Recherche; Variantes; Panier; Encaissement | Search; Variants; Basket; Payment | Utafutaji; Aina; Kikapu; Malipo'),
  g(same('Okapi Operations Mobile'), 'Derrière le rideau. | Behind the curtain. | Nyuma ya pazia.', 'Réception; Inventaire; Transfert; Réassort | Receiving; Counts; Transfer; Restocking | Mapokezi; Hesabu; Uhamisho; Ujazaji'),
  g(same('Okapi Sales Mobile'), 'Pour présenter la collection en visite. | To present the collection on visits. | Kuonyesha mkusanyiko kwenye ziara.', 'Revendeurs; Catalogue; Devis et commandes; Suivi | Resellers; Catalogue; Quotes and orders; Follow-up | Wauzaji; Orodha; Nukuu na oda; Ufuatiliaji'),
  APP.warehouse, APP.delivery,
  g(same('Okapi Management Mobile'), 'Le réseau, entre deux rendez-vous. | The network, between two meetings. | Mtandao, kati ya mikutano miwili.', 'Tableaux de bord; Alertes; Résultats; Boutiques | Dashboards; Alerts; Results; Shops | Dashibodi; Tahadhari; Matokeo; Maduka'),
  APP.consumer('Faire voir la collection avant la visite. | Show the collection before the visit. | Onyesha mkusanyiko kabla ya ziara.'),
];
export const COPILOT = [
  group('La collection | The collection | Mkusanyiko', 'Quelles collections sont les plus rentables ?; Quels modèles risquent de rester invendus ? | Which collections are most profitable?; Which models may stay unsold? | Mikusanyiko ipi ina faida zaidi?; Modeli zipi huenda zisiuzwe?'),
  group('Les variantes | Variants | Aina', 'Quelles tailles sont les plus demandées ?; Quelles couleurs sont en rupture ? | Which sizes are most in demand?; Which colours are out of stock? | Saizi zipi zinahitajika zaidi?; Rangi zipi zimeisha?'),
  group('Les boutiques | The shops | Maduka', 'Quelle boutique obtient les meilleurs résultats ?; Que faut-il réapprovisionner ? | Which shop gets the best results?; What needs restocking? | Duka gani lina matokeo bora?; Nini kinahitaji kujazwa?'),
];
export const INTELLIGENCE = [
  g('Tailles et assortiments | Sizes and assortments | Saizi na uteuzi', 'La prochaine commande ressemble à vos clients. | The next order looks like your customers. | Oda ijayo inafanana na wateja wako.', 'Répartition conseillée; Différences entre boutiques; Couleurs demandées | Suggested split; Differences between shops; Colours in demand | Mgawanyo unaopendekezwa; Tofauti kati ya maduka; Rangi zinazotakiwa'),
  g('Demande | Demand | Mahitaji', 'Par modèle, saison et événement. | By model, season and event. | Kwa modeli, msimu na tukio.', 'Historique; Tendances observées; Événements connus | History; Observed trends; Known events | Historia; Mwelekeo; Matukio yanayojulikana'),
  g('Collections | Collections | Mikusanyiko', 'Celle qui monte, celle qui s’essouffle. | The one rising, the one fading. | Unaopanda na unaofifia.', 'Croissance et recul; Invendus prévisibles; Meilleures pièces | Growth and decline; Likely unsold; Best pieces | Ukuaji na kushuka; Zisizotarajiwa kuuzwa; Vipande bora'),
  g('Démarques | Markdowns | Punguzo', 'Parfois, la bonne décision est de ne rien baisser. | Sometimes the right decision is to mark nothing down. | Wakati mwingine uamuzi sahihi ni kutopunguza.', 'Démarquer, transférer, mettre en avant; Maintenir le prix; Marge et stock pris en compte | Mark down, transfer, highlight; Hold the price; Margin and stock considered | Punguza, hamisha, onyesha; Dumisha bei; Faida na hifadhi huzingatiwa'),
  g('Clientèle | Customers | Wateja', 'La bonne invitation à la bonne personne. | The right invitation to the right person. | Mwaliko sahihi kwa mtu sahihi.', 'Préférences déclarées; Habitudes; Offres pertinentes | Stated preferences; Habits; Relevant offers | Mapendeleo; Tabia; Ofa zinazofaa'),
  g('Revendeurs | Resellers | Wauzaji', 'Anticiper leurs commandes de saison. | Anticipate their seasonal orders. | Tarajia oda zao za msimu.', 'Commandes prévues; Clients inactifs; Territoires; Modèles demandés | Expected orders; Inactive customers; Territories; Models in demand | Oda zinazotarajiwa; Wateja wasio hai; Maeneo; Modeli zinazotakiwa'),
  g('Anomalies | Anomalies | Kasoro', 'Un signal à vérifier, sans jugement. | A signal to check, without judgement. | Ishara ya kuhakiki, bila hukumu.', 'Remises excessives; Retours inhabituels; Mouvements atypiques | Excessive discounts; Unusual returns; Atypical movements | Punguzo kupita kiasi; Marejesho yasiyo ya kawaida; Miendo isiyo ya kawaida'),
];
export const RULES = [
  row('Une taille est épuisée | A size sells out | Saizi imeisha', 'Alerte, puis recherche dans le réseau | Alert, then search across the network | Tahadhari, kisha tafuta kwenye mtandao'),
  row('La saison se termine | The season ends | Msimu unaisha', 'Analyse de liquidation préparée | Clearance analysis prepared | Uchambuzi wa kumaliza huandaliwa'),
  row('Une pièce ne bouge plus | A piece stops moving | Kipande hakiuziki', 'Une action commerciale est proposée | A commercial action is proposed | Hatua ya mauzo hupendekezwa'),
  row('Réception non conforme | Non-compliant delivery | Mapokezi yasiyo sahihi', 'Une vérification s’ouvre | A check is opened | Uhakiki hufunguliwa'),
  row('Commande de revendeur validée | Reseller order approved | Oda ya muuzaji imeidhinishwa', 'La préparation démarre | Preparation starts | Maandalizi huanza'),
  row('Seuil de fidélité atteint | Loyalty threshold reached | Kiwango cha uaminifu kimefikiwa', 'La récompense est attribuée | The reward is granted | Zawadi hutolewa'),
  row('Transfert non reçu | Transfer not received | Uhamisho haujapokelewa', 'Les deux boutiques sont alertées | Both shops are alerted | Maduka yote mawili hupewa tahadhari'),
  row('Remise exceptionnelle | Exceptional discount | Punguzo la kipekee', 'Une validation est demandée | Approval is requested | Idhini huombwa'),
];
export const OFFERS = [
  e('Boutique indépendante | Independent boutique | Boutique huru', same('Okapi Boutique Lite'), 'Tailles, couleurs et caisse, dès le premier jour. | Sizes, colours and till, from day one. | Saizi, rangi na kaunta, tangu siku ya kwanza.', 'Catalogue et variantes; Ventes et caisse; Stocks et achats; Clients; Rapports essentiels | Catalogue and variants; Sales and till; Stock and purchasing; Customers; Essential reports | Orodha na aina; Mauzo na kaunta; Hifadhi na ununuzi; Wateja; Ripoti muhimu'),
  e('Boutique spécialisée | Specialist boutique | Boutique maalumu', same('Okapi Boutique Professional'), 'Les saisons, les marques et les fidèles. | Seasons, brands and regulars. | Misimu, chapa na wateja waaminifu.', 'Collections et saisons; Variantes avancées; Démarques; Fidélisation; Équipes; Analyses | Collections and seasons; Advanced variants; Markdowns; Loyalty; Teams; Analyses | Mikusanyiko na misimu; Aina za kina; Punguzo; Uaminifu; Timu; Uchambuzi'),
  e('Réseaux et distribution | Networks and distribution | Mitandao na usambazaji', same('Okapi Boutique Business / Advanced'), 'Plusieurs boutiques, des revendeurs, un entrepôt. | Several shops, resellers, a warehouse. | Maduka kadhaa, wauzaji, ghala.', 'Boutiques et entrepôts; Transferts; Tarifs professionnels; Achats centralisés; Reporting consolidé; Intelligence avancée | Shops and warehouses; Transfers; Business prices; Central purchasing; Consolidated reporting; Advanced intelligence | Maduka na maghala; Uhamisho; Bei za biashara; Ununuzi wa kati; Ripoti za pamoja; Intelligence ya juu'),
  e('Groupes et enseignes | Groups and brands | Vikundi na chapa', same('Okapi Boutique Enterprise'), 'Des univers de marque sous une même direction. | Brand worlds under one management. | Chapa mbalimbali chini ya uongozi mmoja.', 'Multi-entités; Franchises; Distribution étendue; Pilotage consolidé; Accompagnement dédié | Multi-entity; Franchises; Extended distribution; Consolidated view; Dedicated support | Taasisi nyingi; Franchise; Usambazaji mpana; Mtazamo wa pamoja; Msaada maalumu'),
];
export const ONBOARDING = [
  step('Comprendre le style | Understand the style | Elewa mtindo', 'Vos catégories, marques et saisons. | Your categories, brands and seasons. | Makundi, chapa na misimu yako.'),
  step('Tailler les grilles | Shape the grids | Panga majedwali', 'Tailles, couleurs et pointures de chaque marque. | Sizes, colours and shoe sizes for each brand. | Saizi, rangi na saizi za viatu kwa kila chapa.'),
  step('Reprendre l’existant | Bring in the existing | Hamisha zilizopo', 'Articles, prix, stocks, clients et collections. | Items, prices, stock, customers and collections. | Bidhaa, bei, hifadhi, wateja na mikusanyiko.'),
  step('Écrire les règles | Write the rules | Andika kanuni', 'Échanges, retours, démarques et validations. | Exchanges, returns, markdowns and approvals. | Kubadilisha, marejesho, punguzo na idhini.'),
  step('Placer les boutiques | Set up the shops | Panga maduka', 'Équipes, caisses, réserves et responsabilités. | Teams, tills, storerooms and responsibilities. | Timu, kaunta, stoo na majukumu.'),
  step('Former | Train | Funza', 'Sur de vraies pièces, avec de vraies étiquettes. | On real pieces, with real tags. | Kwa vipande halisi, na lebo halisi.'),
  step('Répéter | Rehearse | Fanya mazoezi', 'Une vente, un échange de taille, un transfert, une clôture. | A sale, a size exchange, a transfer, a closing. | Uuzaji, kubadilisha saizi, uhamisho, ufungaji.'),
  step('Lever le rideau | Raise the curtain | Fungua pazia', 'Et rester à vos côtés pour la première saison. | And stay by your side for the first season. | Na kubaki nawe msimu wa kwanza.'),
];
export const GROWTH = [
  e('Une vitrine | One window | Dirisha moja', 'Boutique indépendante | Independent boutique | Boutique huru', 'Une adresse que l’on vous recommande. | An address people recommend. | Duka linalopendekezwa.', 'Variantes; Ventes; Fidèles | Variants; Sales; Regulars | Aina; Mauzo; Wateja waaminifu'),
  e('Des vitrines | Several windows | Madirisha kadhaa', 'Réseau de boutiques | Shop network | Mtandao wa maduka', 'La bonne taille se trouve toujours quelque part. | The right size is always somewhere. | Saizi sahihi daima iko mahali.', 'Catalogue partagé; Transferts; Prix communs ou propres | Shared catalogue; Transfers; Shared or own prices | Orodha ya pamoja; Uhamisho; Bei za pamoja au zake'),
  e('Des régions | Regions | Kanda', 'Organisation régionale | Regional organisation | Shirika la kikanda', 'Des directions proches du terrain. | Management close to the field. | Uongozi karibu na maduka.', 'Suivi local; Approvisionnement; Comparaison | Local follow-up; Supply; Comparison | Ufuatiliaji wa ndani; Ugavi; Ulinganisho'),
  e('Des revendeurs | Resellers | Wauzaji', 'Grossiste et distributeur | Wholesaler and distributor | Jumla na msambazaji', 'La collection voyage plus loin que vous. | The collection travels further than you. | Mkusanyiko unasafiri mbali kuliko wewe.', 'Entrepôt; Territoires; Commerciaux | Warehouse; Territories; Sales reps | Ghala; Maeneo; Mawakala'),
  e('Des partenaires | Partners | Washirika', 'Franchise | Franchise | Franchise', 'Une image commune, des entrepreneurs locaux. | A shared image, local owners. | Taswira moja, wamiliki wa ndani.', 'Règles communes; Prix par site; Standards | Shared rules; Prices by site; Standards | Kanuni za pamoja; Bei kwa tawi; Viwango'),
  e('Des enseignes | Brands | Chapa', 'Groupe multimarque et Enterprise | Multi-brand group and Enterprise | Kikundi cha chapa nyingi na Enterprise', 'Des styles différents, une gestion commune. | Different styles, common management. | Mitindo tofauti, usimamizi wa pamoja.', 'Collections distinctes; Indicateurs propres; Vision consolidée | Distinct collections; Own indicators; Consolidated view | Mikusanyiko tofauti; Viashiria vyake; Mtazamo wa pamoja'),
];
