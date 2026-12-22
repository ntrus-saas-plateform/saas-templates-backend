/** Facts of the product, from « Dossier 09 — Okapi Grocery ». */
import { APP, e, g, group, KPI, row, same, step } from '../retail-kit.mjs';

export const SHOPS = [
  g('Épicerie de quartier | Neighbourhood grocery | Duka la mtaani', 'On y vient tous les jours, souvent pour un seul article. | People come every day, often for one item. | Watu huja kila siku, mara nyingi kwa bidhaa moja.', 'Riz, farine, sucre, huile; Conserves, lait et café; Boissons et biscuits; Hygiène et entretien | Rice, flour, sugar, oil; Tins, milk and coffee; Drinks and biscuits; Hygiene and cleaning | Mchele, unga, sukari, mafuta; Makopo, maziwa na kahawa; Vinywaji na biskuti; Usafi'),
  g('Alimentation générale | General food store | Duka la vyakula', 'Plus de familles, plus de fournisseurs. | More families, more suppliers. | Aina zaidi, wasambazaji zaidi.', 'Produits secs et emballés; Frais, réfrigérés et surgelés; Bébés et ménage; Consommation quotidienne | Dry and packaged goods; Fresh, chilled and frozen; Baby and household; Everyday goods | Bidhaa kavu na zilizofungwa; Safi, baridi na zilizogandishwa; Watoto na nyumbani; Matumizi ya kila siku'),
  g('Supérette | Mini-market | Superette', 'Des rayons, plusieurs caisses, une vraie équipe. | Departments, several tills, a real team. | Rafu, kaunta kadhaa, timu kamili.', 'Assortiment élargi; Réassort fréquent; Inventaires réguliers; Promotions | Wider range; Frequent restocking; Regular counts; Promotions | Bidhaa zaidi; Ujazaji wa mara kwa mara; Hesabu za kawaida; Promosheni'),
  g('Épicerie spécialisée | Specialist grocery | Duka maalumu la vyakula', 'Un choix court, une origine connue. | A short choice, a known origin. | Uteuzi mfupi, asili inayojulikana.', 'Biologique et local; Africain, asiatique, européen; Sans gluten et végétarien; Gastronomie et artisanat | Organic and local; African, Asian, European; Gluten-free and vegetarian; Fine food and artisan | Asilia na za ndani; Za Afrika, Asia, Ulaya; Bila gluteni na mboga; Vyakula bora na vya mikono'),
  g('Produits frais et réfrigérés | Fresh and chilled goods | Bidhaa safi na baridi', 'Chaque jour compte, au sens propre. | Every day counts, literally. | Kila siku ina maana, kihalisi.', 'Produits laitiers et fromages; Jus frais; Charcuterie emballée; Fruits et légumes conditionnés | Dairy and cheese; Fresh juices; Packaged cold cuts; Packaged fruit and vegetables | Maziwa na jibini; Juisi safi; Nyama zilizofungwa; Matunda na mboga zilizofungwa'),
  g('Boissons | Drinks | Vinywaji', 'La bouteille, le pack, le casier et sa consigne. | The bottle, the pack, the crate and its deposit. | Chupa, pakiti, kreti na amana yake.', 'Eaux, jus et sodas; Lait et boissons lactées; Canettes et grands formats; Emballages consignés | Water, juice and soft drinks; Milk drinks; Cans and large sizes; Returnable packaging | Maji, juisi na soda; Vinywaji vya maziwa; Makopo na chupa kubwa; Vifungashio vya amana'),
  g('Grossistes et semi-grossistes | Wholesalers and semi-wholesalers | Jumla na nusu jumla', 'Ceux qui remplissent les rayons des autres. | Those who fill other people’s shelves. | Wanaojaza rafu za wengine.', 'Sacs, cartons et palettes; Tarifs par volume; Préparation et livraison; Créances | Bags, cartons and pallets; Volume prices; Preparation and delivery; Receivables | Magunia, katoni na godoro; Bei kwa kiasi; Maandalizi na uwasilishaji; Madeni'),
  g('Distributeurs et réseaux | Distributors and networks | Wasambazaji na mitandao', 'Des marques, des territoires, des camions. | Brands, territories, trucks. | Chapa, maeneo, malori.', 'Portefeuilles de marques; Dépôts et tournées; Objectifs commerciaux; Plusieurs magasins | Brand portfolios; Depots and rounds; Sales targets; Several stores | Chapa mbalimbali; Depo na safari; Malengo ya mauzo; Maduka kadhaa'),
];
export const PROFILES = [
  row('Petite épicerie | Small grocery | Duka dogo', 'Ventes, caisse et stock | Sales, till and stock | Mauzo, kaunta na hifadhi'),
  row('Supérette | Mini-market | Superette', 'Rayons, caisses et équipe | Departments, tills and team | Rafu, kaunta na timu'),
  row('Épicerie spécialisée | Specialist grocery | Duka maalumu', 'Un catalogue ciblé | A focused catalogue | Orodha teule'),
  row('Commerce de produits frais | Fresh food store | Duka la bidhaa safi', 'Dates et conservation | Dates and storage | Tarehe na uhifadhi'),
  row('Commerce de boissons | Drinks store | Duka la vinywaji', 'Formats, packs et consignes | Sizes, packs and deposits | Ukubwa, pakiti na amana'),
  row('Semi-grossiste | Semi-wholesaler | Nusu jumla', 'Servir les détaillants du quartier | Serve local retailers | Kuhudumia wauzaji wa rejareja'),
  row('Grossiste | Wholesaler | Muuzaji wa jumla', 'Volumes, tarifs et crédit | Volumes, prices and credit | Kiasi, bei na mkopo'),
  row('Distributeur | Distributor | Msambazaji', 'Réseau commercial et livraison | Sales network and delivery | Mtandao wa mauzo na uwasilishaji'),
  row('Réseau de magasins | Store network | Mtandao wa maduka', 'Une gestion centralisée | Central management | Usimamizi wa kati'),
];

export const UNITS = [
  row('Eau minérale | Mineral water | Maji ya madini', 'Carton de 24 | Carton of 24 | Katoni ya 24', 'Bouteille, pack de 6 ou carton | Bottle, pack of 6 or carton | Chupa, pakiti ya 6 au katoni'),
  row('Riz | Rice | Mchele', 'Sac | Bag | Gunia', 'Au kilogramme, au gramme ou au sac | By the kilogram, gram or bag | Kwa kilo, gramu au gunia'),
  row('Huile | Oil | Mafuta', 'Bidon | Drum | Dumu', 'Au litre, au millilitre ou en bouteille | By the litre, millilitre or bottle | Kwa lita, mililita au chupa'),
  row('Épices et graines | Spices and seeds | Viungo na mbegu', 'Sac | Bag | Gunia', 'Au poids ou en sachet | By weight or sachet | Kwa uzito au kifuko'),
  row('Œufs ou yaourts | Eggs or yoghurts | Mayai au mtindi', 'Plateau ou lot | Tray or multipack | Trei au kundi', 'À l’unité ou au plateau | Singly or by the tray | Kimoja au trei'),
  row('Boisson consignée | Returnable drink | Kinywaji cha amana', 'Casier | Crate | Kreti', 'Bouteille, plus la consigne | Bottle, plus the deposit | Chupa, pamoja na amana'),
];
export const CARE = [
  g('Le vrac et la pesée | Bulk and weighing | Bidhaa za kupima', 'Le poids lu est le poids vendu. | The weight read is the weight sold. | Uzito unaosomwa ndio unaouzwa.', 'Prix au kilo, gramme, litre ou millilitre; Balance compatible ou saisie; Emballage déduit; Pertes de pesée suivies | Price per kilo, gram, litre or millilitre; Compatible scale or manual entry; Packaging deducted; Weighing losses followed | Bei kwa kilo, gramu, lita au mililita; Mizani inayooana au kuandika; Kifungashio huondolewa; Upotevu wa kupima hufuatiliwa'),
  g('Les conditionnements | Packaging | Vifungashio', 'Le carton entre, la bouteille sort, le compte reste juste. | The carton comes in, the bottle goes out, the count stays right. | Katoni inaingia, chupa inatoka, hesabu inabaki sahihi.', 'Unités d’achat, de stock et de vente; Conversions contrôlées; Un prix par conditionnement; Un code-barres par emballage | Purchase, stock and sales units; Controlled conversions; One price per packaging; One barcode per pack | Vipimo vya kununua, kuhifadhi na kuuza; Ubadilishaji unaodhibitiwa; Bei kwa kila kifungashio; Msimbopau kwa kila kifungashio'),
  g('Les lots et les dates | Batches and dates | Makundi na tarehe', 'Ce qui expire d’abord sort d’abord. | What expires first leaves first. | Kinachoisha kwanza hutoka kwanza.', 'Durabilité minimale et limite de consommation; Rotation par date; Alerte avant échéance; Rappel et blocage | Best-before and use-by dates; Rotation by date; Alert before expiry; Recall and blocking | Tarehe ya ubora na ya mwisho; Mzunguko kwa tarehe; Tahadhari kabla ya kuisha; Kurudishwa na kuzuiwa'),
  g('Le frais et le froid | Fresh and cold | Safi na baridi', 'Un stock à part, des gestes à part. | Separate stock, separate actions. | Hifadhi tofauti, taratibu tofauti.', 'Emplacements réfrigérés et surgelés; Contrôle à la réception; Incidents de conservation; Retraits documentés | Chilled and frozen locations; Check on receipt; Storage incidents; Documented withdrawals | Maeneo ya baridi na kugandisha; Ukaguzi wa mapokezi; Matukio ya uhifadhi; Uondoaji wenye kumbukumbu'),
  g('Les consignes | Deposits | Amana', 'La bouteille vide a une valeur, et un compte. | The empty bottle has a value, and an account. | Chupa tupu ina thamani, na akaunti.', 'Encaissées et remboursées; Emballages dehors et rentrés; Casse et manquants; Solde par client professionnel | Collected and refunded; Packaging out and back; Broken and missing; Balance by business customer | Zilizopokelewa na kurudishwa; Vifungashio nje na vilivyorudi; Vilivyovunjika na kukosekana; Salio kwa mteja wa biashara'),
  g('Les pertes | Waste | Upotevu', 'Un litre renversé est un litre expliqué. | A spilled litre is an explained litre. | Lita iliyomwagika ni lita iliyoelezwa.', 'Périmé, cassé, avarié, renversé; Erreurs de pesée; Par produit, fournisseur et magasin; Évolution dans le temps | Expired, broken, spoiled, spilled; Weighing errors; By product, supplier and store; Change over time | Zilizoisha, kuvunjika, kuoza, kumwagika; Makosa ya kupima; Kwa bidhaa, msambazaji na duka; Mabadiliko kwa muda'),
];
export const BULK = [
  step('Choisir | Pick | Chagua', 'Le produit en vrac. | The bulk product. | Bidhaa ya kupima.'),
  step('Fixer l’unité | Set the unit | Weka kipimo', 'Kilo, gramme ou litre. | Kilo, gram or litre. | Kilo, gramu au lita.'),
  step('Peser | Weigh | Pima', 'La balance ou la main. | The scale or by hand. | Mizani au kwa mkono.'),
  step('Appliquer le prix | Apply the price | Weka bei', 'Celui du jour. | Today’s price. | Bei ya leo.'),
  step('Afficher | Show | Onyesha', 'Le client voit le montant. | The customer sees the amount. | Mteja huona kiasi.'),
  step('Encaisser | Take payment | Pokea malipo', 'Avec le reste du panier. | With the rest of the basket. | Pamoja na kikapu kingine.'),
  step('Déduire | Deduct | Punguza', 'Le sac s’allège d’autant. | The bag gets that much lighter. | Gunia hupungua kwa kiasi hicho.'),
  step('Remettre | Hand over | Kabidhi', 'Le ticket dit le poids. | The receipt states the weight. | Risiti huonyesha uzito.'),
];

export const FAMILIES = [
  { id: 'rayons', title: 'Ce que vous vendez | What you sell | Unachouza', lead: 'Du sel au surgelé, chacun avec ses règles. | From salt to frozen food, each with its rules. | Kutoka chumvi hadi zilizogandishwa, kila moja na kanuni zake.', groups: [
    g('Référentiel alimentaire | Food master | Rejista ya vyakula', 'Les informations viennent du fabricant. | Information comes from the maker. | Taarifa hutoka kwa mtengenezaji.', 'Marque, origine et catégorie; Poids net et volume; Composition et allergènes déclarés; Conservation indiquée; Prix et marge | Brand, origin and category; Net weight and volume; Declared ingredients and allergens; Stated storage; Price and margin | Chapa, asili na kundi; Uzito na ujazo; Viambato na vizio vilivyotajwa; Uhifadhi ulioelezwa; Bei na faida'),
    g('Catégories | Categories | Makundi', 'Une famille, une façon de compter et de racheter. | One family, one way to count and reorder. | Familia moja, namna moja ya kuhesabu na kuagiza.', 'Céréales, farines et huiles; Conserves et épices; Petit-déjeuner et biscuits; Hygiène et entretien; Bébés et ménage | Cereals, flours and oils; Tins and spices; Breakfast and biscuits; Hygiene and cleaning; Baby and household | Nafaka, unga na mafuta; Makopo na viungo; Kifungua kinywa na biskuti; Usafi; Watoto na nyumbani'),
    g('Prix et promotions | Prices and promotions | Bei na promosheni', 'Un prix d’achat qui monte ne passe plus inaperçu. | A rising purchase price no longer goes unnoticed. | Bei ya ununuzi ikipanda huonekana.', 'Prix par magasin et par volume; Offres datées; Lots commerciaux; Remises autorisées; Coupons | Prices by store and volume; Dated offers; Bundles; Authorised discounts; Coupons | Bei kwa duka na kiasi; Ofa zenye tarehe; Vifurushi; Punguzo zilizoidhinishwa; Kuponi'),
  ] },
  { id: 'reserve', title: 'Acheter et stocker | Buying and storing | Kununua na kuhifadhi', lead: 'Assez pour servir, pas assez pour jeter. | Enough to serve, not enough to throw away. | Ya kutosha kuhudumia, si ya kutupa.', groups: [
    g('Achats et fournisseurs | Purchasing and suppliers | Ununuzi na wasambazaji', 'Comparer au kilo, pas au carton. | Compare per kilo, not per carton. | Linganisha kwa kilo, si kwa katoni.', 'Offres et minimums de commande; Commandes récurrentes; Réceptions et écarts; Factures et avoirs; Évolution des coûts | Offers and order minimums; Recurring orders; Receipts and differences; Invoices and credits; Cost changes | Ofa na kiwango cha chini; Oda za kujirudia; Mapokezi na tofauti; Ankara na mikopo; Mabadiliko ya gharama'),
    g('Stock | Stock | Hifadhi', 'Rayon, réserve, dépôt : trois regards. | Shelf, storeroom, depot: three views. | Rafu, stoo, depo: mitazamo mitatu.', 'Par lot, date et emplacement; Disponible, réservé, bloqué; Transferts; Seuils par produit | By batch, date and location; Available, reserved, blocked; Transfers; Thresholds by product | Kwa kundi, tarehe na eneo; Inayopatikana, iliyohifadhiwa, iliyozuiwa; Uhamisho; Viwango kwa bidhaa'),
    g('Inventaires | Stock counts | Hesabu', 'Le vrac se compte aussi, au poids. | Bulk goods are counted too, by weight. | Bidhaa za kupima huhesabiwa pia, kwa uzito.', 'Par zone ou catégorie; Unités contrôlées; Causes des écarts; Ajustements validés | By area or category; Units checked; Causes of differences; Adjustments approved | Kwa eneo au kundi; Vipimo hukaguliwa; Sababu za tofauti; Marekebisho huidhinishwa'),
    g('Qualité | Quality | Ubora', 'Un doute se signale, un produit se retire. | A doubt is reported, a product withdrawn. | Shaka huripotiwa, bidhaa huondolewa.', 'Contrôles réalisés; Incidents et réclamations; Actions correctives; Rappels fournisseurs | Checks carried out; Incidents and complaints; Corrective actions; Supplier recalls | Ukaguzi uliofanywa; Matukio na malalamiko; Hatua za kurekebisha; Kurudishwa na msambazaji'),
  ] },
  { id: 'comptoir', title: 'Vendre au détail et en gros | Selling retail and wholesale | Kuuza rejareja na jumla', lead: 'Le voisin et le revendeur, dans le même commerce. | The neighbour and the reseller, in the same shop. | Jirani na muuzaji, katika duka moja.', groups: [
    g('Caisse | Till | Kaunta', 'Rapide à midi, juste le soir. | Quick at noon, accurate at night. | Haraka mchana, sahihi jioni.', 'Scan, nom ou poids; Unité, pack ou carton; Plusieurs moyens de paiement; Retours et annulations; Clôture | Scan, name or weight; Unit, pack or carton; Several payment methods; Returns and cancellations; Closing | Skani, jina au uzito; Kimoja, pakiti au katoni; Njia kadhaa za malipo; Marejesho na ughairi; Ufungaji'),
    g('Clients et fidélité | Customers and loyalty | Wateja na uaminifu', 'Remercier ceux qui passent tous les jours. | Thank those who come every day. | Washukuru wanaokuja kila siku.', 'Historique et préférences; Points et récompenses; Coupons; Réclamations; Campagnes acceptées | History and preferences; Points and rewards; Coupons; Complaints; Accepted campaigns | Historia na mapendeleo; Pointi na zawadi; Kuponi; Malalamiko; Kampeni zilizokubaliwa'),
    g('Vente en gros | Wholesale | Jumla', 'Une commande par sacs, un crédit sous contrôle. | An order by the bag, credit under control. | Oda kwa magunia, mkopo chini ya udhibiti.', 'Tarifs par client et volume; Devis et commandes; Limites de crédit; Préparation et tournées; Créances | Prices by customer and volume; Quotes and orders; Credit limits; Preparation and rounds; Receivables | Bei kwa mteja na kiasi; Nukuu na oda; Vikomo vya mkopo; Maandalizi na safari; Madeni'),
  ] },
  { id: 'caisse', title: 'Compter et organiser | Counting and organising | Kuhesabu na kupanga', lead: 'De petites marges demandent de bons comptes. | Small margins call for good accounts. | Faida ndogo huhitaji hesabu nzuri.', groups: [
    g('Finance | Finance | Fedha', 'Ce qui reste vraiment à la fin du mois. | What is really left at month end. | Kinachobaki kweli mwisho wa mwezi.', 'Coût des marchandises vendues; Dépenses et trésorerie; Dettes et créances; Consignes; Valeur du stock | Cost of goods sold; Expenses and cash; Payables and receivables; Deposits; Stock value | Gharama ya bidhaa; Matumizi na fedha; Madeni; Amana; Thamani ya hifadhi'),
    g('Caisses | Tills | Kaunta', 'Un fonds, un nom, une clôture. | A float, a name, a closing. | Fedha, jina, ufungaji.', 'Ouvertures et sorties autorisées; Paiements par moyen; Écarts et justificatifs; Historique | Openings and authorised payouts; Payments by method; Differences and evidence; History | Kufungua na malipo yaliyoidhinishwa; Malipo kwa njia; Tofauti na ushahidi; Historia'),
    g('Équipes | Teams | Timu', 'Chacun sait ce qui l’attend ce matin. | Everyone knows what awaits them this morning. | Kila mmoja anajua kinachomsubiri asubuhi.', 'Affectations; Tâches du jour; Réassort et contrôles; Objectifs | Assignments; Today’s tasks; Restocking and checks; Targets | Ugawaji; Kazi za siku; Ujazaji na ukaguzi; Malengo'),
  ] },
];

export const LISTING = [
  step('Identifier | Identify | Tambua', 'Nom, marque, catégorie. | Name, brand, category. | Jina, chapa, kundi.'),
  step('Choisir l’unité | Choose the unit | Chagua kipimo', 'Celle qui sert à compter. | The one used for counting. | Kinachotumika kuhesabu.'),
  step('Relier les emballages | Link packaging | Unganisha vifungashio', 'Unité, pack, carton, sac. | Unit, pack, carton, bag. | Kimoja, pakiti, katoni, gunia.'),
  step('Coder | Code | Weka misimbo', 'Un code par emballage. | One code per pack. | Msimbo kwa kila kifungashio.'),
  step('Tarifer | Price | Weka bei', 'Achat, détail et gros. | Purchase, retail and wholesale. | Ununuzi, rejareja na jumla.'),
  step('Conserver | Store | Hifadhi', 'Date, froid, seuil. | Date, cold, threshold. | Tarehe, baridi, kiwango.'),
  step('Valider | Approve | Idhinisha', 'Le produit se vend. | The product sells. | Bidhaa inauzwa.'),
];
export const SUPPLY = [
  step('Regarder les ventes | Look at sales | Tazama mauzo', 'Celles de la semaine. | This week’s. | Za wiki hii.'),
  step('Compter | Count | Hesabu', 'Rayon et réserve ensemble. | Shelf and storeroom together. | Rafu na stoo pamoja.'),
  step('Comparer | Compare | Linganisha', 'Prix, délai et minimum. | Price, lead time and minimum. | Bei, muda na kiwango cha chini.'),
  step('Commander | Order | Agiza', 'Dans l’emballage du fournisseur. | In the supplier’s packaging. | Kwa kifungashio cha msambazaji.'),
  step('Accueillir | Welcome | Pokea', 'La livraison retrouve sa commande. | The delivery meets its order. | Mzigo hukutana na oda yake.'),
  step('Contrôler | Check | Kagua', 'Quantités, dates, état, froid. | Quantities, dates, condition, cold. | Idadi, tarehe, hali, baridi.'),
  step('Signaler | Report | Ripoti', 'Manquant, abîmé, non commandé. | Missing, damaged, not ordered. | Pungufu, iliyoharibika, isiyoagizwa.'),
  step('Chiffrer | Cost | Gharimu', 'Le nouveau coût est connu. | The new cost is known. | Gharama mpya hujulikana.'),
  step('Ranger | Store | Panga', 'Les dates courtes devant. | Short dates in front. | Tarehe fupi mbele.'),
];
export const EXPIRY = [
  step('Repérer | Spot | Tambua', 'Le lot, l’endroit, la quantité. | Batch, place, quantity. | Kundi, mahali, idadi.'),
  step('Avancer | Bring forward | Sogeza mbele', 'Il passe devant les autres. | It moves in front of the others. | Husogezwa mbele ya mengine.'),
  step('Choisir | Choose | Chagua', 'Rotation, retour fournisseur ou retrait. | Rotation, supplier return or withdrawal. | Mzunguko, kurudisha au kuondoa.'),
  step('Retirer | Withdraw | Ondoa', 'À la date, il ne se vend plus. | On its date, it can no longer be sold. | Tarehe ikifika, haiuzwi tena.'),
  step('Comprendre | Understand | Elewa', 'La prochaine commande en tient compte. | The next order takes it into account. | Oda ijayo huzingatia hilo.'),
];
export const DEPOSIT = [
  step('Vendre | Sell | Uza', 'La boisson et sa consigne. | The drink and its deposit. | Kinywaji na amana yake.'),
  step('Suivre | Follow | Fuatilia', 'L’emballage est chez le client. | The packaging is with the customer. | Kifungashio kiko kwa mteja.'),
  step('Reprendre | Take back | Rudisha', 'Les vides reviennent. | Empties come back. | Tupu zinarudi.'),
  step('Contrôler | Check | Kagua', 'Entier ou cassé. | Whole or broken. | Nzima au imevunjika.'),
  step('Rembourser | Refund | Rejesha fedha', 'Ou déduire de l’achat. | Or deduct from the purchase. | Au punguza kwenye ununuzi.'),
  step('Solder | Settle | Sawazisha', 'Le compte est à jour. | The account is up to date. | Akaunti imesasishwa.'),
];
export const WHOLESALE = [
  step('Prendre la commande | Take the order | Pokea oda', 'En visite, au comptoir ou au portail. | On a visit, at the counter or on the portal. | Kwenye ziara, kaunta au lango.'),
  step('Choisir l’emballage | Choose the packaging | Chagua kifungashio', 'Sac, carton ou palette. | Bag, carton or pallet. | Gunia, katoni au godoro.'),
  step('Appliquer le tarif | Apply the price | Weka bei', 'Client et volume. | Customer and volume. | Mteja na kiasi.'),
  step('Vérifier le crédit | Check credit | Kagua mkopo', 'Avant de charger. | Before loading. | Kabla ya kupakia.'),
  step('Préparer | Prepare | Andaa', 'Dates et quantités contrôlées. | Dates and quantities checked. | Tarehe na idadi hukaguliwa.'),
  step('Livrer | Deliver | Wasilisha', 'Avec retour des vides. | With empties returned. | Pamoja na kurudisha tupu.'),
  step('Facturer | Invoice | Toa ankara', 'Ce qui a été reçu. | What was received. | Kilichopokelewa.'),
  step('Suivre | Follow | Fuatilia', 'Jusqu’au règlement. | Until payment. | Hadi malipo.'),
];
export const COUNT = [
  step('Choisir la zone | Choose the area | Chagua eneo', 'Un rayon à la fois. | One shelf at a time. | Rafu moja kwa wakati.'),
  step('Compter | Count | Hesabu', 'Unités, cartons ou kilos. | Units, cartons or kilos. | Vipande, katoni au kilo.'),
  step('Comparer | Compare | Linganisha', 'Au stock attendu. | With expected stock. | Na hifadhi inayotarajiwa.'),
  step('Expliquer | Explain | Eleza', 'Casse, pesée, oubli. | Breakage, weighing, oversight. | Kuvunjika, kupima, kusahau.'),
  step('Valider | Approve | Idhinisha', 'L’ajustement est signé. | The adjustment is signed. | Marekebisho husainiwa.'),
];
export const EXCEPTIONS = [
  row('Conditionnement incohérent | Inconsistent packaging | Kifungashio kisicholingana', 'La conversion est vérifiée avant l’entrée en stock. | The conversion is checked before stock entry. | Ubadilishaji hukaguliwa kabla ya kuingia stoo.'),
  row('Date non conforme | Non-compliant date | Tarehe isiyokubalika', 'Le lot est refusé ou bloqué à la réception. | The batch is refused or blocked on receipt. | Kundi hukataliwa au huzuiwa.'),
  row('Écart de poids | Weight difference | Tofauti ya uzito', 'Mesuré, expliqué, puis suivi par fournisseur. | Measured, explained, then followed by supplier. | Hupimwa, huelezwa, kisha hufuatiliwa kwa msambazaji.'),
  row('Casier non rendu | Crate not returned | Kreti haijarudishwa', 'Le solde du client reste ouvert et visible. | The customer’s balance stays open and visible. | Salio la mteja hubaki wazi na kuonekana.'),
  row('Crédit dépassé | Credit exceeded | Mkopo umezidi', 'La commande attend une décision. | The order waits for a decision. | Oda husubiri uamuzi.'),
  row('Stock négatif | Negative stock | Hifadhi hasi', 'Un comptage est demandé sur le produit. | A count is requested for the product. | Hesabu ya bidhaa huombwa.'),
  row('Produit rappelé | Recalled product | Bidhaa iliyorudishwa', 'Vente bloquée, lots localisés, revendeurs identifiés si les ventes le permettent. | Sale blocked, batches located, resellers identified where sales allow. | Mauzo huzuiwa, makundi hutafutwa, wauzaji hutambuliwa inapowezekana.'),
  row('Écart de caisse | Till difference | Tofauti ya kaunta', 'Recompté, puis justifié. | Recounted, then justified. | Huhesabiwa tena, kisha huelezwa.'),
];
export const DASHBOARDS = [
  g('Direction | Management | Uongozi', 'La santé du commerce. | The health of the business. | Afya ya biashara.', 'Ventes et marge; Panier et transactions; Ruptures et pertes; Créances | Sales and margin; Basket and transactions; Shortages and waste; Receivables | Mauzo na faida; Kikapu na miamala; Upungufu na upotevu; Madeni'),
  g('Ventes | Sales | Mauzo', 'L’heure du pain et l’heure du dîner. | Bread hour and dinner hour. | Saa ya mkate na saa ya chakula.', 'Par heure et jour; Par emballage et poids; Par caisse; Détail et gros | By hour and day; By packaging and weight; By till; Retail and wholesale | Kwa saa na siku; Kwa kifungashio na uzito; Kwa kaunta; Rejareja na jumla'),
  g('Produits | Products | Bidhaa', 'Le plus vendu n’est pas le plus rentable. | The best seller is not the most profitable. | Inayouzwa zaidi si yenye faida zaidi.', 'Meilleures ventes; Meilleures marges; En recul; Souvent absents | Best sellers; Best margins; Declining; Often missing | Zinazouzwa zaidi; Faida bora; Zinazoshuka; Zinazokosekana'),
  g('Stock et réassort | Stock and restocking | Hifadhi na ujazaji', 'La liste d’achats de demain. | Tomorrow’s shopping list. | Orodha ya ununuzi ya kesho.', 'Valeur et couverture; Besoins; Dormants; Bloqués | Value and coverage; Needs; Dormant; Blocked | Thamani na muda; Mahitaji; Zilizolala; Zilizozuiwa'),
  g('Dates et pertes | Dates and waste | Tarehe na upotevu', 'La poubelle, traduite en argent. | The bin, translated into money. | Taka, kwa thamani ya fedha.', 'Valeur proche de l’échéance; Pertes par motif; Par fournisseur; Évolution | Value near expiry; Waste by reason; By supplier; Trend | Thamani karibu kuisha; Upotevu kwa sababu; Kwa msambazaji; Mwelekeo'),
  g('Fournisseurs | Suppliers | Wasambazaji', 'Le moins cher livre-t-il tout ? | Does the cheapest deliver everything? | Je, wa bei nafuu huleta vyote?', 'Coût moyen; Délais et retards; Conformité; Retours | Average cost; Lead times and delays; Compliance; Returns | Gharama ya wastani; Muda na ucheleweshaji; Ulinganifu; Marejesho'),
  g('Gros et distribution | Wholesale and distribution | Jumla na usambazaji', 'Vos dépôts et vos tournées. | Your depots and rounds. | Depo na safari zako.', 'Par revendeur et territoire; Taux de service; Retards de paiement; Dépôts | By reseller and territory; Service rate; Late payments; Depots | Kwa muuzaji na eneo; Kiwango cha huduma; Malipo yaliyochelewa; Depo'),
  g('Caisse et finance | Till and finance | Kaunta na fedha', 'L’argent entré, sorti, dû. | Money in, out and owed. | Fedha zilizoingia, kutoka na kudaiwa.', 'Encaissements; Dépenses; Dettes et créances; Écarts | Payments; Expenses; Payables and receivables; Differences | Makusanyo; Matumizi; Madeni; Tofauti'),
  g('Clients | Customers | Wateja', 'Les habitués, et ceux qui le deviennent. | Regulars, and those becoming one. | Wa kawaida, na wanaokuwa hivyo.', 'Nouveaux et actifs; Fréquence; Professionnels; Récompenses | New and active; Frequency; Business; Rewards | Wapya na hai; Mara; Wa biashara; Zawadi'),
];
export const KPIS = [
  KPI.margin,
  row('Marge par produit | Margin by product | Faida kwa bidhaa', 'Repérer ce qui fait vivre le commerce | Spot what keeps the business alive | Kutambua kinachoendesha biashara'),
  KPI.basket, KPI.items, KPI.turnover, KPI.coverage, KPI.shortage,
  row('Écoulement | Sell-through | Kiwango cha kuuzika', 'Mesurer la vitesse des ventes | Measure sales speed | Kupima kasi ya mauzo'),
  row('Pertes sur échéance | Expiry losses | Upotevu wa kuisha muda', 'Voir ce que les dates coûtent | See what dates cost | Kuona gharama za tarehe'),
  row('Taux de gaspillage | Waste rate | Kiwango cha upotevu', 'Mesurer les efforts pour jeter moins | Measure efforts to throw away less | Kupima juhudi za kupunguza taka'),
  row('Fiabilité du stock | Stock accuracy | Usahihi wa hifadhi', 'Savoir si l’écran dit vrai | Know whether the screen tells the truth | Kujua kama skrini inasema kweli'),
  KPI.leadTime,
  row('Conformité des livraisons | Delivery fill rate | Ukamilifu wa mizigo', 'Compter ce qui arrive vraiment | Count what really arrives | Kuhesabu kinachofika kweli'),
  KPI.loss, KPI.till, KPI.collection,
];
export const ROLES = [
  g('Gérant et direction | Owner and management | Mmiliki na uongozi', 'Savoir avant de fermer si la journée fut bonne. | Know before closing whether the day was good. | Jua kabla ya kufunga kama siku ilikuwa nzuri.', 'Marge du jour; Produits à commander; Pertes; Créances | Today’s margin; Products to order; Waste; Receivables | Faida ya leo; Bidhaa za kuagiza; Upotevu; Madeni'),
  g('Caissier | Cashier | Mhudumu wa kaunta', 'Un kilo de riz et un pack d’eau, sans hésiter. | A kilo of rice and a pack of water, no hesitation. | Kilo ya mchele na pakiti ya maji, bila kusita.', 'Scan et poids; Emballages; Consignes; Clôture | Scan and weight; Packaging; Deposits; Closing | Skani na uzito; Vifungashio; Amana; Ufungaji'),
  g('Vendeur et rayon | Sales and shelf staff | Muuzaji na rafu', 'Des rayons pleins, les dates courtes devant. | Full shelves, short dates in front. | Rafu zilizojaa, tarehe fupi mbele.', 'Prix et place; Réassort; Dates; Tâches | Price and place; Restocking; Dates; Tasks | Bei na mahali; Ujazaji; Tarehe; Kazi'),
  g('Réceptionnaire | Receiving staff | Mpokeaji', 'La porte par où tout commence. | The door where it all begins. | Mlango ambapo yote huanza.', 'Quantités; Lots et dates; Froid; Écarts | Quantities; Batches and dates; Cold; Differences | Idadi; Makundi na tarehe; Baridi; Tofauti'),
  g('Gestionnaire de stock | Stock manager | Msimamizi wa hifadhi', 'Un stock vrai, au kilo près. | True stock, to the kilo. | Hifadhi ya kweli, hadi kilo.', 'Inventaires; Transferts; Bloqués; Commandes proposées | Counts; Transfers; Blocked; Suggested orders | Hesabu; Uhamisho; Zilizozuiwa; Oda zilizopendekezwa'),
  g('Commercial | Sales rep | Wakala wa mauzo', 'La tournée du matin, les commandes du soir. | The morning round, the evening’s orders. | Ziara ya asubuhi, oda za jioni.', 'Revendeurs; Tarifs; Commandes; Créances | Resellers; Prices; Orders; Receivables | Wauzaji; Bei; Oda; Madeni'),
  g('Préparateur et livreur | Picker and driver | Mwandaaji na msafirishaji', 'Le bon sac, à la bonne porte, et les vides au retour. | The right bag, the right door, and empties on the way back. | Gunia sahihi, mlango sahihi, na tupu wakati wa kurudi.', 'Préparation; Tournée; Preuve de livraison; Consignes | Preparation; Round; Proof of delivery; Deposits | Maandalizi; Safari; Ushahidi; Amana'),
];
export const APPLICATIONS = [
  e('Espace central | Central workspace | Eneo kuu', same('Okapi Grocery Web'), 'Tout le commerce, y compris le vrac et le froid. | The whole business, bulk and cold included. | Biashara yote, pamoja na za kupima na baridi.', 'Produits et emballages; Fournisseurs et achats; Stocks, lots et dates; Ventes et clients; Finance et rapports | Products and packaging; Suppliers and purchasing; Stock, batches and dates; Sales and customers; Finance and reports | Bidhaa na vifungashio; Wasambazaji na ununuzi; Hifadhi, makundi na tarehe; Mauzo na wateja; Fedha na ripoti'),
  APP.pos('Scanner, peser, encaisser. | Scan, weigh, take payment. | Skani, pima, pokea malipo.', 'Code-barres; Vente au poids; Unité, pack, carton; Retours; Clôtures | Barcodes; Sale by weight; Unit, pack, carton; Returns; Closings | Misimbopau; Uuzaji kwa uzito; Kimoja, pakiti, katoni; Marejesho; Ufungaji'),
  APP.operations('Du camion au rayon. | From truck to shelf. | Kutoka lori hadi rafu.', 'Réceptions; Contrôle des dates; Réassort; Inventaires; Transferts | Receipts; Date checks; Restocking; Counts; Transfers | Mapokezi; Ukaguzi wa tarehe; Ujazaji; Hesabu; Uhamisho'),
  e('Revendeurs | Resellers | Wauzaji', same('Okapi Grocery & Wholesale Portal'), 'Le détaillant commande après sa fermeture. | The retailer orders after closing time. | Muuzaji anaagiza baada ya kufunga.', 'Catalogue professionnel; Devis et commandes; Factures; Livraisons | Business catalogue; Quotes and orders; Invoices; Deliveries | Orodha ya biashara; Nukuu na oda; Ankara; Uwasilishaji'),
  APP.business('Les comptes et l’organisation. | Accounts and organisation. | Hesabu na mpangilio.', 'Résultats; Dépenses; Équipes; Magasins et dépôts | Results; Expenses; Teams; Stores and depots | Matokeo; Matumizi; Timu; Maduka na depo'),
  APP.desktop('Un poste solide pour la caisse et le bureau. | A solid workstation for till and office. | Kituo imara kwa kaunta na ofisi.', 'Caisse; Achats; Prix; Contrôles | Till; Purchasing; Prices; Checks | Kaunta; Ununuzi; Bei; Ukaguzi'),
];
export const MOBILE = [
  g(same('Okapi Grocery Mobile'), 'Votre épicerie, même au marché de gros. | Your grocery, even at the wholesale market. | Duka lako, hata sokoni.', 'Ventes; À racheter; Dates proches; Équipe | Sales; To reorder; Near dates; Team | Mauzo; Za kununua; Tarehe za karibu; Timu'),
  g(same('Okapi POS Mobile'), 'Vendre sur un étal ou un événement. | Sell at a stall or an event. | Uza kibandani au kwenye tukio.', 'Scan; Poids; Emballage; Paiement | Scan; Weight; Packaging; Payment | Skani; Uzito; Kifungashio; Malipo'),
  g(same('Okapi Operations Mobile'), 'Les mains dans les cartons. | Hands in the boxes. | Mikono ndani ya katoni.', 'Réception; Dates; Réassort; Anomalies | Receiving; Dates; Restocking; Anomalies | Mapokezi; Tarehe; Ujazaji; Kasoro'),
  g(same('Okapi Store Associate Mobile'), 'Où est le sel ? Il le sait. | Where is the salt? They know. | Chumvi iko wapi? Anajua.', 'Prix; Place; Disponibilité; Demande de réassort | Price; Place; Availability; Restocking request | Bei; Mahali; Upatikanaji; Ombi la kujaza'),
  g(same('Okapi Sales Mobile'), 'Pour les commerciaux du gros. | For wholesale sales reps. | Kwa mawakala wa jumla.', 'Visites; Tarifs; Commandes; Créances | Visits; Prices; Orders; Receivables | Ziara; Bei; Oda; Madeni'),
  APP.warehouse,
  g(same('Okapi Delivery Mobile'), 'La livraison à l’aller, les vides au retour. | Deliveries out, empties back. | Mizigo kwenda, tupu kurudi.', 'Tournées; Preuve de réception; Incidents; Emballages consignés | Rounds; Proof of receipt; Incidents; Returnable packaging | Safari; Ushahidi wa mapokezi; Matukio; Vifungashio vya amana'),
  g(same('Okapi Management Mobile'), 'Pour les réseaux. | For networks. | Kwa mitandao.', 'Marges; Pertes; Alertes; Magasins | Margins; Waste; Alerts; Stores | Faida; Upotevu; Tahadhari; Maduka'),
  APP.consumer('Faire connaître vos arrivages au quartier. | Tell the neighbourhood what has arrived. | Julisha mtaa bidhaa mpya.'),
];
export const COPILOT = [
  group('Ce matin | This morning | Asubuhi hii', 'Que dois-je commander aujourd’hui ?; Quels produits sont en rupture ?; Quels fournisseurs ont augmenté leurs prix ? | What should I order today?; Which products are out of stock?; Which suppliers raised their prices? | Niagize nini leo?; Bidhaa zipi zimeisha?; Wasambazaji gani wamepandisha bei?'),
  group('Les pertes | Waste | Upotevu', 'Combien valent mes produits proches de l’échéance ?; Qu’est-ce que je jette le plus ? | What are my near-expiry products worth?; What do I throw away most? | Bidhaa zinazokaribia kuisha zina thamani gani?; Natupa nini zaidi?'),
  group('Ce mois-ci | This month | Mwezi huu', 'Quels produits me rapportent le plus ?; Quels revendeurs n’ont pas commandé ?; Quel magasin fait le mieux ? | Which products earn me the most?; Which resellers have not ordered?; Which store does best? | Bidhaa zipi zinanipa faida zaidi?; Wauzaji gani hawajaagiza?; Duka gani linafanya vizuri zaidi?'),
];
export const INTELLIGENCE = [
  g('Demande | Demand | Mahitaji', 'Fin de mois, fêtes, chaleur : les ventes s’en souviennent. | Month end, holidays, heat: sales remember. | Mwisho wa mwezi, sikukuu, joto: mauzo yanakumbuka.', 'Par jour et semaine; Par emballage; Promotions; Événements connus | By day and week; By packaging; Promotions; Known events | Kwa siku na wiki; Kwa kifungashio; Promosheni; Matukio yanayojulikana'),
  g('Réassort | Replenishment | Ujazaji', 'La quantité qui remplit le rayon sans remplir la poubelle. | The quantity that fills the shelf, not the bin. | Kiasi kinachojaza rafu, si taka.', 'Vitesse de vente; Délai et minimum; Place disponible; Commandes en cours | Sales speed; Lead time and minimum; Space available; Open orders | Kasi ya mauzo; Muda na kiwango; Nafasi iliyopo; Oda zilizopo'),
  g('Dates et gaspillage | Dates and waste | Tarehe na upotevu', 'Prévenir vaut mieux que jeter. | Preventing beats throwing away. | Kuzuia ni bora kuliko kutupa.', 'Lots lents; Pertes récurrentes; Transferts utiles; Achats à réduire | Slow batches; Recurring waste; Useful transfers; Purchases to reduce | Makundi ya polepole; Upotevu wa kujirudia; Uhamisho wenye manufaa; Ununuzi wa kupunguza'),
  g('Prix et marges | Prices and margins | Bei na faida', 'Simuler une petite hausse avant de l’afficher. | Simulate a small increase before displaying it. | Jaribu ongezeko dogo kabla ya kulionyesha.', 'Coûts en hausse; Marges qui baissent; Effet des promotions; Scénarios comparés | Rising costs; Falling margins; Promotion effect; Scenarios compared | Gharama zinazopanda; Faida zinazoshuka; Athari za promosheni; Hali kulinganishwa'),
  g('Fournisseurs | Suppliers | Wasambazaji', 'Le meilleur au total, pas seulement au prix. | The best overall, not just on price. | Bora kwa ujumla, si kwa bei tu.', 'Fiabilité; Quantités livrées; Qualité; Conditions | Reliability; Quantities delivered; Quality; Terms | Uaminifu; Idadi iliyoletwa; Ubora; Masharti'),
  g('Distribution | Distribution | Usambazaji', 'Préparer la tournée de jeudi dès lundi. | Prepare Thursday’s round on Monday. | Andaa safari ya Alhamisi tangu Jumatatu.', 'Commandes attendues; Besoins par dépôt; Clients inactifs; Risque de crédit | Expected orders; Needs by depot; Inactive customers; Credit risk | Oda zinazotarajiwa; Mahitaji kwa depo; Wateja wasio hai; Hatari ya mkopo'),
  g('Anomalies | Anomalies | Kasoro', 'Un écart anormal ressort du lot. | An unusual difference stands out. | Tofauti isiyo ya kawaida huonekana.', 'Caisse; Ajustements; Prix; Consignes | Till; Adjustments; Prices; Deposits | Kaunta; Marekebisho; Bei; Amana'),
];
export const RULES = [
  row('Stock sous le seuil | Stock below threshold | Hifadhi chini ya kiwango', 'Alerte de réassort | Restocking alert | Tahadhari ya kujaza'),
  row('Produit proche de l’échéance | Product near expiry | Bidhaa inakaribia kuisha', 'Le responsable est prévenu | The manager is told | Msimamizi hujulishwa'),
  row('Lot non conforme | Non-compliant batch | Kundi lisilokubalika', 'La vente est bloquée | The sale is blocked | Mauzo huzuiwa'),
  row('Fournisseur en retard | Late supplier | Msambazaji amechelewa', 'Une relance est préparée | A chaser is prepared | Kikumbusho huandaliwa'),
  row('Écart de réception | Receipt difference | Tofauti ya mapokezi', 'Une vérification s’ouvre | A check is opened | Uhakiki hufunguliwa'),
  row('Commande en gros validée | Wholesale order approved | Oda ya jumla imeidhinishwa', 'La préparation démarre | Preparation starts | Maandalizi huanza'),
  row('Paiement en retard | Late payment | Malipo yamechelewa', 'Une relance suit vos règles | A reminder follows your rules | Kikumbusho hufuata kanuni zako'),
  row('Emballage consigné rendu | Deposit item returned | Kifungashio kimerudishwa', 'Le solde se met à jour | The balance updates | Salio husasishwa'),
  row('Écart de caisse | Till difference | Tofauti ya kaunta', 'Un contrôle est demandé | A check is requested | Ukaguzi huombwa'),
  row('Produit sans mouvement | Product not moving | Bidhaa isiyotoka', 'Risque de stock dormant signalé | Dormant stock risk flagged | Hatari ya kulala huonyeshwa'),
];
export const OFFERS = [
  e('Épicerie indépendante | Independent grocery | Duka huru', same('Okapi Grocery Lite'), 'Vendre, encaisser, racheter. | Sell, take payment, reorder. | Uza, pokea malipo, nunua tena.', 'Catalogue et emballages; Ventes et caisse; Achats et stocks; Clients; Rapports essentiels | Catalogue and packaging; Sales and till; Purchasing and stock; Customers; Essential reports | Orodha na vifungashio; Mauzo na kaunta; Ununuzi na hifadhi; Wateja; Ripoti muhimu'),
  e('Supérette, commerce structuré | Mini-market, structured store | Superette, duka lililopangwa', same('Okapi Grocery Professional'), 'Le vrac, les dates et le froid maîtrisés. | Bulk, dates and cold under control. | Za kupima, tarehe na baridi kwa udhibiti.', 'Produits en vrac; Lots et dates; Produits sensibles; Promotions et fidélité; Marges et pertes; Équipes | Bulk products; Batches and dates; Sensitive products; Promotions and loyalty; Margins and waste; Teams | Bidhaa za kupima; Makundi na tarehe; Bidhaa nyeti; Promosheni na uaminifu; Faida na upotevu; Timu'),
  e('Réseaux et grossistes | Networks and wholesalers | Mitandao na jumla', same('Okapi Grocery Business / Advanced'), 'Des magasins, des dépôts, des tournées. | Stores, depots, rounds. | Maduka, depo, safari.', 'Magasins et entrepôts; Tarifs professionnels; Revendeurs et commerciaux; Livraisons; Achats centralisés; Intelligence et automatisations | Stores and warehouses; Business prices; Resellers and sales reps; Deliveries; Central purchasing; Intelligence and automations | Maduka na maghala; Bei za biashara; Wauzaji na mawakala; Uwasilishaji; Ununuzi wa kati; Intelligence na otomatiki'),
  e('Groupes alimentaires | Food groups | Vikundi vya chakula', same('Okapi Grocery Enterprise'), 'Une distribution à l’échelle d’un pays. | Distribution on a national scale. | Usambazaji wa kitaifa.', 'Multi-entités; Référentiels communs; Distribution étendue; Pilotage consolidé; Accompagnement dédié | Multi-entity; Shared masters; Extended distribution; Consolidated view; Dedicated support | Taasisi nyingi; Rejista za pamoja; Usambazaji mpana; Mtazamo wa pamoja; Msaada maalumu'),
];
export const COMPARE = [
  row('Okapi Grocery | Okapi Grocery | Okapi Grocery', 'Une épicerie, une supérette ou un grossiste alimentaire | A grocery, mini-market or food wholesaler | Duka la vyakula, superette au muuzaji wa jumla'),
  row('Okapi Supermarket | Okapi Supermarket | Okapi Supermarket', 'De grandes surfaces, avec beaucoup de rayons et de caisses | Large stores with many departments and tills | Maduka makubwa yenye rafu na kaunta nyingi'),
  row('Okapi General Commerce | Okapi General Commerce | Okapi General Commerce', 'Un commerce diversifié où l’alimentaire n’est qu’une partie | A diversified business where food is only a part | Biashara mchanganyiko ambayo chakula ni sehemu tu'),
  row('Okapi Restaurant | Okapi Restaurant | Okapi Restaurant', 'Des plats préparés et servis | Dishes prepared and served | Vyakula vinavyopikwa na kuhudumiwa'),
];
export const ONBOARDING = [
  step('Visiter | Visit | Tembelea', 'Le magasin, la réserve et les habitudes. | The store, the storeroom and habits. | Duka, stoo na mazoea.'),
  step('Mettre les unités d’accord | Align the units | Linganisha vipimo', 'Le point qui évite toutes les erreurs suivantes. | The step that avoids every later error. | Hatua inayozuia makosa yote.'),
  step('Reprendre les données | Bring in the data | Hamisha data', 'Prix, clients, dettes et créances. | Prices, customers, payables and receivables. | Bei, wateja na madeni.'),
  step('Compter le stock | Count the stock | Hesabu hifadhi', 'Avec les lots et les dates. | With batches and dates. | Pamoja na makundi na tarehe.'),
  step('Organiser | Organise | Panga', 'Rayons, froid, caisses, responsables. | Shelves, cold storage, tills, managers. | Rafu, baridi, kaunta, wasimamizi.'),
  step('Former | Train | Funza', 'Caissiers, réception, rayon, commerciaux. | Cashiers, receiving, shelf staff, sales reps. | Wahudumu, mapokezi, rafu, mawakala.'),
  step('Essayer | Try out | Jaribu', 'Peser, vendre un pack, rendre une consigne, clôturer. | Weigh, sell a pack, return a deposit, close. | Pima, uza pakiti, rudisha amana, funga.'),
  step('Ouvrir | Open | Fungua', 'Et vous accompagner ensuite. | And support you afterwards. | Na kukusaidia baadaye.'),
];
export const GROWTH = [
  e('Le coin de la rue | The street corner | Kona ya mtaa', 'Épicerie indépendante | Independent grocery | Duka huru', 'Vous connaissez vos clients par leur nom. | You know your customers by name. | Unawajua wateja kwa majina.', 'Ventes; Stock; Dettes et créances | Sales; Stock; Payables and receivables | Mauzo; Hifadhi; Madeni'),
  e('La réserve | The storeroom | Stoo', 'Épicerie avec réserve | Grocery with a storeroom | Duka lenye stoo', 'Acheter plus, sans perdre de vue les dates. | Buy more, without losing sight of dates. | Nunua zaidi, bila kusahau tarehe.', 'Emplacements; Réassort; Rotation | Locations; Restocking; Rotation | Maeneo; Ujazaji; Mzunguko'),
  e('Le quartier voisin | The next neighbourhood | Mtaa wa jirani', 'Réseau de supérettes | Mini-market network | Mtandao wa superette', 'Un achat pour tous, des stocks pour chacun. | One purchase for all, stock for each. | Ununuzi mmoja, hifadhi kwa kila moja.', 'Catalogue commun; Transferts; Comparaison | Shared catalogue; Transfers; Comparison | Orodha ya pamoja; Uhamisho; Ulinganisho'),
  e('La région | The region | Kanda', 'Siège et directions régionales | Head office and regional management | Makao makuu na kanda', 'Chaque niveau voit ce qui le concerne. | Each level sees what concerns it. | Kila ngazi huona kinachoihusu.', 'Responsabilités; Dépôts; Politiques | Responsibilities; Depots; Policies | Majukumu; Depo; Sera'),
  e('Le gros | Wholesale | Jumla', 'Grossiste avec dépôts | Wholesaler with depots | Jumla yenye depo', 'Vous approvisionnez ceux que vous étiez hier. | You supply those you were yesterday. | Unahudumia wale uliokuwa jana.', 'Revendeurs; Tournées; Crédit | Resellers; Rounds; Credit | Wauzaji; Safari; Mkopo'),
  e('Les marques | Brands | Chapa', 'Distributeur alimentaire | Food distributor | Msambazaji wa chakula', 'Plusieurs marques, plusieurs zones. | Several brands, several areas. | Chapa kadhaa, maeneo kadhaa.', 'Territoires; Objectifs; Service | Territories; Targets; Service | Maeneo; Malengo; Huduma'),
  e('Le groupe | The group | Kikundi', 'Groupe alimentaire Enterprise | Enterprise food group | Kikundi cha chakula Enterprise', 'Une gouvernance commune, des commerces différents. | Shared governance, different businesses. | Utawala wa pamoja, biashara tofauti.', 'Référentiels; Politiques; Vision consolidée | Masters; Policies; Consolidated view | Rejista; Sera; Mtazamo wa pamoja'),
];
