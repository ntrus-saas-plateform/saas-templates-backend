/** Facts of the product, from « Dossier 10 — Okapi Supermarket ». */
import { APP, e, g, group, KPI, row, same, step } from '../retail-kit.mjs';

export const STORES = [
  g('Supermarché de proximité | Neighbourhood supermarket | Supermarket ya mtaani', 'Tout pour la maison, à dix minutes à pied. | Everything for the home, within walking distance. | Yote ya nyumbani, karibu nawe.', 'Épicerie, frais et boissons; Surgelés et laitages; Hygiène et entretien; Bébé et ménage | Grocery, fresh and drinks; Frozen and dairy; Hygiene and cleaning; Baby and household | Vyakula, safi na vinywaji; Zilizogandishwa na maziwa; Usafi; Watoto na nyumbani'),
  g('Moyenne et grande surface | Mid-size and large store | Duka la kati na kubwa', 'Des chefs de rayon, des réserves, une ligne de caisses. | Department heads, storerooms, a line of tills. | Wakuu wa rafu, stoo, safu ya kaunta.', 'Assortiment étendu; Stock par emplacement; Réassort planifié; Performance par rayon | Wide range; Stock by location; Planned restocking; Performance by department | Bidhaa nyingi; Hifadhi kwa eneo; Ujazaji uliopangwa; Utendaji kwa rafu'),
  g('Hypermarché | Hypermarket | Hypermarket', 'Du poisson frais au téléviseur, sous le même toit. | From fresh fish to televisions, under one roof. | Kutoka samaki hadi televisheni, chini ya paa moja.', 'Boucherie, poissonnerie, boulangerie; Électroménager et mobilier; Textile et chaussures; Jardin, jouets et auto | Butchery, fish, bakery; Appliances and furniture; Clothing and shoes; Garden, toys and car | Nyama, samaki, mikate; Vifaa vya umeme na samani; Nguo na viatu; Bustani, vichezeo na magari'),
  g('Enseigne et chaîne | Banner and chain | Chapa na mtandao', 'Une politique commune, des directeurs qui décident. | A shared policy, managers who decide. | Sera ya pamoja, mameneja wanaoamua.', 'Réseaux régionaux et nationaux; Franchises; Plusieurs marques; Entrepôts centraux | Regional and national networks; Franchises; Several brands; Central warehouses | Mitandao ya kanda na taifa; Franchise; Chapa kadhaa; Maghala ya kati'),
  g('Grande surface spécialisée | Specialist superstore | Duka kubwa maalumu', 'Une famille de produits, en très grand. | One product family, on a very large scale. | Aina moja ya bidhaa, kwa ukubwa.', 'Équipement de la maison; Produits ménagers; Consommation courante; Formats mixtes | Home equipment; Household goods; Everyday goods; Mixed formats | Vifaa vya nyumbani; Bidhaa za nyumbani; Matumizi ya kila siku; Mchanganyiko'),
  g('Groupe avec distribution interne | Group with internal distribution | Kikundi chenye usambazaji wa ndani', 'Vous livrez vos propres magasins. | You deliver to your own stores. | Unawasilisha kwa maduka yako.', 'Achats en volume; Entrepôts centraux; Transferts; Coûts logistiques | Volume purchasing; Central warehouses; Transfers; Logistics costs | Ununuzi wa wingi; Maghala ya kati; Uhamisho; Gharama za usafirishaji'),
];
export const PROFILES = [
  row('Un magasin indépendant | An independent store | Duka huru', 'Catalogue, caisses et stock | Catalogue, tills and stock | Orodha, kaunta na hifadhi'),
  row('Plusieurs départements | Several departments | Idara kadhaa', 'Un responsable et un résultat par rayon | A manager and a result per department | Msimamizi na matokeo kwa kila rafu'),
  row('Un hypermarché | A hypermarket | Hypermarket', 'Des règles différentes sous un même toit | Different rules under one roof | Kanuni tofauti chini ya paa moja'),
  row('Une chaîne | A chain | Mtandao', 'Comparer, transférer, acheter ensemble | Compare, transfer, buy together | Linganisha, hamisha, nunua pamoja'),
  row('Un réseau franchisé | A franchise network | Mtandao wa franchise', 'Distinguer enseignes, prix et objectifs | Separate banners, prices and targets | Tofautisha chapa, bei na malengo'),
  row('Un groupe intégré | An integrated group | Kikundi kilichounganishwa', 'De la centrale d’achat à la livraison | From central purchasing to delivery | Kutoka ununuzi wa kati hadi uwasilishaji'),
];

export const DEPARTMENTS = [
  row('Épicerie | Grocery | Vyakula', 'Riz, pâtes, huiles, conserves | Rice, pasta, oils, tins | Mchele, tambi, mafuta, makopo', 'Du carton à l’unité | From carton to unit | Kutoka katoni hadi kimoja'),
  row('Fruits et légumes | Fruit and vegetables | Matunda na mboga', 'Frais, saisonniers | Fresh, seasonal | Safi, za msimu', 'Pesée et perte de poids | Weighing and weight loss | Kupima na kupungua uzito'),
  row('Boucherie | Butchery | Nyama', 'Viandes, découpes, préparations | Meats, cuts, preparations | Nyama, vipande, maandalizi', 'Poids, froid et dates | Weight, cold and dates | Uzito, baridi na tarehe'),
  row('Poissonnerie | Fish counter | Samaki', 'Poissons, fruits de mer | Fish, seafood | Samaki, dagaa', 'Fraîcheur et rotation rapide | Freshness and fast rotation | Usafi na mzunguko wa haraka'),
  row('Boulangerie | Bakery | Mikate', 'Pain, viennoiseries | Bread, pastries | Mikate, maandazi', 'Vente dans la journée | Same-day sale | Kuuza siku hiyohiyo'),
  row('Pâtisserie | Pastry | Keki', 'Gâteaux, desserts | Cakes, desserts | Keki, vitindamlo', 'Commandes spéciales | Special orders | Oda maalumu'),
  row('Produits laitiers | Dairy | Maziwa', 'Lait, yaourts, fromages | Milk, yoghurt, cheese | Maziwa, mtindi, jibini', 'Dates courtes | Short dates | Tarehe fupi'),
  row('Surgelés | Frozen | Zilizogandishwa', 'Produits congelés | Frozen goods | Bidhaa zilizogandishwa', 'Réserve dédiée | Dedicated storage | Stoo maalumu'),
  row('Boissons | Drinks | Vinywaji', 'Eaux, jus, sodas | Water, juice, soft drinks | Maji, juisi, soda', 'Packs, cartons, consignes | Packs, cartons, deposits | Pakiti, katoni, amana'),
  row('Hygiène | Hygiene | Usafi wa mwili', 'Soins corporels | Body care | Matunzo ya mwili', 'Références nombreuses | Many references | Bidhaa nyingi'),
  row('Entretien | Cleaning | Usafi wa nyumba', 'Détergents, produits ménagers | Detergents, household products | Sabuni, bidhaa za nyumbani', 'Formats multiples | Multiple sizes | Ukubwa mbalimbali'),
  row('Beauté | Beauty | Urembo', 'Cosmétiques et soins | Cosmetics and care | Vipodozi na matunzo', 'Teintes et démarque | Shades and shrinkage | Rangi na upotevu'),
  row('Maison | Home | Nyumbani', 'Cuisine, décoration | Kitchen, decoration | Jikoni, mapambo', 'Modèles et saisons | Models and seasons | Miundo na misimu'),
  row('Électronique | Electronics | Elektroniki', 'Accessoires et appareils | Accessories and devices | Vifaa na mashine', 'Valeur élevée | High value | Thamani kubwa'),
  row('Textile | Clothing | Nguo', 'Vêtements et accessoires | Clothes and accessories | Nguo na vifaa', 'Tailles et couleurs | Sizes and colours | Ukubwa na rangi'),
];
export const AISLE = [
  g('Une hiérarchie claire | A clear hierarchy | Mpangilio wazi', 'Du magasin jusqu’à la tablette. | From the store down to the shelf. | Kutoka duka hadi rafu.', 'Département, rayon, sous-rayon; Famille et sous-famille; Emplacement; Zone de présentation | Department, section, sub-section; Family and sub-family; Location; Display area | Idara, rafu, sehemu; Familia na familia ndogo; Eneo; Sehemu ya maonyesho'),
  g('Un responsable | One manager | Msimamizi mmoja', 'Le chef de rayon pilote le sien comme un magasin. | Department heads run theirs like a store. | Mkuu huendesha rafu yake kama duka.', 'Objectifs; Marge et stock; Réassort et pertes; Équipe | Targets; Margin and stock; Restocking and waste; Team | Malengo; Faida na hifadhi; Ujazaji na upotevu; Timu'),
  g('Le frais, à part | Fresh, on its own | Bidhaa safi, kipekee', 'Lots, dates, froid : la surveillance ne s’arrête pas. | Batches, dates, cold: the watch never stops. | Makundi, tarehe, baridi: ufuatiliaji hauachi.', 'Dates limites et de durabilité; Relevés de température; Remises anti-gaspillage; Retraits justifiés | Use-by and best-before dates; Temperature readings; Anti-waste discounts; Justified withdrawals | Tarehe za mwisho na za ubora; Vipimo vya joto; Punguzo la kuzuia taka; Uondoaji wenye sababu'),
  g('Le poids, sans écart | Weight, without a gap | Uzito, bila tofauti', 'La balance, l’étiquette et la caisse disent la même chose. | Scale, label and till say the same thing. | Mizani, lebo na kaunta husema kitu kimoja.', 'Prix au kilo; Étiquettes de pesée; Codes-barres à poids variable; Emballage déduit | Price per kilo; Weighing labels; Variable-weight barcodes; Packaging deducted | Bei kwa kilo; Lebo za kupima; Misimbopau ya uzito; Kifungashio huondolewa'),
];

export const FAMILIES = [
  { id: 'assortiment', title: 'L’assortiment | The range | Bidhaa', lead: 'Des milliers de références, une seule vérité. | Thousands of references, one truth. | Maelfu ya bidhaa, ukweli mmoja.', groups: [
    g('Référentiel central | Central master | Rejista ya kati', 'Créé une fois, juste dans chaque magasin. | Created once, right in every store. | Huundwa mara moja, sahihi kila duka.', 'Codes et désignation de caisse; Marque, famille, département; Fournisseurs principal et de secours; Taxe et marge cible; Conditionnements et variantes | Codes and till name; Brand, family, department; Main and backup suppliers; Tax and target margin; Packaging and variants | Misimbo na jina la kaunta; Chapa, familia, idara; Msambazaji mkuu na mbadala; Kodi na faida lengwa; Vifungashio na aina'),
    g('Prix | Prices | Bei', 'Le prix du rayon est le prix de la caisse. | The shelf price is the till price. | Bei ya rafu ndiyo bei ya kaunta.', 'Par magasin ou groupe; Par quantité et emballage; Tarif fidélité; Déstockage; Modifications tracées | By store or group; By quantity and pack; Loyalty price; Clearance; Tracked changes | Kwa duka au kikundi; Kwa idadi na kifungashio; Bei ya uaminifu; Kumaliza bidhaa; Mabadiliko yenye kumbukumbu'),
    g('Promotions | Promotions | Promosheni', 'Lancée à l’heure, arrêtée à l’heure, mesurée après. | Started on time, stopped on time, measured after. | Huanza kwa wakati, huisha kwa wakati, hupimwa baadaye.', 'Multiachat et offres croisées; Lancement et saison; Règles de cumul; Effet sur les volumes et la marge | Multi-buy and cross offers; Launch and season; Stacking rules; Effect on volumes and margin | Nunua zaidi na ofa mseto; Uzinduzi na msimu; Kanuni za kuchanganya; Athari kwa kiasi na faida'),
  ] },
  { id: 'flux', title: 'Les marchandises | Goods | Mizigo', lead: 'De la centrale d’achat à la tablette. | From central purchasing to the shelf. | Kutoka ununuzi wa kati hadi rafu.', groups: [
    g('Achats | Purchasing | Ununuzi', 'Par magasin, par département ou pour tout le réseau. | By store, by department or for the whole network. | Kwa duka, idara au mtandao mzima.', 'Offres et contrats; Remises sur volume; Commandes récurrentes ou urgentes; Reliquats; Litiges et avoirs | Offers and contracts; Volume discounts; Recurring or urgent orders; Backorders; Disputes and credits | Ofa na mikataba; Punguzo la kiasi; Oda za kawaida au dharura; Mabaki; Migogoro na mikopo'),
    g('Réceptions | Receiving | Mapokezi', 'Accepté, refusé, en attente, sous réserve : quatre statuts, aucun doute. | Accepted, refused, on hold, accepted with reservations: four statuses, no doubt. | Imekubaliwa, imekataliwa, inasubiri, kwa masharti: hali nne, bila shaka.', 'Sur commande ou autorisée; Quantités, prix, dates; Substitutions; Retour fournisseur | Against an order or authorised; Quantities, prices, dates; Substitutions; Supplier return | Kwa oda au idhini; Idadi, bei, tarehe; Mbadala; Kurudisha kwa msambazaji'),
    g('Stock | Stock | Hifadhi', 'En rayon, en réserve, en route. | On shelf, in the storeroom, on the way. | Rafuni, stoo, njiani.', 'Central, magasin et transit; Réservé, bloqué, quarantaine; Par lot et emplacement; Historique complet | Central, store and in transit; Reserved, blocked, quarantined; By batch and location; Full history | Kati, duka na njiani; Iliyohifadhiwa, kuzuiwa, karantini; Kwa kundi na eneo; Historia kamili'),
    g('Entrepôts et réserves | Warehouses and storerooms | Maghala na stoo', 'Chaque zone a un nom et un usage. | Every area has a name and a use. | Kila sehemu ina jina na kazi.', 'Contrôle et transit; Réserves froides et négatives; Préparation; Emplacements | Checks and transit; Chilled and frozen storage; Preparation; Locations | Ukaguzi na njiani; Stoo baridi na za kugandisha; Maandalizi; Maeneo'),
    g('Démarque et pertes | Shrinkage and waste | Upotevu', 'Un motif, une valeur, un responsable, une validation. | A reason, a value, a manager, an approval. | Sababu, thamani, msimamizi, idhini.', 'Casse et péremption; Vol constaté ou présumé; Perte de poids; Usage interne | Breakage and expiry; Known or suspected theft; Weight loss; Internal use | Kuvunjika na kuisha; Wizi uliothibitika au kushukiwa; Kupungua uzito; Matumizi ya ndani'),
  ] },
  { id: 'caisses', title: 'Les caisses et les clients | Tills and customers | Kaunta na wateja', lead: 'Dix files, une seule comptabilité. | Ten queues, one set of accounts. | Foleni kumi, hesabu moja.', groups: [
    g('Ligne de caisses | Till line | Safu ya kaunta', 'Le samedi à dix-huit heures ne fait plus peur. | Saturday at six no longer scares anyone. | Jumamosi saa kumi na mbili haiogopeshi tena.', 'Classiques, rapides, mobiles; Libre-service lorsque disponible; Balances et scanners; Paiements multiples; Bons et cartes cadeaux | Standard, express, mobile; Self-service where available; Scales and scanners; Multiple payments; Vouchers and gift cards | Za kawaida, haraka, simu; Kujihudumia inapopatikana; Mizani na skana; Malipo mengi; Vocha na kadi za zawadi'),
    g('Retours | Returns | Marejesho', 'Contrôlés, sans froisser le client. | Checked, without upsetting the customer. | Hukaguliwa, bila kumkera mteja.', 'Avec ou sans ticket selon vos règles; Échange, avoir, remboursement; Règles pour l’alimentaire; Motifs analysés | With or without receipt under your rules; Exchange, credit, refund; Food rules; Reasons analysed | Na au bila risiti kwa kanuni zako; Kubadilisha, mkopo, kurejesha; Kanuni za chakula; Sababu huchambuliwa'),
    g('Fidélité | Loyalty | Uaminifu', 'La carte qui sert vraiment. | The card people really use. | Kadi inayotumika kweli.', 'Points et récompenses; Coupons et anniversaires; Segments; Préférences respectées | Points and rewards; Coupons and birthdays; Segments; Preferences respected | Pointi na zawadi; Kuponi na siku za kuzaliwa; Makundi; Mapendeleo huheshimiwa'),
    g('Services | Services | Huduma', 'Commander, retirer, se faire livrer. | Order, collect, have it delivered. | Agiza, chukua, letewa.', 'Précommandes et commandes spéciales; Retrait et livraison; Découpe et cadeaux; Emballages réutilisables | Pre-orders and special orders; Collection and delivery; Cutting and gifts; Reusable packaging | Oda za mapema na maalumu; Kuchukua na kuletewa; Kukata na zawadi; Vifungashio vya kutumika tena'),
  ] },
  { id: 'maison', title: 'La maison | The organisation | Shirika', lead: 'Les comptes, les équipes, le matériel. | Accounts, teams, equipment. | Hesabu, timu, vifaa.', groups: [
    g('Finance et marges | Finance and margins | Fedha na faida', 'Le résultat de la boucherie, séparé de celui du textile. | The butchery’s result, separate from clothing’s. | Matokeo ya nyama, tofauti na ya nguo.', 'Résultat par département et magasin; Marge après promotion; Coût de la démarque; Dettes et rapprochements | Result by department and store; Margin after promotion; Cost of shrinkage; Payables and reconciliation | Matokeo kwa idara na duka; Faida baada ya promosheni; Gharama ya upotevu; Madeni na ulinganisho'),
    g('Équipes | Teams | Timu', 'La bonne personne au bon rayon, à la bonne heure. | The right person, in the right place, at the right time. | Mtu sahihi, mahali sahihi, wakati sahihi.', 'Plannings et présences; Congés et remplacements; Tâches; Évaluations | Schedules and attendance; Leave and cover; Tasks; Reviews | Ratiba na mahudhurio; Likizo na mbadala; Kazi; Tathmini'),
    g('Contrôle interne | Internal control | Udhibiti wa ndani', 'Chaque geste sensible a un auteur et une raison. | Every sensitive action has an author and a reason. | Kila hatua nyeti ina mtu na sababu.', 'Prix et remises; Annulations; Ajustements; Validations financières | Prices and discounts; Cancellations; Adjustments; Financial approvals | Bei na punguzo; Ughairi; Marekebisho; Idhini za fedha'),
    g('Équipements | Equipment | Vifaa', 'Un congélateur en panne n’attend pas lundi. | A broken freezer does not wait until Monday. | Friza iliyoharibika haisubiri Jumatatu.', 'Caisses, balances, terminaux; Froid; Manutention; Entretien, incidents et coûts | Tills, scales, terminals; Cold storage; Handling; Maintenance, incidents and costs | Kaunta, mizani, vituo; Baridi; Kubebea mizigo; Matengenezo, matukio na gharama'),
    g('Qualité | Quality | Ubora', 'Les règles restent celles de votre pays. | The rules remain those of your country. | Kanuni ni za nchi yako.', 'Hygiène et procédures; Traçabilité; Rappels et retraits; Incidents | Hygiene and procedures; Traceability; Recalls and withdrawals; Incidents | Usafi na taratibu; Ufuatiliaji; Kurudishwa na kuondolewa; Matukio'),
  ] },
];

export const LISTING = [
  step('Créer la fiche | Create the record | Unda rekodi', 'Une seule pour tout le réseau. | One for the whole network. | Moja kwa mtandao wote.'),
  step('Affecter | Assign | Panga', 'Département, rayon, catégorie. | Department, section, category. | Idara, rafu, kundi.'),
  step('Conditionner | Set packaging | Weka vifungashio', 'Carton, pack, unité, kilo. | Carton, pack, unit, kilo. | Katoni, pakiti, kimoja, kilo.'),
  step('Relier les fournisseurs | Link suppliers | Unganisha wasambazaji', 'Et leurs coûts. | And their costs. | Na gharama zao.'),
  step('Tarifer | Price | Weka bei', 'Prix et taxe applicable. | Price and applicable tax. | Bei na kodi husika.'),
  step('Protéger | Protect | Linda', 'Seuils et conservation. | Thresholds and storage. | Viwango na uhifadhi.'),
  step('Valider | Approve | Idhinisha', 'Le commercial donne son accord. | The commercial team agrees. | Timu ya biashara inakubali.'),
  step('Activer | Activate | Washa', 'Dans les magasins choisis. | In the chosen stores. | Kwenye maduka yaliyochaguliwa.'),
];
export const SUPPLY = [
  step('Analyser | Analyse | Chambua', 'Stocks, ventes, prévisions. | Stock, sales, forecasts. | Hifadhi, mauzo, utabiri.'),
  step('Proposer | Suggest | Pendekeza', 'Les quantités sont prêtes. | Quantities are ready. | Idadi iko tayari.'),
  step('Valider | Approve | Idhinisha', 'L’acheteur ajuste et signe. | The buyer adjusts and signs. | Mnunuzi hurekebisha na kusaini.'),
  step('Transmettre | Send | Tuma', 'Au fournisseur ou à l’entrepôt. | To the supplier or warehouse. | Kwa msambazaji au ghala.'),
  step('Suivre | Follow | Fuatilia', 'Un retard se voit. | A delay is visible. | Ucheleweshaji huonekana.'),
  step('Recevoir | Receive | Pokea', 'Quantités, dates, état. | Quantities, dates, condition. | Idadi, tarehe, hali.'),
  step('Trancher | Decide | Amua', 'Accepté, refusé ou en attente. | Accepted, refused or on hold. | Kubali, kataa au subiri.'),
  step('Entrer en stock | Book in | Ingiza stoo', 'Au bon emplacement. | In the right location. | Mahali sahihi.'),
  step('Contrôler la facture | Check the invoice | Kagua ankara', 'Face à ce qui a été reçu. | Against what was received. | Dhidi ya kilichopokelewa.'),
];
export const SHELVING = [
  step('Voir le vide | See the gap | Ona pengo', 'Le rayon ou le système le signale. | The shelf or the system flags it. | Rafu au mfumo huonyesha.'),
  step('Consulter la réserve | Check the storeroom | Angalia stoo', 'Le produit y est-il ? | Is the product there? | Je, bidhaa ipo?'),
  step('Préparer | Prepare | Andaa', 'La juste quantité. | The right quantity. | Idadi sahihi.'),
  step('Transporter | Move | Safirisha', 'Vers la surface de vente. | To the sales floor. | Hadi eneo la mauzo.'),
  step('Mettre en place | Put in place | Weka mahali', 'Dates courtes devant. | Short dates in front. | Tarehe fupi mbele.'),
  step('Vérifier l’étiquette | Check the label | Kagua lebo', 'Prix et produit concordent. | Price and product match. | Bei na bidhaa vinalingana.'),
  step('Confirmer | Confirm | Thibitisha', 'Le réassort est fait. | Restocking is done. | Ujazaji umekamilika.'),
];
export const SALE = [
  step('Reconnaître | Recognise | Tambua', 'La carte, si le client en a une. | The card, if the customer has one. | Kadi, kama mteja anayo.'),
  step('Scanner | Scan | Skani', 'Ou lire l’étiquette de poids. | Or read the weight label. | Au soma lebo ya uzito.'),
  step('Calculer | Calculate | Kokotoa', 'Les promotions s’appliquent seules. | Promotions apply themselves. | Promosheni hutumika zenyewe.'),
  step('Encaisser | Take payment | Pokea malipo', 'Un ou plusieurs moyens. | One or several methods. | Njia moja au zaidi.'),
  step('Remettre le ticket | Give the receipt | Toa risiti', 'Au suivant. | Next customer. | Mteja anayefuata.'),
  step('Mettre à jour | Update | Sasisha', 'Stock et points de fidélité. | Stock and loyalty points. | Hifadhi na pointi.'),
];
export const EXPIRY = [
  step('Repérer les lots | Find the batches | Tafuta makundi', 'Par rayon et par date. | By department and date. | Kwa rafu na tarehe.'),
  step('Vérifier | Check | Kagua', 'Quantité et état. | Quantity and condition. | Idadi na hali.'),
  step('Décider | Decide | Amua', 'Déplacer, remiser ou retirer. | Move, discount or withdraw. | Hamisha, punguza au ondoa.'),
  step('Remiser | Discount | Punguza bei', 'Seulement un produit encore vendable. | Only a product still fit for sale. | Bidhaa inayofaa kuuzwa tu.'),
  step('Suivre | Follow | Fuatilia', 'Ce qui part, ce qui reste. | What goes, what stays. | Kinachotoka, kinachobaki.'),
  step('Retirer | Withdraw | Ondoa', 'Le reste, avec son motif. | The rest, with its reason. | Kilichobaki, na sababu.'),
  step('Corriger | Correct | Rekebisha', 'La commande suivante s’ajuste. | The next order adjusts. | Oda ijayo hurekebishwa.'),
];
export const TILL = [
  step('Finir | Finish | Maliza', 'La caisse ne prend plus de ventes. | The till takes no more sales. | Kaunta haipokei mauzo tena.'),
  step('Compter | Count | Hesabu', 'Les espèces, à deux si besoin. | The cash, in pairs if needed. | Fedha taslimu, wawili ikihitajika.'),
  step('Rapprocher | Reconcile | Linganisha', 'Cartes et paiements mobiles compris. | Cards and mobile payments included. | Pamoja na kadi na simu.'),
  step('Expliquer | Explain | Eleza', 'L’écart, s’il y en a un. | The difference, if any. | Tofauti, ikiwepo.'),
  step('Valider | Approve | Idhinisha', 'Le superviseur signe. | The supervisor signs. | Msimamizi husaini.'),
  step('Transmettre | Send | Tuma', 'La comptabilité a ses chiffres. | Accounting has its figures. | Uhasibu una takwimu zake.'),
];
export const COUNT = [
  step('Délimiter | Define | Weka mipaka', 'Un rayon, une famille, un magasin. | A section, a family, a store. | Rafu, familia, duka.'),
  step('Compter | Count | Hesabu', 'Au scanner, sans papier. | With a scanner, no paper. | Kwa skana, bila karatasi.'),
  step('Comparer | Compare | Linganisha', 'Avec le stock attendu. | With expected stock. | Na hifadhi inayotarajiwa.'),
  step('Recompter | Recount | Hesabu tena', 'Seulement les écarts. | Only the differences. | Tofauti tu.'),
  step('Ajuster | Adjust | Rekebisha', 'Après validation. | After approval. | Baada ya idhini.'),
  step('Comprendre | Understand | Elewa', 'La cause est notée. | The cause is noted. | Sababu huandikwa.'),
];
export const EXCEPTIONS = [
  row('Livré mais non commandé | Delivered but not ordered | Imeletwa bila oda', 'Mis en attente, puis accepté ou rendu. | Put on hold, then accepted or returned. | Husubiri, kisha kukubaliwa au kurudishwa.'),
  row('Quantité incomplète | Short quantity | Idadi pungufu', 'Le reliquat reste ouvert chez le fournisseur. | The balance stays open with the supplier. | Salio hubaki wazi kwa msambazaji.'),
  row('Produit sans code-barres | Product without barcode | Bidhaa bila msimbopau', 'Recherché par nom, puis étiqueté. | Found by name, then labelled. | Hutafutwa kwa jina, kisha kuwekewa lebo.'),
  row('Prix différent en caisse | Different price at the till | Bei tofauti kaunta', 'Le rayon est vérifié, l’étiquette corrigée. | The shelf is checked, the label corrected. | Rafu hukaguliwa, lebo hurekebishwa.'),
  row('Rupture inattendue | Unexpected shortage | Upungufu wa ghafla', 'La réserve, puis les autres magasins, sont consultés. | The storeroom, then other stores, are checked. | Stoo, kisha maduka mengine, hukaguliwa.'),
  row('Produit périmé | Expired product | Bidhaa iliyoisha muda', 'Retiré aussitôt et enregistré. | Withdrawn at once and recorded. | Huondolewa mara moja na kuandikwa.'),
  row('Retour contesté | Disputed return | Marejesho yenye mgogoro', 'Un responsable décide, avec l’historique. | A manager decides, with the history. | Msimamizi huamua, kwa historia.'),
  row('Promotion refusée | Promotion not applied | Promosheni haijatumika', 'La condition manquante est affichée. | The missing condition is shown. | Sharti linalokosekana huonyeshwa.'),
  row('Stock négatif | Negative stock | Hifadhi hasi', 'Un contrôle est demandé au rayon. | A check is requested from the department. | Ukaguzi huombwa kwa rafu.'),
  row('Perte sans motif | Loss without a reason | Upotevu bila sababu', 'Elle reste ouverte jusqu’à l’explication. | It stays open until explained. | Hubaki wazi hadi ielezwe.'),
];
export const DASHBOARDS = [
  g('Direction générale | Executive management | Uongozi mkuu', 'Le groupe en une page, chaque magasin à un clic. | The group on one page, each store a click away. | Kikundi ukurasa mmoja, kila duka kubofya mara moja.', 'Ventes et marge brute; Résultat opérationnel; Magasins et départements; Productivité | Sales and gross margin; Operating result; Stores and departments; Productivity | Mauzo na faida ghafi; Matokeo ya uendeshaji; Maduka na idara; Tija'),
  g('Magasin | Store | Duka', 'Ce qui mérite votre attention avant l’ouverture. | What deserves your attention before opening. | Kinachohitaji umakini kabla ya kufungua.', 'Objectif du jour; Caisses et rayons; Ruptures et dates; Écarts et pertes | Today’s target; Tills and departments; Shortages and dates; Differences and waste | Lengo la leo; Kaunta na rafu; Upungufu na tarehe; Tofauti na upotevu'),
  g('Achats | Purchasing | Ununuzi', 'Qui livre, qui tarde, qui augmente. | Who delivers, who is late, who raises prices. | Nani analeta, anachelewa, anapandisha.', 'Commandes et retards; Variations de coût; Litiges; Dépendance fournisseur | Orders and delays; Cost changes; Disputes; Supplier dependency | Oda na ucheleweshaji; Mabadiliko ya gharama; Migogoro; Utegemezi'),
  g('Stocks | Stock | Hifadhi', 'Trop ici, pas assez là-bas. | Too much here, not enough there. | Nyingi hapa, chache kule.', 'Rayon et réserve; Valeur et rotation; Surstocks et dormants; Écarts d’inventaire | Shelf and storeroom; Value and turnover; Overstock and dormant; Count differences | Rafu na stoo; Thamani na mzunguko; Ziada na zilizolala; Tofauti za hesabu'),
  g('Département | Department | Idara', 'Le tableau de bord du chef de rayon. | The department head’s dashboard. | Dashibodi ya mkuu wa rafu.', 'Ventes et objectifs; Marge et pertes; Disponibilité; Promotions | Sales and targets; Margin and waste; Availability; Promotions | Mauzo na malengo; Faida na upotevu; Upatikanaji; Promosheni'),
];
export const KPIS = [
  KPI.revenue, KPI.margin, KPI.basket,
  row('Fréquence d’achat | Purchase frequency | Mara za ununuzi', 'Savoir si vos clients reviennent | Know whether customers come back | Kujua kama wateja wanarudi'),
  KPI.turnover, KPI.coverage, KPI.shortage, KPI.loss,
  row('Taux de péremption | Expiry rate | Kiwango cha kuisha muda', 'Mesurer ce que les dates coûtent | Measure what dates cost | Kupima gharama za tarehe'),
  row('Productivité par employé | Productivity per employee | Tija kwa mfanyakazi', 'Organiser les équipes, pas les surveiller | Organise teams, not watch them | Kupanga timu, si kuzichunguza'),
  row('Service fournisseur | Supplier service | Huduma ya msambazaji', 'Compter les livraisons complètes | Count complete deliveries | Kuhesabu mizigo kamili'),
  row('Rentabilité par rayon | Profit by department | Faida kwa rafu', 'Voir quel département porte le magasin | See which department carries the store | Kuona idara inayobeba duka'),
  row('Effet des promotions | Promotion conversion | Athari za promosheni', 'Garder celles qui fonctionnent | Keep the ones that work | Kubaki na zinazofanya kazi'),
  KPI.till,
];
export const ROLES = [
  g('Direction | Management | Uongozi', 'De la vue du réseau au détail d’un rayon. | From the network view to one department. | Kutoka mtandao hadi rafu moja.', 'Ventes et marges; Objectifs; Tendances; Alertes | Sales and margins; Targets; Trends; Alerts | Mauzo na faida; Malengo; Mielekeo; Tahadhari'),
  g('Responsable de magasin | Store manager | Meneja wa duka', 'La journée organisée avant la première palette. | The day organised before the first pallet. | Siku imepangwa kabla ya godoro la kwanza.', 'Activités et incidents; Caisses; Ruptures; Tâches en attente | Activities and incidents; Tills; Shortages; Pending tasks | Shughuli na matukio; Kaunta; Upungufu; Kazi zinazosubiri'),
  g('Chef de rayon | Department head | Mkuu wa rafu', 'Son rayon, ses chiffres, son équipe. | Their department, figures and team. | Rafu yake, takwimu zake, timu yake.', 'Réassort; Prix et promotions; Pertes; Inventaires | Restocking; Prices and promotions; Waste; Counts | Ujazaji; Bei na promosheni; Upotevu; Hesabu'),
  g('Acheteur | Buyer | Mnunuzi', 'Négocier avec des faits. | Negotiate with facts. | Jadili kwa ukweli.', 'Comparaison; Conditions; Commandes; Performance fournisseur | Comparison; Terms; Orders; Supplier performance | Ulinganisho; Masharti; Oda; Utendaji wa msambazaji'),
  g('Caissier et superviseur | Cashier and supervisor | Mhudumu na msimamizi', 'Un écran lisible, même au centième client. | A clear screen, even at the hundredth customer. | Skrini wazi, hata kwa mteja wa mia.', 'Scan et poids; Promotions visibles; Paiements; Clôture | Scan and weight; Visible promotions; Payments; Closing | Skani na uzito; Promosheni zinazoonekana; Malipo; Ufungaji'),
  g('Employé de rayon | Shelf staff | Mfanyakazi wa rafu', 'Scanner, vérifier, remplir, confirmer. | Scan, check, fill, confirm. | Skani, kagua, jaza, thibitisha.', 'Réassort; Étiquettes; Ruptures; Anomalies | Restocking; Labels; Shortages; Anomalies | Ujazaji; Lebo; Upungufu; Kasoro'),
  g('Magasinier | Storekeeper | Mtunza ghala', 'Une tâche, un emplacement, une quantité. | One task, one location, one quantity. | Kazi moja, eneo moja, idadi moja.', 'Réception; Rangement; Préparation; Transfert | Receiving; Storing; Preparation; Transfer | Mapokezi; Kupanga; Maandalizi; Uhamisho'),
  g('Client | Customer | Mteja', 'Trouver, commander, retirer. | Find, order, collect. | Tafuta, agiza, chukua.', 'Offres; Fidélité; Commandes; Livraison | Offers; Loyalty; Orders; Delivery | Ofa; Uaminifu; Oda; Uwasilishaji'),
];
export const APPLICATIONS = [
  e('Espace central | Central workspace | Eneo kuu', same('Okapi Supermarket Web'), 'Le siège et les magasins au même endroit. | Head office and stores in one place. | Makao makuu na maduka mahali pamoja.', 'Magasins et rayons; Achats et fournisseurs; Stocks; Promotions et clients; Finances et équipes | Stores and departments; Purchasing and suppliers; Stock; Promotions and customers; Finance and teams | Maduka na rafu; Ununuzi na wasambazaji; Hifadhi; Promosheni na wateja; Fedha na timu'),
  APP.pos('Toute la ligne de caisses, au même rythme. | The whole till line, at the same pace. | Safu yote ya kaunta, kwa kasi moja.', 'Ventes et poids; Promotions; Fidélité; Retours; Clôtures | Sales and weight; Promotions; Loyalty; Returns; Closings | Mauzo na uzito; Promosheni; Uaminifu; Marejesho; Ufungaji'),
  APP.operations('Les gestes qui font tourner la surface de vente. | The actions that keep the floor running. | Hatua zinazoendesha eneo la mauzo.', 'Tâches; Réceptions; Réassort; Contrôles; Incidents | Tasks; Receiving; Restocking; Checks; Incidents | Kazi; Mapokezi; Ujazaji; Ukaguzi; Matukio'),
  e('Préparation | Preparation | Maandalizi', same('Okapi KDS & Fulfillment'), 'La commande du client, du rayon au comptoir de retrait. | The customer’s order, from shelf to pick-up desk. | Oda ya mteja, kutoka rafu hadi kaunta ya kuchukua.', 'Picking; Contrôle; Découpe et préparation; Remise | Picking; Checking; Cutting and preparation; Handover | Kukusanya; Ukaguzi; Kukata na kuandaa; Kukabidhi'),
  e('Clients | Customers | Wateja', same('Okapi Supermarket Customer & Ordering Portal'), 'Faire ses courses depuis le salon. | Shop from the living room. | Nunua kutoka sebuleni.', 'Produits et offres; Commandes; Fidélité; Retrait et livraison | Products and offers; Orders; Loyalty; Collection and delivery | Bidhaa na ofa; Oda; Uaminifu; Kuchukua na kuletewa'),
  APP.business('La gestion de l’entreprise derrière l’enseigne. | Running the company behind the banner. | Usimamizi wa kampuni nyuma ya chapa.', 'Administration; Finances; Organisation; Commercial | Administration; Finance; Organisation; Sales | Utawala; Fedha; Mpangilio; Biashara'),
  APP.desktop('Pour les traitements longs et les gros volumes. | For long jobs and large volumes. | Kwa kazi ndefu na kiasi kikubwa.', 'Référentiels; Prix en masse; Contrôles; Postes magasin | Masters; Bulk prices; Checks; Store workstations | Rejista; Bei kwa wingi; Ukaguzi; Vituo vya duka'),
];
export const MOBILE = [
  g(same('Okapi Supermarket Mobile'), 'Le magasin suivi depuis l’allée centrale. | The store followed from the main aisle. | Duka hufuatiliwa kutoka njia kuu.', 'Ventes; Objectifs; Alertes; Validations | Sales; Targets; Alerts; Approvals | Mauzo; Malengo; Tahadhari; Idhini'),
  g(same('Okapi POS Mobile'), 'Une caisse de plus quand la file s’allonge. | One more till when the queue grows. | Kaunta moja zaidi foleni ikirefuka.', 'Scan; Prix; Paiement; Ticket | Scan; Price; Payment; Receipt | Skani; Bei; Malipo; Risiti'),
  g(same('Okapi Operations Mobile'), 'La tâche suivante, déjà prête. | The next task, already there. | Kazi inayofuata, tayari.', 'Tâches; Réceptions; Inventaires; Incidents | Tasks; Receiving; Counts; Incidents | Kazi; Mapokezi; Hesabu; Matukio'),
  g(same('Okapi Store Associate Mobile'), 'Dans la poche de chaque employé de rayon. | In every shelf employee’s pocket. | Mfukoni mwa kila mfanyakazi wa rafu.', 'Emplacements; Étiquettes; Réassort; Ruptures | Locations; Labels; Restocking; Shortages | Maeneo; Lebo; Ujazaji; Upungufu'),
  g(same('Okapi Sales & Purchasing Mobile'), 'L’acheteur en rendez-vous fournisseur. | The buyer in a supplier meeting. | Mnunuzi kwenye mkutano na msambazaji.', 'Prix; Commandes; Livraisons; Performances | Prices; Orders; Deliveries; Performance | Bei; Oda; Mizigo; Utendaji'),
  APP.warehouse, APP.delivery,
  g(same('Okapi Management Mobile'), 'Les magasins comparés entre deux visites. | Stores compared between two visits. | Maduka kulinganishwa kati ya ziara mbili.', 'Résultats; Finances; Comparaisons; Validations | Results; Finance; Comparisons; Approvals | Matokeo; Fedha; Ulinganisho; Idhini'),
  APP.consumer('Votre enseigne, vos offres et votre carte dans le téléphone des clients. | Your banner, offers and card on customers’ phones. | Chapa, ofa na kadi yako kwenye simu za wateja.'),
];
export const COPILOT = [
  group('Avant l’ouverture | Before opening | Kabla ya kufungua', 'Quels produits risquent la rupture ?; Que faut-il réapprovisionner en priorité ?; Quels fournisseurs livrent souvent en retard ? | Which products may run out?; What should be restocked first?; Which suppliers are often late? | Bidhaa zipi zinaweza kuisha?; Nini kijazwe kwanza?; Wasambazaji gani huchelewa mara nyingi?'),
  group('En réunion de rayon | In the department meeting | Kwenye kikao cha rafu', 'Quels rayons perdent le plus ?; Quels produits tournent anormalement peu ? | Which departments lose the most?; Which products turn unusually slowly? | Rafu zipi hupoteza zaidi?; Bidhaa zipi huzunguka polepole kupita kawaida?'),
  group('Au comité de direction | In the management meeting | Kwenye kikao cha uongozi', 'Quels produits sont les plus rentables cette semaine ?; Quel magasin progresse le plus ?; Quelles promotions ont vraiment payé ? | Which products are most profitable this week?; Which store is growing most?; Which promotions really paid off? | Bidhaa zipi zina faida zaidi wiki hii?; Duka gani linakua zaidi?; Promosheni zipi zililipa kweli?'),
];
export const INTELLIGENCE = [
  g('Demande | Demand | Mahitaji', 'Jour de paie, pluie, veille de fête. | Payday, rain, the eve of a holiday. | Siku ya mshahara, mvua, mkesha wa sikukuu.', 'Saisons et jours; Périodes de paie; Événements locaux; Profil de chaque magasin | Seasons and days; Pay periods; Local events; Each store’s profile | Misimu na siku; Vipindi vya mishahara; Matukio ya eneo; Sifa za kila duka'),
  g('Réassort | Replenishment | Ujazaji', 'Des propositions prêtes à valider, rayon par rayon. | Suggestions ready to approve, department by department. | Mapendekezo tayari kuidhinishwa, rafu kwa rafu.', 'Prévisions; Délais et minimums; Conditionnements; Capacité de stockage | Forecasts; Lead times and minimums; Packaging; Storage capacity | Utabiri; Muda na viwango; Vifungashio; Uwezo wa kuhifadhi'),
  g('Dates et gaspillage | Dates and waste | Tarehe na upotevu', 'Agir trois jours avant, pas trois jours après. | Act three days before, not three days after. | Chukua hatua siku tatu kabla, si baada.', 'Quantités exposées; Démarques proposées; Pertes récurrentes; Commandes à corriger | Quantities at risk; Suggested markdowns; Recurring waste; Orders to correct | Idadi iliyo hatarini; Punguzo zilizopendekezwa; Upotevu wa kujirudia; Oda za kurekebisha'),
  g('Prix et marges | Prices and margins | Bei na faida', 'La promotion simulée avant d’être imprimée. | The promotion simulated before it is printed. | Promosheni hujaribiwa kabla ya kuchapishwa.', 'Marges faibles; Prix incohérents; Coûts en hausse; Impact estimé | Low margins; Inconsistent prices; Rising costs; Estimated impact | Faida ndogo; Bei zisizolingana; Gharama zinazopanda; Athari zilizokadiriwa'),
  g('Fournisseurs | Suppliers | Wasambazaji', 'Des faits à poser sur la table. | Facts to put on the table. | Ukweli wa kuweka mezani.', 'Livraisons complètes; Écarts; Litiges; Variations de prix | Complete deliveries; Differences; Disputes; Price changes | Mizigo kamili; Tofauti; Migogoro; Mabadiliko ya bei'),
  g('Clients | Customers | Wateja', 'Comprendre une habitude, respecter un choix. | Understand a habit, respect a choice. | Elewa mazoea, heshimu chaguo.', 'Fréquence; Panier; Réponse aux offres; Risque d’inactivité | Frequency; Basket; Response to offers; Inactivity risk | Mara; Kikapu; Majibu kwa ofa; Hatari ya kuacha'),
  g('Magasins | Stores | Maduka', 'Ce que l’un réussit, l’autre peut l’apprendre. | What one does well, another can learn. | Kinachofanikiwa kwa moja, lingine linaweza kujifunza.', 'Départements comparés; Écarts expliqués; Bonnes pratiques; Potentiel | Departments compared; Gaps explained; Good practice; Potential | Idara kulinganishwa; Tofauti kuelezwa; Mazoea mazuri; Uwezo'),
  g('Anomalies | Anomalies | Kasoro', 'Trop d’annulations à la caisse 7 ? Vous le savez. | Too many cancellations at till 7? You know. | Ughairi mwingi kaunta ya 7? Unajua.', 'Annulations; Écarts répétés; Prix modifiés; Mouvements atypiques | Cancellations; Repeated differences; Changed prices; Unusual movements | Ughairi; Tofauti za kujirudia; Bei zilizobadilishwa; Mienendo isiyo ya kawaida'),
];
export const RULES = [
  row('Seuil minimal atteint | Minimum reached | Kiwango cha chini kimefikiwa', 'Une commande est proposée | An order is suggested | Oda hupendekezwa'),
  row('Date de péremption proche | Expiry date near | Tarehe ya kuisha iko karibu', 'Le chef de rayon est prévenu | The department head is told | Mkuu wa rafu hujulishwa'),
  row('Température anormale signalée | Abnormal temperature reported | Joto lisilo la kawaida', 'Une vérification est lancée | A check is started | Ukaguzi huanzishwa'),
  row('Livraison en retard | Late delivery | Mzigo umechelewa', 'L’acheteur reçoit un rappel | The buyer gets a reminder | Mnunuzi hupata kikumbusho'),
  row('Prix d’achat modifié | Purchase price changed | Bei ya ununuzi imebadilika', 'La marge est à revoir | The margin needs review | Faida inahitaji kupitiwa'),
  row('Fin de promotion | Promotion ends | Promosheni inaisha', 'Le prix normal revient | The normal price returns | Bei ya kawaida hurudi'),
  row('Écart de caisse | Till difference | Tofauti ya kaunta', 'Une justification est demandée | An explanation is requested | Maelezo huombwa'),
  row('Stock excessif | Excess stock | Hifadhi ya ziada', 'Un transfert peut être proposé | A transfer may be suggested | Uhamisho unaweza kupendekezwa'),
  row('Facture fournisseur à échéance | Supplier invoice due | Ankara inakaribia', 'La comptabilité est prévenue | Accounting is told | Uhasibu hujulishwa'),
  row('Tâche non terminée | Unfinished task | Kazi haijakamilika', 'Elle remonte au responsable | It goes up to the manager | Hupelekwa kwa msimamizi'),
];
export const OFFERS = [
  e('Magasin indépendant | Independent store | Duka huru', same('Okapi Supermarket Lite'), 'Un supermarché bien tenu, dès le premier jour. | A well-run supermarket from day one. | Supermarket inayoendeshwa vizuri tangu siku ya kwanza.', 'Catalogue et prix; Achats et fournisseurs; Stocks et inventaires; Ventes et caisses; Rapports essentiels | Catalogue and prices; Purchasing and suppliers; Stock and counts; Sales and tills; Essential reports | Orodha na bei; Ununuzi na wasambazaji; Hifadhi na hesabu; Mauzo na kaunta; Ripoti muhimu'),
  e('Plusieurs départements | Several departments | Idara kadhaa', same('Okapi Supermarket Professional'), 'Chaque rayon a son responsable et ses chiffres. | Every department has its manager and figures. | Kila rafu ina msimamizi na takwimu zake.', 'Rayons avancés; Produits frais, lots et dates; Promotions avancées; Réassort structuré; Personnel; Marges détaillées | Advanced departments; Fresh goods, batches and dates; Advanced promotions; Structured restocking; Staff; Detailed margins | Rafu za juu; Bidhaa safi, makundi na tarehe; Promosheni za juu; Ujazaji uliopangwa; Wafanyakazi; Faida kwa undani'),
  e('Grandes surfaces et enseignes | Large stores and banners | Maduka makubwa na chapa', same('Okapi Supermarket Business / Advanced'), 'Acheter ensemble, comparer, transférer. | Buy together, compare, transfer. | Nunua pamoja, linganisha, hamisha.', 'Plusieurs magasins; Achats centralisés; Entrepôts et transferts; Comparaisons; Intelligence avancée; Contrôle interne | Several stores; Central purchasing; Warehouses and transfers; Comparisons; Advanced intelligence; Internal control | Maduka kadhaa; Ununuzi wa kati; Maghala na uhamisho; Ulinganisho; Intelligence ya juu; Udhibiti wa ndani'),
  e('Groupes et réseaux nationaux | Groups and national networks | Vikundi na mitandao ya taifa', same('Okapi Supermarket Enterprise'), 'Des régions, des enseignes, une gouvernance. | Regions, banners, one governance. | Kanda, chapa, utawala mmoja.', 'Structures régionales; Plusieurs marques; Entrepôts régionaux; Droits et validations; Accompagnement du groupe | Regional structures; Several brands; Regional warehouses; Rights and approvals; Group support | Miundo ya kanda; Chapa kadhaa; Maghala ya kanda; Haki na idhini; Msaada wa kikundi'),
];
export const ONBOARDING = [
  step('Parcourir | Walk through | Tembelea', 'Rayons, réserves, quais et caisses, avec vous. | Departments, storerooms, docks and tills, with you. | Rafu, stoo, vituo na kaunta, pamoja nawe.'),
  step('Structurer | Structure | Panga', 'Départements, catégories, unités, règles. | Departments, categories, units, rules. | Idara, makundi, vipimo, kanuni.'),
  step('Reprendre les données | Bring in the data | Hamisha data', 'Vérifiées avant d’être importées. | Checked before being imported. | Hukaguliwa kabla ya kuingizwa.'),
  step('Installer | Install | Sakinisha', 'Caisses, balances, imprimantes, scanners. | Tills, scales, printers, scanners. | Kaunta, mizani, printa, skana.'),
  step('Responsabiliser | Assign responsibility | Gawa majukumu', 'Qui valide quoi, dans chaque rayon. | Who approves what, in each department. | Nani anaidhinisha nini, kila rafu.'),
  step('Former | Train | Funza', 'Par métier, de la caisse à la comptabilité. | By role, from till to accounting. | Kwa kazi, kutoka kaunta hadi uhasibu.'),
  step('Répéter | Rehearse | Fanya mazoezi', 'Ventes, promotions, retours, clôtures. | Sales, promotions, returns, closings. | Mauzo, promosheni, marejesho, ufungaji.'),
  step('Ouvrir | Open | Fungua', 'Nous restons là pour les premières journées. | We stay for the first days. | Tunabaki siku za kwanza.'),
];
export const GROWTH = [
  e('Un toit | One roof | Paa moja', 'Magasin indépendant | Independent store | Duka huru', 'Des rayons, des caisses, une équipe soudée. | Departments, tills, a close team. | Rafu, kaunta, timu moja.', 'Fournisseurs; Stocks; Caisses | Suppliers; Stock; Tills | Wasambazaji; Hifadhi; Kaunta'),
  e('Des métiers | Different trades | Kazi mbalimbali', 'Supermarché à plusieurs départements | Multi-department supermarket | Supermarket ya idara nyingi', 'Le boucher et l’électronicien ne comptent pas pareil. | The butcher and the electronics seller count differently. | Muuza nyama na wa elektroniki hawahesabu sawa.', 'Responsables; Résultats; Achats par rayon | Managers; Results; Purchasing by department | Wasimamizi; Matokeo; Ununuzi kwa rafu'),
  e('Une région | A region | Kanda', 'Réseau régional | Regional network | Mtandao wa kanda', 'Un magasin en rupture, un autre qui dépanne. | One store runs out, another helps. | Duka moja likiishiwa, lingine linasaidia.', 'Référentiel partagé; Prix locaux; Transferts | Shared master; Local prices; Transfers | Rejista ya pamoja; Bei za eneo; Uhamisho'),
  e('Un pays | A country | Nchi', 'Réseau national | National network | Mtandao wa taifa', 'Des régions qui avancent dans le même sens. | Regions moving in the same direction. | Kanda zinazoelekea njia moja.', 'Directions régionales; Entrepôts; Politiques | Regional management; Warehouses; Policies | Uongozi wa kanda; Maghala; Sera'),
  e('Une logistique | Logistics | Usafirishaji', 'Groupe de distribution intégré | Integrated distribution group | Kikundi cha usambazaji', 'La centrale achète, l’entrepôt prépare, le magasin vend. | The centre buys, the warehouse prepares, the store sells. | Kituo hununua, ghala huandaa, duka huuza.', 'Centrale d’achat; Entrepôts régionaux; Livraison interne | Central purchasing; Regional warehouses; Internal delivery | Ununuzi wa kati; Maghala ya kanda; Uwasilishaji wa ndani'),
  e('Des enseignes | Several banners | Chapa kadhaa', 'Franchise et multimarque | Franchise and multi-brand | Franchise na chapa nyingi', 'Des identités distinctes, une même exigence. | Distinct identities, the same standard. | Utambulisho tofauti, kiwango kimoja.', 'Assortiments; Prix; Objectifs | Ranges; Prices; Targets | Bidhaa; Bei; Malengo'),
];
export const GOVERNANCE = [
  row('Référentiel et politiques | Master data and policies | Rejista na sera', 'La direction centrale | Central management | Uongozi wa kati'),
  row('Achats stratégiques | Strategic purchasing | Ununuzi wa kimkakati', 'La centrale d’achat | Central purchasing | Kituo cha ununuzi'),
  row('Objectifs | Targets | Malengo', 'Fixés ensemble, suivis par magasin | Set together, followed by store | Huwekwa pamoja, hufuatiliwa kwa duka'),
  row('Réassort et équipes | Restocking and teams | Ujazaji na timu', 'Le responsable de magasin | The store manager | Meneja wa duka'),
  row('Présentation et pertes | Display and waste | Maonyesho na upotevu', 'Le chef de rayon | The department head | Mkuu wa rafu'),
];
