/** Facts of the product, from « Dossier 12 — Okapi Wholesale ». */
import { APP, e, g, group, KPI, row, same, step } from '../retail-kit.mjs';

export const HOUSES = [
  g('Grossiste généraliste | General wholesaler | Muuzaji wa jumla', 'Mille familles, un seul entrepôt à faire tourner. | A thousand families, one warehouse to keep moving. | Familia elfu, ghala moja la kuendesha.', 'Assortiment très large; Détaillants et revendeurs; Unités multiples; Rotation surveillée | Very wide range; Retailers and resellers; Multiple units; Watched turnover | Bidhaa nyingi sana; Wauzaji wa rejareja; Vipimo vingi; Mzunguko unaofuatiliwa'),
  g('Alimentaire et boissons | Food and drinks | Vyakula na vinywaji', 'Des dates, des lots, des livraisons avant l’aube. | Dates, batches, deliveries before dawn. | Tarehe, makundi, mizigo kabla ya alfajiri.', 'Céréales, huiles, sucre, conserves; Boissons et consignes; Lots et dates; Hôtels et restaurants | Cereals, oils, sugar, tins; Drinks and deposits; Batches and dates; Hotels and restaurants | Nafaka, mafuta, sukari, makopo; Vinywaji na amana; Makundi na tarehe; Hoteli na migahawa'),
  g('Grande consommation | Fast-moving goods | Bidhaa za matumizi ya haraka', 'Ça part vite, il faut remettre plus vite encore. | It goes fast, and must come back faster. | Hutoka haraka, lazima zirudi haraka zaidi.', 'Forte rotation; Promotions de marque; Commandes récurrentes; Territoires de vente | High turnover; Brand promotions; Recurring orders; Sales territories | Mzunguko mkubwa; Promosheni za chapa; Oda za kawaida; Maeneo ya mauzo'),
  g('Matériel technique | Technical goods | Vifaa vya kiufundi', 'Une référence exacte, en quantité. | An exact reference, in quantity. | Bidhaa sahihi, kwa wingi.', 'Matériaux et outillage; Fiches techniques; Commandes de projet; Livraison directe | Materials and tools; Technical sheets; Project orders; Direct delivery | Malighafi na zana; Karatasi za kiufundi; Oda za miradi; Uwasilishaji wa moja kwa moja'),
  g('Fournitures professionnelles | Professional supplies | Vifaa vya ofisi na taasisi', 'Écoles, bureaux, cliniques : des contrats plus que des tickets. | Schools, offices, clinics: contracts more than receipts. | Shule, ofisi, kliniki: mikataba zaidi ya risiti.', 'Contrats annuels; Catalogues par client; Plusieurs adresses; Facturation groupée | Annual contracts; Catalogues per customer; Several addresses; Grouped invoicing | Mikataba ya mwaka; Orodha kwa mteja; Anwani kadhaa; Ankara za pamoja'),
  g('Importateur et négociant | Importer and trader | Mwagizaji na mfanyabiashara', 'Acheter là-bas, gagner ici, sans surprise au port. | Buy over there, earn here, no surprise at the port. | Nunua huko, pata faida hapa, bila mshangao bandarini.', 'Devises et Incoterms; Fret et dédouanement; Coût rendu; Répartition des frais | Currencies and Incoterms; Freight and clearance; Landed cost; Cost allocation | Sarafu na Incoterms; Usafirishaji na forodha; Gharama kamili; Mgawanyo wa gharama'),
  g('Semi-grossiste | Semi-wholesaler | Muuzaji wa nusu jumla', 'Le carton entier ou ouvert, selon le client. | A full or opened carton, depending on the customer. | Katoni nzima au iliyofunguliwa, kulingana na mteja.', 'Volumes intermédiaires; Point de vente et réserve; Prix par palier; Crédit de proximité | Mid volumes; Shop and storeroom; Tiered prices; Local credit | Kiasi cha kati; Duka na stoo; Bei za ngazi; Mkopo wa karibu'),
  g('Cash & Carry | Cash & Carry | Cash & Carry', 'Le client pousse son chariot, paie, repart livré. | The customer pushes a trolley, pays and leaves supplied. | Mteja husukuma toroli, hulipa, huondoka na bidhaa.', 'Accès professionnel; Libre-service en volume; Caisses; Contrôle de sortie | Trade access; Volume self-service; Tills; Exit check | Ruhusa ya biashara; Kujihudumia kwa wingi; Kaunta; Ukaguzi wa kutoka'),
  g('Centrale et groupement d’achat | Buying group | Kikundi cha ununuzi', 'Plusieurs commerces, une seule voix face au fournisseur. | Several shops, one voice facing the supplier. | Maduka kadhaa, sauti moja mbele ya msambazaji.', 'Membres et besoins; Achats groupés; Répartition; Conditions négociées | Members and needs; Pooled purchasing; Allocation; Negotiated terms | Wanachama na mahitaji; Ununuzi wa pamoja; Mgawanyo; Masharti'),
];
export const BUYERS = [
  row('Détaillant | Retailer | Muuzaji wa rejareja', 'Être réapprovisionné à temps, sans réclamer | Be restocked on time, without chasing | Kujaziwa kwa wakati, bila kufuatilia'),
  row('Revendeur | Reseller | Mchuuzi', 'Un prix qui lui laisse une marge | A price that leaves a margin | Bei inayomwachia faida'),
  row('Semi-grossiste | Semi-wholesaler | Muuzaji wa nusu jumla', 'Des volumes intermédiaires, au bon palier | Mid volumes, at the right tier | Kiasi cha kati, kwa ngazi sahihi'),
  row('Restaurant et hôtel | Restaurant and hotel | Mgahawa na hoteli', 'Des livraisons régulières, à heure fixe | Regular deliveries, at a set time | Mizigo ya kawaida, saa maalumu'),
  row('Entreprise | Company | Kampuni', 'Des contrats et des factures claires | Contracts and clear invoices | Mikataba na ankara wazi'),
  row('Institution et école | Institution and school | Taasisi na shule', 'Des devis, des validations, des livraisons multiples | Quotes, approvals, multiple deliveries | Makadirio, idhini, mizigo mingi'),
  row('Entrepreneur | Contractor | Mkandarasi', 'Des quantités par projet | Quantities by project | Idadi kwa mradi'),
];

export const TIERS = [
  row('1 à 4 cartons | 1 to 4 cartons | Katoni 1 hadi 4', 'Tarif de base du client professionnel | Base trade price | Bei ya msingi ya biashara'),
  row('5 à 19 cartons | 5 to 19 cartons | Katoni 5 hadi 19', 'Premier palier, appliqué dès le cinquième carton | First tier, applied from the fifth carton | Ngazi ya kwanza, kuanzia katoni ya tano'),
  row('20 à 49 cartons | 20 to 49 cartons | Katoni 20 hadi 49', 'Deuxième palier, visible avant de confirmer | Second tier, visible before confirming | Ngazi ya pili, huonekana kabla ya kuthibitisha'),
  row('50 cartons et plus | 50 cartons and more | Katoni 50 na zaidi', 'Conditions négociées, sous contrôle de la marge | Negotiated terms, with the margin checked | Masharti ya makubaliano, faida ikikaguliwa'),
];
export const PRICING = [
  g('Un prix pour chaque relation | A price for every relationship | Bei kwa kila uhusiano', 'Le client voit le sien, et seulement le sien. | Customers see theirs, and only theirs. | Mteja huona yake tu.', 'Par catégorie de client; Par volume et conditionnement; Par territoire; Par contrat; Par campagne | By customer category; By volume and packaging; By territory; By contract; By campaign | Kwa kundi la wateja; Kwa kiasi na kifungashio; Kwa eneo; Kwa mkataba; Kwa kampeni'),
  g('Un plancher qui tient | A floor that holds | Kiwango cha chini kinachoshikilia', 'Le commercial négocie librement au-dessus. | Salespeople negotiate freely above it. | Muuzaji hujadili kwa uhuru juu yake.', 'Marge minimale; Remise maximale par rôle; Validation des exceptions; Historique des prix | Minimum margin; Maximum discount by role; Exception approval; Price history | Faida ya chini; Punguzo la juu kwa kazi; Idhini ya hali maalumu; Historia ya bei'),
  g('Des promotions mesurées | Measured promotions | Promosheni zinazopimwa', 'On sait si elle a vendu, ou seulement coûté. | You know whether it sold, or only cost. | Unajua kama iliuza, au iligharimu tu.', 'Quantités offertes; Lots et assortiments; Dates de validité; Résultat par client | Free quantities; Bundles; Validity dates; Result by customer | Bidhaa za bure; Vifurushi; Tarehe za uhalali; Matokeo kwa mteja'),
];

export const ACCOUNT = [
  g('Le compte professionnel | The trade account | Akaunti ya biashara', 'Toute la relation, sans ouvrir dix fichiers. | The whole relationship, without opening ten files. | Uhusiano wote, bila kufungua faili kumi.', 'Identité et contacts; Adresses de livraison; Tarifs et contrats; Historique d’achat; Documents | Identity and contacts; Delivery addresses; Prices and contracts; Purchase history; Documents | Utambulisho na mawasiliano; Anwani; Bei na mikataba; Historia ya ununuzi; Nyaraka'),
  g('Le crédit | Credit | Mkopo', 'Une limite connue de tous, avant de promettre. | A limit everyone knows, before promising. | Kikomo kinachojulikana, kabla ya kuahidi.', 'Plafond et durée; Encours en direct; Échéances; Blocage ou dérogation; Validation finance | Limit and term; Live balance; Due dates; Hold or exception; Finance approval | Kikomo na muda; Deni papo hapo; Tarehe za malipo; Kuzuia au kuruhusu; Idhini ya fedha'),
  g('Le recouvrement | Collection | Ukusanyaji', 'Relancer à temps garde le client et l’argent. | A timely reminder keeps both customer and money. | Kukumbusha kwa wakati huhifadhi mteja na fedha.', 'Créances par ancienneté; Relances; Promesses de paiement; Paiements partiels; Escalade | Aged receivables; Reminders; Payment promises; Partial payments; Escalation | Madai kwa umri; Vikumbusho; Ahadi za malipo; Malipo ya sehemu; Kupandisha ngazi'),
  g('Les contrats | Contracts | Mikataba', 'Ce qui est promis, ce qui est déjà livré. | What was promised, what is already delivered. | Kilichoahidiwa, kilicholetwa tayari.', 'Volumes engagés; Calendrier; Prix fixés; Exécution suivie; Renouvellement | Committed volumes; Schedule; Fixed prices; Tracked execution; Renewal | Kiasi kilichokubaliwa; Ratiba; Bei zilizowekwa; Utekelezaji; Kuhuisha'),
];

export const FAMILIES = [
  { id: 'marchandises', title: 'Les marchandises | Goods | Bidhaa', lead: 'Trouver, acheter, faire venir. | Find, buy, bring in. | Tafuta, nunua, leta.', groups: [
    g('Référentiel | Master data | Rejista', 'De l’unité à la palette, un seul code. | From unit to pallet, one code. | Kutoka kimoja hadi godoro, msimbo mmoja.', 'Codes et marques; Familles configurables; Unité, carton, palette; Poids et volume; Fiches et documents | Codes and brands; Configurable families; Unit, carton, pallet; Weight and volume; Sheets and documents | Misimbo na chapa; Familia zinazopangwa; Kimoja, katoni, godoro; Uzito na ujazo; Nyaraka'),
    g('Fournisseurs | Suppliers | Wasambazaji', 'Le moins cher n’est pas toujours le mieux-disant. | The cheapest is not always the best offer. | Bei nafuu si ofa bora daima.', 'Offres comparées; Conditions et paliers; Délais réels; Qualité et litiges; Négociations | Compared offers; Terms and tiers; Real lead times; Quality and disputes; Negotiations | Ofa kulinganishwa; Masharti na ngazi; Muda halisi; Ubora na migogoro; Majadiliano'),
    g('Importation | Importing | Uagizaji', 'Chaque frais finit dans le coût du carton. | Every charge ends up in the carton’s cost. | Kila gharama huingia kwenye gharama ya katoni.', 'Devises; Incoterms; Fret et assurance; Droits et dédouanement; Coût rendu | Currencies; Incoterms; Freight and insurance; Duties and clearance; Landed cost | Sarafu; Incoterms; Usafirishaji na bima; Ushuru na forodha; Gharama kamili'),
    g('Réceptions et lots | Receiving and batches | Mapokezi na makundi', 'Le premier entré, ou le premier périmé, sort d’abord. | First in, or first to expire, goes out first. | Kilichoingia au kinachoisha kwanza hutoka kwanza.', 'Quantités et état; Lots et dates; FIFO et FEFO; Écarts et litiges; Produits rappelés | Quantities and condition; Batches and dates; FIFO and FEFO; Differences and disputes; Recalled products | Idadi na hali; Makundi na tarehe; FIFO na FEFO; Tofauti na migogoro; Bidhaa zilizorudishwa'),
  ] },
  { id: 'entrepots', title: 'Les entrepôts | Warehouses | Maghala', lead: 'La vitesse se gagne dans les allées. | Speed is won in the aisles. | Kasi hupatikana kwenye njia za ghala.', groups: [
    g('Emplacements | Locations | Maeneo', 'Une palette perdue, c’est une vente perdue. | A lost pallet is a lost sale. | Godoro lililopotea ni uuzaji uliopotea.', 'Zones et allées; Disponible, réservé, bloqué; Transferts; Inventaires tournants | Areas and aisles; Available, reserved, blocked; Transfers; Cycle counts | Sehemu na njia; Ipo, imetengwa, imezuiwa; Uhamisho; Hesabu za mzunguko'),
    g('Préparation | Order picking | Maandalizi', 'Une liste courte, un trajet court. | A short list, a short walk. | Orodha fupi, mwendo mfupi.', 'Listes de prélèvement; Regroupement; Contrôle; Emballage; Mise en palette | Picking lists; Consolidation; Checking; Packing; Palletising | Orodha za kukusanya; Kuunganisha; Ukaguzi; Kufunga; Kupanga kwenye godoro'),
    g('Expédition et livraison | Shipping and delivery | Usafirishaji', 'Jusqu’à la signature du détaillant. | Right up to the retailer’s signature. | Hadi saini ya muuzaji.', 'Tournées et véhicules; Transporteurs; Livraison directe ou retrait; Réserves; Preuve de livraison | Rounds and vehicles; Carriers; Direct delivery or pick-up; Reservations; Proof of delivery | Safari na magari; Wasafirishaji; Kuletewa au kuchukua; Dosari; Ushahidi'),
    g('Retours et litiges | Returns and disputes | Marejesho na migogoro', 'Un motif, une décision, un avoir. | A reason, a decision, a credit note. | Sababu, uamuzi, mkopo.', 'Demande et photos; Contrôle du produit; Avoir ou échange; Retour fournisseur | Request and photos; Product check; Credit or exchange; Supplier return | Ombi na picha; Ukaguzi; Mkopo au kubadilisha; Kurudisha kwa msambazaji'),
  ] },
  { id: 'commerce', title: 'Le commerce | Selling | Biashara', lead: 'Des clients que l’on connaît, des commandes qui reviennent. | Customers you know, orders that come back. | Wateja unaowajua, oda zinazorudi.', groups: [
    g('Relation commerciale | Customer relations | Uhusiano wa biashara', 'Un client silencieux depuis un mois se remarque. | A customer silent for a month gets noticed. | Mteja aliyekaa kimya mwezi mmoja huonekana.', 'Prospects et visites; Territoires; Portefeuilles; Réclamations; Objectifs | Prospects and visits; Territories; Portfolios; Claims; Targets | Wateja watarajiwa na ziara; Maeneo; Orodha za wateja; Malalamiko; Malengo'),
    g('Devis et commandes | Quotes and orders | Makadirio na oda', 'La disponibilité, le prix et le crédit en un regard. | Availability, price and credit at a glance. | Upatikanaji, bei na mkopo kwa mtazamo mmoja.', 'Devis à versions; Commandes en ligne ou au téléphone; Réservation; Reliquats; Statuts | Versioned quotes; Online or phone orders; Reservation; Backorders; Statuses | Makadirio yenye matoleo; Oda mtandaoni au simu; Uhifadhi; Mabaki; Hali'),
    g('Commandes récurrentes | Recurring orders | Oda za kawaida', 'Le mardi du client revient tout seul. | The customer’s Tuesday order returns by itself. | Oda ya Jumanne ya mteja hurudi yenyewe.', 'Calendrier; Quantités prévues; Ajustement avant envoi; Contrat suivi | Schedule; Planned quantities; Adjustment before sending; Tracked contract | Ratiba; Idadi iliyopangwa; Marekebisho kabla ya kutuma; Mkataba'),
    g('Commissions | Commissions | Kamisheni', 'Calculées sur l’encaissé, si vous le voulez. | Based on what is collected, if you wish. | Kwa kilichokusanywa, ukipenda.', 'Règles par équipe; Objectifs; Ventes ou encaissements; Validation | Rules by team; Targets; Sales or collections; Approval | Kanuni kwa timu; Malengo; Mauzo au makusanyo; Idhini'),
  ] },
  { id: 'gestion', title: 'La gestion | Administration | Utawala', lead: 'La rigueur d’une grande maison, à votre taille. | The rigour of a large house, at your size. | Umakini wa kampuni kubwa, kwa ukubwa wako.', groups: [
    g('Factures et paiements | Invoices and payments | Ankara na malipo', 'Chaque règlement retrouve sa facture. | Every payment finds its invoice. | Kila malipo hupata ankara yake.', 'Factures et avoirs; Acomptes; Paiements partiels; Rapprochement | Invoices and credits; Deposits; Partial payments; Reconciliation | Ankara na mikopo; Malipo ya awali; Malipo ya sehemu; Ulinganisho'),
    g('Rentabilité | Profitability | Faida', 'Un gros client peut coûter cher. | A big customer can be costly. | Mteja mkubwa anaweza kugharimu.', 'Par client et canal; Par produit; Coût logistique; Marge nette de transport | By customer and channel; By product; Logistics cost; Margin after transport | Kwa mteja na njia; Kwa bidhaa; Gharama za usafirishaji; Faida baada ya usafiri'),
    g('Équipes | Teams | Timu', 'Chacun ses droits, chacun ses limites. | Everyone has rights, everyone has limits. | Kila mmoja na haki, na mipaka yake.', 'Rôles et accès; Validations; Tâches; Performance | Roles and access; Approvals; Tasks; Performance | Majukumu na ruhusa; Idhini; Kazi; Utendaji'),
    g('Traçabilité | Traceability | Ufuatiliaji', 'Un lot, ses clients, ses dates. | A batch, its customers, its dates. | Kundi, wateja wake, tarehe zake.', 'Lots expédiés; Rappels; Journal des prix; Documents conservés | Shipped batches; Recalls; Price log; Stored documents | Makundi yaliyotumwa; Kurudishwa; Kumbukumbu za bei; Nyaraka'),
  ] },
];

export const SUPPLY = [
  step('Lire les besoins | Read the needs | Soma mahitaji', 'Commandes, contrats, ventes. | Orders, contracts, sales. | Oda, mikataba, mauzo.'),
  step('Mesurer l’écart | Measure the gap | Pima pengo', 'Stock présent, stock en route. | Stock on hand, stock on the way. | Hifadhi iliyopo, iliyo njiani.'),
  step('Consulter | Consult | Uliza', 'Les fournisseurs qualifiés. | The qualified suppliers. | Wasambazaji waliohitimu.'),
  step('Négocier | Negotiate | Jadili', 'Prix, palier, délai, paiement. | Price, tier, lead time, payment. | Bei, ngazi, muda, malipo.'),
  step('Commander | Order | Agiza', 'Validée, puis transmise. | Approved, then sent. | Huidhinishwa, kisha hutumwa.'),
  step('Suivre | Follow | Fuatilia', 'Un retard se prépare. | A delay can be planned for. | Ucheleweshaji hupangiwa.'),
  step('Recevoir | Receive | Pokea', 'Quantité, lot, date, état. | Quantity, batch, date, condition. | Idadi, kundi, tarehe, hali.'),
  step('Ranger | Put away | Panga', 'Une place par palette. | A place for each pallet. | Mahali kwa kila godoro.'),
  step('Vérifier la facture | Check the invoice | Kagua ankara', 'Contre le reçu et le contrat. | Against receipt and contract. | Dhidi ya mapokezi na mkataba.'),
  step('Actualiser le coût | Update the cost | Sasisha gharama', 'Vos marges restent vraies. | Your margins stay true. | Faida yako hubaki sahihi.'),
];
export const SALE = [
  step('Reconnaître le client | Recognise the customer | Mtambue mteja', 'Son profil, ses conditions. | Profile and terms. | Wasifu na masharti yake.', 'Commercial | Sales | Mauzo'),
  step('Appliquer ses prix | Apply their prices | Tumia bei zake', 'Contrat, palier, promotion. | Contract, tier, promotion. | Mkataba, ngazi, promosheni.', 'Commercial | Sales | Mauzo'),
  step('Vérifier la disponibilité | Check availability | Kagua upatikanaji', 'Par entrepôt et par lot. | By warehouse and batch. | Kwa ghala na kundi.', 'Commercial | Sales | Mauzo'),
  step('Contrôler le crédit | Check credit | Kagua mkopo', 'Dans la limite, on avance. | Within the limit, we go on. | Ndani ya kikomo, tunaendelea.', 'Finance | Finance | Fedha'),
  step('Valider | Approve | Idhinisha', 'Seulement les exceptions. | Exceptions only. | Hali maalumu tu.', 'Responsable | Manager | Msimamizi'),
  step('Réserver et confirmer | Reserve and confirm | Tenga na thibitisha', 'Le client a une date. | The customer has a date. | Mteja ana tarehe.', 'Commercial | Sales | Mauzo'),
  step('Préparer | Prepare | Andaa', 'Prélevé, contrôlé, emballé. | Picked, checked, packed. | Hukusanywa, hukaguliwa, hufungwa.', 'Entrepôt | Warehouse | Ghala'),
  step('Expédier | Ship | Tuma', 'Ou remettre au quai. | Or hand over at the dock. | Au kabidhi mapokezi.', 'Logistique | Logistics | Usafirishaji'),
  step('Facturer | Invoice | Toa ankara', 'Ce qui est livré, rien d’autre. | What was delivered, nothing else. | Kilichofika tu.', 'Finance | Finance | Fedha'),
  step('Suivre le règlement | Follow payment | Fuatilia malipo', 'Jusqu’à l’échéance. | Until the due date. | Hadi tarehe ya mwisho.', 'Finance | Finance | Fedha'),
];
export const CARRY = [
  step('Accueillir | Welcome | Karibisha', 'Le professionnel est identifié. | The trade customer is identified. | Mteja wa biashara hutambuliwa.'),
  step('Choisir | Choose | Chagua', 'Au carton ou à la palette. | By carton or pallet. | Kwa katoni au godoro.'),
  step('Afficher le palier | Show the tier | Onyesha ngazi', 'Deux cartons de plus changent le prix. | Two more cartons change the price. | Katoni mbili zaidi hubadili bei.'),
  step('Compter | Count | Hesabu', 'Le chariot, pas les souvenirs. | The trolley, not the memory. | Toroli, si kumbukumbu.'),
  step('Encaisser | Take payment | Pokea malipo', 'Comptant, ou selon son compte. | Cash, or on account. | Taslimu, au kwa akaunti.'),
  step('Laisser sortir | Let out | Ruhusu kutoka', 'Le document suffit au contrôle. | The document is enough for the check. | Hati inatosha kwa ukaguzi.'),
];
export const RECURRING = [
  step('Ouvrir le contrat | Open the contract | Fungua mkataba', 'Produits, volumes, calendrier. | Products, volumes, schedule. | Bidhaa, kiasi, ratiba.'),
  step('Proposer les quantités | Suggest quantities | Pendekeza idadi', 'Selon les derniers besoins. | Based on recent needs. | Kulingana na mahitaji ya karibuni.'),
  step('Faire confirmer | Get confirmation | Pata uthibitisho', 'Le client ajuste en un geste. | The customer adjusts in one action. | Mteja hurekebisha mara moja.'),
  step('Réserver | Reserve | Tenga', 'Avant les ventes du jour. | Before the day’s sales. | Kabla ya mauzo ya siku.'),
  step('Livrer et facturer | Deliver and invoice | Wasilisha na toa ankara', 'Au jour convenu. | On the agreed day. | Siku iliyokubaliwa.'),
  step('Mettre à jour le contrat | Update the contract | Sasisha mkataba', 'Fait, restant, à venir. | Done, remaining, coming. | Kilichofanyika, kilichobaki, kijacho.'),
];
export const SHIPPING = [
  step('Affecter l’entrepôt | Assign the warehouse | Chagua ghala', 'Le plus proche qui a tout. | The nearest with everything. | La karibu lenye vyote.'),
  step('Créer la liste | Create the list | Unda orodha', 'Dans l’ordre des allées. | In aisle order. | Kwa mpangilio wa njia.'),
  step('Prélever | Pick | Kusanya', 'Chaque article est scanné. | Every item is scanned. | Kila bidhaa huskaniwa.'),
  step('Contrôler | Check | Kagua', 'Par une autre personne. | By someone else. | Na mtu mwingine.'),
  step('Emballer | Pack | Funga', 'Colis, palette, étiquette. | Parcel, pallet, label. | Kifurushi, godoro, lebo.'),
  step('Regrouper par secteur | Group by area | Panga kwa eneo', 'Le camion suit la route. | The truck follows the road. | Lori hufuata njia.'),
  step('Charger | Load | Pakia', 'Le dernier livré au fond. | Last delivery at the back. | Cha mwisho ndani kabisa.'),
  step('Livrer | Deliver | Wasilisha', 'Signature, photo, réserves. | Signature, photo, reservations. | Saini, picha, dosari.'),
  step('Clore la tournée | Close the round | Funga safari', 'Retours et incidents compris. | Returns and incidents included. | Pamoja na marejesho na matukio.'),
];
export const COLLECTION = [
  step('Repérer | Spot | Tambua', 'Les factures échues du matin. | This morning’s overdue invoices. | Ankara zilizopita muda leo asubuhi.'),
  step('Comprendre | Understand | Elewa', 'Oubli, litige ou difficulté ? | Oversight, dispute or difficulty? | Kusahau, mgogoro au ugumu?'),
  step('Prioriser | Prioritise | Weka kipaumbele', 'Montant et ancienneté. | Amount and age. | Kiasi na umri.'),
  step('Relancer | Remind | Kumbusha', 'Avec le ton qui convient. | In the right tone. | Kwa lugha inayofaa.'),
  step('Noter la promesse | Record the promise | Andika ahadi', 'Une date et un montant. | A date and an amount. | Tarehe na kiasi.'),
  step('Vérifier | Check | Hakikisha', 'Le jour dit, pas une semaine après. | On the day, not a week later. | Siku hiyo, si wiki baadaye.'),
  step('Clore ou escalader | Close or escalate | Funga au pandisha', 'Une personne décide. | A person decides. | Mtu huamua.'),
];
export const EXCEPTIONS = [
  row('Client non autorisé au crédit | Customer without credit | Mteja asiye na mkopo', 'Paiement comptant proposé, ou demande d’ouverture. | Cash payment offered, or an application opened. | Malipo taslimu, au ombi la mkopo.'),
  row('Plafond dépassé | Limit exceeded | Kikomo kimezidi', 'La commande attend l’avis de la finance. | The order waits for finance. | Oda husubiri fedha.'),
  row('Tarif de contrat expiré | Contract price expired | Bei ya mkataba imeisha', 'Le prix du jour s’affiche, le renouvellement est lancé. | Today’s price shows, renewal is started. | Bei ya leo huonekana, uhuishaji huanza.'),
  row('Prix sous le seuil | Price below floor | Bei chini ya kiwango', 'Rien ne part sans validation. | Nothing goes without approval. | Hakuna kinachotoka bila idhini.'),
  row('Stock insuffisant | Insufficient stock | Hifadhi haitoshi', 'Livraison partielle, autre entrepôt ou équivalent. | Partial delivery, another warehouse or an equivalent. | Sehemu, ghala lingine au mbadala.'),
  row('Marchandise endommagée | Damaged goods | Bidhaa iliyoharibika', 'Isolée, photographiée, réclamée au bon responsable. | Isolated, photographed, claimed from the right party. | Hutengwa, hupigwa picha, hudaiwa kwa mhusika.'),
  row('Commande urgente | Urgent order | Oda ya haraka', 'Sa priorité est visible jusqu’au quai. | Its priority shows all the way to the dock. | Kipaumbele chake huonekana hadi mapokezi.'),
  row('Destination inaccessible | Unreachable destination | Mahali pasipofikika', 'Le client est prévenu, une nouvelle date est fixée. | The customer is told, a new date is set. | Mteja hujulishwa, tarehe mpya huwekwa.'),
  row('Facture contestée | Disputed invoice | Ankara yenye mgogoro', 'Commande, bon et preuve sont réunis. | Order, note and proof are put together. | Oda, hati na ushahidi huwekwa pamoja.'),
  row('Produit rappelé | Recalled product | Bidhaa iliyorudishwa', 'Les clients livrés sont listés, le lot est bloqué. | Supplied customers are listed, the batch is blocked. | Wateja waliopokea huorodheshwa, kundi huzuiwa.'),
  row('Erreur de préparation | Picking error | Kosa la maandalizi', 'Corrigée au contrôle, comprise ensuite. | Corrected at the check, then understood. | Hurekebishwa ukaguzini, kisha kueleweka.'),
];
export const DASHBOARDS = [
  g('Direction | Management | Uongozi', 'Volumes, marge, trésorerie : l’équilibre d’une maison de gros. | Volumes, margin, cash: the balance of a wholesale house. | Kiasi, faida, fedha: mizani ya jumla.', 'Ventes et marge; Résultat; Encours; Entrepôts | Sales and margin; Result; Receivables; Warehouses | Mauzo na faida; Matokeo; Madai; Maghala'),
  g('Ventes B2B | B2B sales | Mauzo ya B2B', 'Les clients qui montent, ceux qui s’éloignent. | Customers growing, customers drifting. | Wateja wanaokua, wanaoondoka.', 'Par client et territoire; Devis; Fréquence; Objectifs | By customer and territory; Quotes; Frequency; Targets | Kwa mteja na eneo; Makadirio; Mara; Malengo'),
  g('Achats | Purchasing | Ununuzi', 'Le vrai prix d’un bon fournisseur. | The real price of a good supplier. | Bei halisi ya msambazaji mzuri.', 'Coûts et variations; Retards; Écarts; Engagements | Costs and changes; Delays; Differences; Commitments | Gharama na mabadiliko; Ucheleweshaji; Tofauti; Ahadi'),
  g('Stocks | Stock | Hifadhi', 'Combien de jours tient chaque famille. | How many days each family will last. | Kila familia itadumu siku ngapi.', 'Couverture; Rotation; Dates proches; Dormants | Coverage; Turnover; Close dates; Dormant | Muda; Mzunguko; Tarehe za karibu; Iliyolala'),
  g('Logistique | Logistics | Usafirishaji', 'À l’heure et complet, ou pas. | On time and complete, or not. | Kwa wakati na kamili, au la.', 'OTIF; Préparations; Tournées; Coût par livraison | OTIF; Picking; Rounds; Cost per delivery | OTIF; Maandalizi; Safari; Gharama kwa uwasilishaji'),
  g('Finance et recouvrement | Finance and collection | Fedha na ukusanyaji', 'L’argent gagné, l’argent rentré. | Money earned, money in. | Fedha iliyopatikana, iliyoingia.', 'Ancienneté des créances; DSO; Promesses; Paiements fournisseurs | Receivables ageing; DSO; Promises; Supplier payments | Umri wa madai; DSO; Ahadi; Malipo ya wasambazaji'),
  g('Cash & Carry | Cash & Carry | Cash & Carry', 'Votre surface de vente, heure par heure. | Your sales floor, hour by hour. | Eneo lako la mauzo, saa kwa saa.', 'Passages; Panier; Caisses; Paliers atteints | Visits; Basket; Tills; Tiers reached | Wateja; Kikapu; Kaunta; Ngazi zilizofikiwa'),
  g('Contrats | Contracts | Mikataba', 'Le promis et le livré, côte à côte. | Promised and delivered, side by side. | Kilichoahidiwa na kilicholetwa, pamoja.', 'Exécution; Volumes restants; Échéances; Rentabilité | Execution; Remaining volumes; Due dates; Profitability | Utekelezaji; Kiasi kilichobaki; Tarehe; Faida'),
];
export const KPIS = [
  KPI.revenue, KPI.margin,
  row('Volume vendu | Volume sold | Kiasi kilichouzwa', 'Mesurer des cartons, pas seulement des montants | Measure cartons, not only amounts | Kupima katoni, si fedha tu'),
  row('Commande moyenne | Average order | Wastani wa oda', 'Voir si vos paliers donnent envie | See whether your tiers attract | Kuona kama ngazi zinavutia'),
  row('Conversion des devis | Quote conversion | Ubadilishaji wa makadirio', 'Mesurer l’efficacité commerciale | Measure sales effectiveness | Kupima ufanisi wa mauzo'),
  row('Fréquence d’achat | Purchase frequency | Mara za ununuzi', 'Repérer un client qui espace ses commandes | Spot a customer ordering less often | Kutambua mteja anayepunguza oda'),
  KPI.retention, KPI.turnover, KPI.coverage, KPI.shortage,
  row('Coût d’acquisition | Landed cost | Gharama kamili', 'Connaître le coût réel des marchandises | Know the real cost of goods | Kujua gharama halisi'),
  row('OTIF | OTIF | OTIF', 'Livrer à temps et au complet | Deliver on time and in full | Kuwasilisha kwa wakati na kamili'),
  row('Livraisons complètes | Complete deliveries | Mizigo kamili', 'Mesurer la qualité de la préparation | Measure picking quality | Kupima ubora wa maandalizi'),
  row('DSO | DSO | DSO', 'Suivre le délai moyen de règlement | Follow the average payment time | Kufuatilia wastani wa muda wa malipo'),
  KPI.collection,
  row('Marge par client | Margin by customer | Faida kwa mteja', 'Savoir qui fait vraiment vivre la maison | Know who really sustains the business | Kujua nani anaitunza biashara'),
  row('Marge par canal | Margin by channel | Faida kwa njia', 'Comparer livraison, comptoir et Cash & Carry | Compare delivery, counter and Cash & Carry | Kulinganisha uwasilishaji, kaunta na Cash & Carry'),
  KPI.returns,
];
export const ROLES = [
  g('Direction | Management | Uongozi', 'Volumes, marges et risques sur la même page. | Volumes, margins and risks on one page. | Kiasi, faida na hatari ukurasa mmoja.', 'Résultats; Encours; Validations; Contrats | Results; Receivables; Approvals; Contracts | Matokeo; Madai; Idhini; Mikataba'),
  g('Directeur commercial | Sales director | Mkurugenzi wa mauzo', 'Ses territoires, ses équipes, ses écarts. | Territories, teams, gaps. | Maeneo, timu, tofauti.', 'Objectifs; Remises; Portefeuilles; Commissions | Targets; Discounts; Portfolios; Commissions | Malengo; Punguzo; Wateja; Kamisheni'),
  g('Commercial terrain | Field salesperson | Muuzaji wa nje', 'Le prix, le stock et l’encours, devant le client. | Price, stock and balance, in front of the customer. | Bei, hifadhi na deni, mbele ya mteja.', 'Visites; Devis; Commandes; Paiements | Visits; Quotes; Orders; Payments | Ziara; Makadirio; Oda; Malipo'),
  g('Acheteur | Buyer | Mnunuzi', 'Négocier avec l’historique sous les yeux. | Negotiate with the history in view. | Jadili ukiona historia.', 'Offres; Importations; Coûts; Délais | Offers; Imports; Costs; Lead times | Ofa; Uagizaji; Gharama; Muda'),
  g('Responsable d’entrepôt | Warehouse manager | Mkuu wa ghala', 'Les vagues du jour, dans le bon ordre. | Today’s waves, in the right order. | Kazi za leo, kwa mpangilio sahihi.', 'Réceptions; Préparations; Inventaires; Quais | Receiving; Picking; Counts; Docks | Mapokezi; Maandalizi; Hesabu; Vituo'),
  g('Préparateur | Picker | Mkusanyaji', 'Allée 4, niveau 2, six cartons. | Aisle 4, level 2, six cartons. | Njia ya 4, ngazi ya 2, katoni sita.', 'Liste; Scan; Quantité; Anomalie | List; Scan; Quantity; Anomaly | Orodha; Skani; Idadi; Kasoro'),
  g('Chauffeur | Driver | Dereva', 'L’ordre des clients, l’ordre du camion. | The customers’ order, the truck’s order. | Mpangilio wa wateja na wa lori.', 'Tournée; Preuves; Réserves; Incidents | Round; Proofs; Reservations; Incidents | Safari; Ushahidi; Dosari; Matukio'),
  g('Crédit et recouvrement | Credit and collection | Mikopo na ukusanyaji', 'Dire oui sans prendre de risque inutile. | Say yes without needless risk. | Kusema ndiyo bila hatari isiyo ya lazima.', 'Plafonds; Relances; Promesses; Blocages | Limits; Reminders; Promises; Holds | Viwango; Vikumbusho; Ahadi; Vizuizi'),
  g('Caissier Cash & Carry | Cash & Carry cashier | Mhudumu wa Cash & Carry', 'Le palier s’applique avant même la question. | The tier applies before anyone asks. | Ngazi hutumika kabla ya kuulizwa.', 'Compte client; Scan; Paliers; Documents | Customer account; Scan; Tiers; Documents | Akaunti; Skani; Ngazi; Nyaraka'),
  g('Client professionnel | Trade customer | Mteja wa biashara', 'Commander sans attendre l’ouverture du bureau. | Order without waiting for the office to open. | Agiza bila kusubiri ofisi kufunguliwa.', 'Catalogue; Ses prix; Commandes; Factures | Catalogue; Own prices; Orders; Invoices | Orodha; Bei zake; Oda; Ankara'),
];
export const APPLICATIONS = [
  e('Espace central | Central workspace | Eneo kuu', same('Okapi Wholesale Web'), 'Toute la maison de gros, du contrat au quai. | The whole wholesale house, from contract to dock. | Biashara nzima ya jumla, kutoka mkataba hadi mapokezi.', 'Catalogue et prix; Achats et importations; Clients et crédit; Commandes et contrats; Entrepôts | Catalogue and prices; Purchasing and imports; Customers and credit; Orders and contracts; Warehouses | Orodha na bei; Ununuzi na uagizaji; Wateja na mikopo; Oda na mikataba; Maghala'),
  APP.pos('La caisse du Cash & Carry et du comptoir de gros. | The till for Cash & Carry and the trade counter. | Kaunta ya Cash & Carry na ya jumla.', 'Comptes professionnels; Paliers; Paiements; Contrôle de sortie | Trade accounts; Tiers; Payments; Exit check | Akaunti; Ngazi; Malipo; Ukaguzi wa kutoka'),
  APP.operations('Réceptionner, prélever, contrôler, expédier. | Receive, pick, check, ship. | Pokea, kusanya, kagua, tuma.', 'Réceptions; Vagues de préparation; Contrôle; Quais; Écarts | Receiving; Picking waves; Checks; Docks; Differences | Mapokezi; Maandalizi; Ukaguzi; Vituo; Tofauti'),
  APP.business('Finance, équipes et engagements. | Finance, teams and commitments. | Fedha, timu na ahadi.', 'Créances; Dettes; Commissions; Validations | Receivables; Payables; Commissions; Approvals | Madai; Madeni; Kamisheni; Idhini'),
  e('Clients professionnels | Trade customers | Wateja wa biashara', same('Okapi Wholesale Customer Portal'), 'Vos clients commandent à leurs prix, à toute heure. | Your customers order at their prices, at any hour. | Wateja wako huagiza kwa bei zao, saa yoyote.', 'Prix du compte; Paniers et modèles; Réassort; Livraisons; Factures et encours | Account prices; Baskets and templates; Reorder; Deliveries; Invoices and balance | Bei za akaunti; Vikapu na violezo; Kuagiza tena; Mizigo; Ankara na deni'),
  APP.desktop('Pour manier des milliers de lignes. | For handling thousands of lines. | Kwa maelfu ya mistari.', 'Tarifs en masse; Imports; Étiquettes palettes; Rapprochements | Bulk prices; Imports; Pallet labels; Reconciliation | Bei kwa wingi; Uingizaji; Lebo za godoro; Ulinganisho'),
];
export const MOBILE = [
  g(same('Okapi Wholesale Mobile'), 'La maison de gros dans la poche. | The wholesale house in your pocket. | Biashara ya jumla mfukoni.', 'Catalogue; Tarifs; Commandes; Validations | Catalogue; Prices; Orders; Approvals | Orodha; Bei; Oda; Idhini'),
  g(same('Okapi POS Mobile'), 'Encaisser au milieu des palettes. | Take payment among the pallets. | Pokea malipo kati ya magodoro.', 'Scan; Quantités; Paliers; Reçus | Scan; Quantities; Tiers; Receipts | Skani; Idadi; Ngazi; Risiti'),
  g(same('Okapi Operations Mobile'), 'Chaque écart signalé sur le moment. | Every difference reported on the spot. | Kila tofauti huripotiwa papo hapo.', 'Réception; Contrôle; Inventaire; Tâches | Receiving; Checks; Counts; Tasks | Mapokezi; Ukaguzi; Hesabu; Kazi'),
  APP.warehouse,
  g(same('Okapi Sales Mobile'), 'La commande prise chez le client. | The order taken at the customer’s. | Oda huchukuliwa kwa mteja.', 'Visites; Historique; Devis; Objectifs | Visits; History; Quotes; Targets | Ziara; Historia; Makadirio; Malengo'),
  APP.delivery,
  g(same('Okapi Management Mobile'), 'Une dérogation accordée en deux gestes. | An exception granted in two taps. | Ruhusa maalumu kwa hatua mbili.', 'Ventes; Créances; Alertes; Validations | Sales; Receivables; Alerts; Approvals | Mauzo; Madai; Tahadhari; Idhini'),
  g(same('Okapi Customer Mobile'), 'Votre client recommande depuis sa boutique. | Your customer reorders from the shop floor. | Mteja wako huagiza tena akiwa dukani.', 'Catalogue; Réassort; Suivi; Paiements | Catalogue; Reorder; Tracking; Payments | Orodha; Kuagiza tena; Ufuatiliaji; Malipo'),
];
export const INTELLIGENCE = [
  g('Demande | Demand | Mahitaji', 'Les commandes récurrentes disent déjà demain. | Recurring orders already tell tomorrow. | Oda za kawaida tayari husema kesho.', 'Saisons; Historique client; Événements; Territoires | Seasons; Customer history; Events; Territories | Misimu; Historia ya wateja; Matukio; Maeneo'),
  g('Achats | Procurement | Ununuzi', 'Le bon moment vaut parfois plus que la remise. | Good timing is sometimes worth more than the discount. | Wakati sahihi huwa bora kuliko punguzo.', 'Variations de prix; Quantités optimales; Fournisseurs de secours; Risques | Price changes; Best quantities; Backup suppliers; Risks | Mabadiliko ya bei; Idadi bora; Wasambazaji mbadala; Hatari'),
  g('Prix et marges | Pricing | Bei', 'Une remise de trop, vue avant de signer. | One discount too many, seen before signing. | Punguzo la ziada, huonekana kabla ya kusaini.', 'Marge par commande; Effet des paliers; Tarifs à revoir; Simulation | Margin by order; Tier effect; Prices to review; Simulation | Faida kwa oda; Athari za ngazi; Bei za kupitia; Majaribio'),
  g('Clients | Customers | Wateja', 'Qui grandit, qui ralentit, qui part. | Who grows, who slows, who leaves. | Nani anakua, anapungua, anaondoka.', 'Fréquence; Risque de départ; Ventes complémentaires; Valeur | Frequency; Risk of leaving; Add-on sales; Value | Mara; Hatari ya kuondoka; Mauzo ya ziada; Thamani'),
  g('Équipes de vente | Sales teams | Timu za mauzo', 'Aider le commercial à choisir ses visites. | Help salespeople choose their visits. | Msaidie muuzaji kuchagua ziara.', 'Priorités de visite; Opportunités; Objectifs; Couverture | Visit priorities; Opportunities; Targets; Coverage | Vipaumbele; Fursa; Malengo; Ufikiaji'),
  g('Crédit et finance | Credit and finance | Mikopo na fedha', 'Un retard qui s’installe se voit au deuxième mois. | A settling delay shows by the second month. | Ucheleweshaji unaoendelea huonekana mwezi wa pili.', 'Risque de paiement; Encaissements prévus; Plafonds à revoir; Créances anciennes | Payment risk; Expected collections; Limits to review; Old receivables | Hatari ya malipo; Makusanyo yanayotarajiwa; Viwango vya kupitia; Madai ya zamani'),
  g('Entrepôts | Warehouses | Maghala', 'Les produits frères rangés côte à côte. | Sister products stored side by side. | Bidhaa zinazoendana huwekwa pamoja.', 'Emplacements; Charge de travail; Erreurs; Capacité | Locations; Workload; Errors; Capacity | Maeneo; Mzigo wa kazi; Makosa; Uwezo'),
  g('Logistique | Logistics | Usafirishaji', 'La marge d’une commande après la route. | An order’s margin after the road. | Faida ya oda baada ya safari.', 'Tournées; Remplissage; Retards répétés; Coût réel | Rounds; Fill rate; Repeated delays; Real cost | Safari; Ujazaji; Ucheleweshaji; Gharama halisi'),
  g('Fournisseurs | Suppliers | Wasambazaji', 'Un avis fondé sur douze mois de livraisons. | A view based on twelve months of deliveries. | Maoni ya miezi kumi na miwili ya mizigo.', 'Fiabilité; Complétude; Prix; Dépendance | Reliability; Completeness; Prices; Dependency | Uaminifu; Ukamilifu; Bei; Utegemezi'),
  g('Anomalies | Anomalies | Kasoro', 'Même client, même jour, trois avoirs ? | Same customer, same day, three credits? | Mteja yuleyule, siku ileile, mikopo mitatu?', 'Prix inhabituels; Avoirs répétés; Écarts de stock; Commandes atypiques | Unusual prices; Repeated credits; Stock differences; Atypical orders | Bei zisizo za kawaida; Mikopo ya kujirudia; Tofauti za hifadhi; Oda zisizo za kawaida'),
];
export const COPILOT = [
  group('Avant une visite | Before a visit | Kabla ya ziara', 'Que commande ce client d’habitude ?; Que n’achète-t-il plus chez nous ?; Où en est son encours ? | What does this customer usually order?; What has it stopped buying from us?; Where does its balance stand? | Mteja huyu huagiza nini kawaida?; Ameacha kununua nini kwetu?; Deni lake likoje?'),
  group('Avant de signer | Before signing | Kabla ya kusaini', 'Quelle est la marge après transport ?; Ce prix a-t-il déjà été accordé ?; Avons-nous le volume pour ce contrat ? | What is the margin after transport?; Has this price been granted before?; Do we have the volume for this contract? | Faida baada ya usafiri ni ipi?; Bei hii imewahi kutolewa?; Tuna kiasi cha mkataba huu?'),
  group('En comité | In committee | Kwenye kikao', 'Quels clients présentent un risque de paiement ?; Quels entrepôts sont les plus performants ?; Quels commerciaux atteignent leurs objectifs ? | Which customers carry a payment risk?; Which warehouses perform best?; Which salespeople reach their targets? | Wateja gani wana hatari ya malipo?; Maghala gani hufanya vizuri zaidi?; Wauzaji gani hufikia malengo?'),
];
export const RULES = [
  row('Stock minimal atteint | Minimum stock reached | Hifadhi ya chini', 'Une commande fournisseur est préparée | A supplier order is drafted | Oda ya msambazaji huandaliwa'),
  row('Palier de quantité franchi | Quantity tier crossed | Ngazi imefikiwa', 'Le nouveau prix s’applique | The new price applies | Bei mpya hutumika'),
  row('Contrat à renouveler | Contract to renew | Mkataba wa kuhuisha', 'Le commercial est prévenu à l’avance | The salesperson is told ahead | Muuzaji hujulishwa mapema'),
  row('Commande récurrente due | Recurring order due | Oda ya kawaida imefika', 'Une proposition part au client | A suggestion goes to the customer | Pendekezo hutumwa kwa mteja'),
  row('Limite de crédit approchée | Credit limit near | Kikomo cha mkopo kinakaribia', 'Finance et commercial sont alertés | Finance and sales are alerted | Fedha na mauzo hujulishwa'),
  row('Remise exceptionnelle | Exceptional discount | Punguzo maalumu', 'Une validation est demandée | Approval is requested | Idhini huombwa'),
  row('Commande validée | Order approved | Oda imeidhinishwa', 'La liste de préparation est créée | The picking list is created | Orodha ya maandalizi huundwa'),
  row('Retard de tournée | Late round | Safari imechelewa', 'Les clients suivants sont prévenus | The next customers are told | Wateja wanaofuata hujulishwa'),
  row('Preuve de livraison absente | Missing delivery proof | Ushahidi haupo', 'Le chauffeur reçoit un rappel | The driver gets a reminder | Dereva hupata kikumbusho'),
  row('Promesse non tenue | Broken promise | Ahadi haijatimizwa', 'La relance reprend | Follow-up resumes | Ufuatiliaji huendelea'),
  row('Client inactif | Inactive customer | Mteja asiyenunua', 'Une visite est proposée | A visit is suggested | Ziara hupendekezwa'),
  row('Offre temporaire terminée | Temporary offer ended | Ofa ya muda imeisha', 'Le tarif normal revient | The normal price returns | Bei ya kawaida hurudi'),
];
export const OFFERS = [
  e('Petit grossiste | Small wholesaler | Muuzaji mdogo wa jumla', same('Okapi Wholesale Lite'), 'Passer du cahier aux commandes suivies. | Move from the notebook to tracked orders. | Kutoka daftari hadi oda zinazofuatiliwa.', 'Catalogue et unités; Fournisseurs; Stock d’un entrepôt; Ventes et factures; Encours simple | Catalogue and units; Suppliers; One warehouse’s stock; Sales and invoices; Simple balances | Orodha na vipimo; Wasambazaji; Hifadhi ya ghala moja; Mauzo na ankara; Madeni'),
  e('Maison en croissance | Growing house | Biashara inayokua', same('Okapi Wholesale Professional'), 'Des prix par client, des devis, une équipe commerciale. | Prices by customer, quotes, a sales team. | Bei kwa mteja, makadirio, timu ya mauzo.', 'Paliers et tarifs clients; Devis; Crédit et recouvrement; Préparation; Livraisons | Tiers and customer prices; Quotes; Credit and collection; Picking; Deliveries | Ngazi na bei za wateja; Makadirio; Mikopo na ukusanyaji; Maandalizi; Mizigo'),
  e('Plusieurs entrepôts | Several warehouses | Maghala kadhaa', same('Okapi Wholesale Business / Advanced'), 'Contrats, importations, Cash & Carry et territoires. | Contracts, imports, Cash & Carry and territories. | Mikataba, uagizaji, Cash & Carry na maeneo.', 'Contrats et récurrences; Importation; Cash & Carry; Territoires; Portail client; Intelligence avancée | Contracts and recurring orders; Importing; Cash & Carry; Territories; Customer portal; Advanced intelligence | Mikataba na oda za kawaida; Uagizaji; Cash & Carry; Maeneo; Lango la wateja; Intelligence ya juu'),
  e('Groupes | Groups | Vikundi', same('Okapi Wholesale Enterprise'), 'Plusieurs sociétés, une politique commerciale. | Several companies, one sales policy. | Kampuni kadhaa, sera moja ya biashara.', 'Sociétés et pays; Gouvernance des prix; Intégrations; Plateformes logistiques; Accompagnement dédié | Companies and countries; Price governance; Integrations; Logistics platforms; Dedicated support | Kampuni na nchi; Utawala wa bei; Muunganisho; Vituo vya usafirishaji; Msaada maalumu'),
];
export const ONBOARDING = [
  step('Écouter vos ventes | Listen to your sales | Sikiliza mauzo yako', 'Qui achète, comment, à quel prix. | Who buys, how, at what price. | Nani ananunua, vipi, kwa bei gani.'),
  step('Poser le catalogue | Set up the catalogue | Weka orodha', 'Unités et conditionnements d’abord. | Units and packaging first. | Vipimo na vifungashio kwanza.'),
  step('Écrire les règles de prix | Write the price rules | Andika kanuni za bei', 'Paliers, contrats, planchers. | Tiers, contracts, floors. | Ngazi, mikataba, viwango.'),
  step('Reprendre les clients | Bring in customers | Hamisha wateja', 'Conditions, encours, limites. | Terms, balances, limits. | Masharti, madeni, viwango.'),
  step('Cartographier l’entrepôt | Map the warehouse | Chora ghala', 'Zones, allées, quais. | Areas, aisles, docks. | Sehemu, njia, vituo.'),
  step('Former | Train | Funza', 'Commercial, dépôt, finance, caisse. | Sales, warehouse, finance, till. | Mauzo, ghala, fedha, kaunta.'),
  step('Tester un client réel | Test a real customer | Jaribu mteja halisi', 'De la commande au règlement. | From order to payment. | Kutoka oda hadi malipo.'),
  step('Basculer | Switch over | Hamia', 'Un entrepôt, puis les autres. | One warehouse, then the others. | Ghala moja, kisha mengine.'),
];
export const GROWTH = [
  e('Un entrepôt | One warehouse | Ghala moja', 'Petit grossiste | Small wholesaler | Muuzaji mdogo', 'Le patron connaît chaque client par son prénom. | The owner knows every customer by first name. | Mmiliki anamjua kila mteja kwa jina.', 'Catalogue; Commandes; Encours | Catalogue; Orders; Balances | Orodha; Oda; Madeni'),
  e('Une équipe | A team | Timu', 'Grossiste local | Local wholesaler | Muuzaji wa eneo', 'Les prix ne peuvent plus rester dans une tête. | Prices can no longer live in one head. | Bei haziwezi tena kukaa kichwani.', 'Paliers; Commerciaux; Limites | Tiers; Salespeople; Limits | Ngazi; Wauzaji; Viwango'),
  e('Des territoires | Territories | Maeneo', 'Grossiste régional | Regional wholesaler | Muuzaji wa kanda', 'Un dépôt par ville, une seule vérité. | One depot per town, one truth. | Depo kila mji, ukweli mmoja.', 'Transferts; Tournées; Portefeuilles | Transfers; Rounds; Portfolios | Uhamisho; Safari; Wateja'),
  e('Des frontières | Borders | Mipaka', 'Importateur | Importer | Mwagizaji', 'Le conteneur nourrit tous les dépôts. | The container feeds every depot. | Kontena hulisha depo zote.', 'Devises; Coût rendu; Répartition | Currencies; Landed cost; Allocation | Sarafu; Gharama kamili; Mgawanyo'),
  e('Un groupe | A group | Kikundi', 'Groupe commercial | Commercial group | Kikundi cha biashara', 'Des sociétés distinctes, des achats communs. | Separate companies, shared purchasing. | Kampuni tofauti, ununuzi wa pamoja.', 'Sociétés; Politique de prix; Consolidation | Companies; Price policy; Consolidation | Kampuni; Sera ya bei; Ujumuishaji'),
];
export const GOVERNANCE = [
  row('Catalogue et conditionnements | Catalogue and packaging | Orodha na vifungashio', 'Le référentiel central | The central master | Rejista ya kati'),
  row('Planchers et contrats | Floors and contracts | Viwango na mikataba', 'La direction commerciale | Sales management | Uongozi wa mauzo'),
  row('Limites de crédit | Credit limits | Viwango vya mkopo', 'La finance, jamais seule la vente | Finance, never sales alone | Fedha, kamwe si mauzo pekee'),
  row('Remises courantes | Everyday discounts | Punguzo za kawaida', 'Le commercial, dans sa marge | The salesperson, within limits | Muuzaji, ndani ya kikomo'),
  row('Préparation et tournées | Picking and rounds | Maandalizi na safari', 'Chaque entrepôt | Each warehouse | Kila ghala'),
];
