/** Facts of the product, from the « Okapi Food Retail » product file. */
import { APP, e, g, group, KPI, row, same, step } from '../retail-kit.mjs';

export const SHOPS = [
  g('Épicerie et proximité | Grocery and corner shop | Duka la vyakula na la mtaani', 'Le riz, l’huile, le pain du matin. | Rice, oil, the morning bread. | Mchele, mafuta, mkate wa asubuhi.', 'Rotation rapide; Petits achats répétés; Produits secs et boissons; Pain et laitages | Fast turnover; Small repeat purchases; Dry goods and drinks; Bread and dairy | Mzunguko wa haraka; Manunuzi madogo; Bidhaa kavu na vinywaji; Mkate na maziwa'),
  g('Primeur | Greengrocer | Duka la matunda na mboga', 'La tomate mûre aujourd’hui ne l’est plus demain. | A tomato ripe today is not tomorrow. | Nyanya iliyoiva leo si hivyo kesho.', 'Variétés et calibres; Maturité; Prix du matin; Tri et pertes | Varieties and grades; Ripeness; Morning prices; Sorting and waste | Aina na ukubwa; Uivaji; Bei za asubuhi; Uchambuzi na upotevu'),
  g('Boucherie | Butcher | Duka la nyama', 'Une carcasse entre, vingt morceaux sortent. | One carcass comes in, twenty cuts go out. | Mzoga mmoja huingia, vipande ishirini hutoka.', 'Découpes et morceaux; Rendement; Parures; Origine et lots; Froid | Cuts; Yield; Trimmings; Origin and batches; Cold | Vipande; Mavuno; Mabaki; Asili na makundi; Baridi'),
  g('Poissonnerie | Fishmonger | Duka la samaki', 'La glace, l’heure, l’espèce. | The ice, the hour, the species. | Barafu, saa, aina ya samaki.', 'Espèces et origines; Fraîcheur; Filetage; Vente au poids | Species and origins; Freshness; Filleting; Sale by weight | Aina na asili; Usafi; Kukata minofu; Kuuza kwa uzito'),
  g('Crémerie | Dairy shop | Duka la maziwa', 'Des dates courtes, un froid régulier. | Short dates, steady cold. | Tarehe fupi, baridi ya kudumu.', 'Fromages à la coupe; Yaourts et laits; Lots; Températures | Cut cheese; Yoghurt and milk; Batches; Temperatures | Jibini ya kukata; Mtindi na maziwa; Makundi; Joto'),
  g('Surgelés | Frozen food | Bidhaa zilizogandishwa', 'Une porte mal fermée coûte une nuit de stock. | A door left ajar costs a night’s stock. | Mlango usiofungwa hugharimu hifadhi ya usiku.', 'Chambres et congélateurs; Relevés; Alertes; Rotation | Cold rooms and freezers; Readings; Alerts; Rotation | Vyumba na friza; Vipimo; Tahadhari; Mzunguko'),
  g('Vrac | Bulk foods | Bidhaa za wingi', 'Le client apporte son bocal. | The customer brings a jar. | Mteja huleta chombo chake.', 'Céréales, légumineuses, épices; Tare; Sacs et silos; Freinte | Cereals, pulses, spices; Tare; Sacks and bins; Handling loss | Nafaka, kunde, viungo; Uzito wa chombo; Magunia; Upungufu'),
  g('Bio et naturel | Organic and natural | Bidhaa asilia', 'Une promesse écrite, un document pour la tenir. | A written promise, a document to back it. | Ahadi iliyoandikwa, hati ya kuithibitisha.', 'Attributs et régimes; Origine; Justificatifs fournisseurs; Producteurs locaux | Attributes and diets; Origin; Supplier evidence; Local producers | Sifa na lishe; Asili; Uthibitisho wa wasambazaji; Wazalishaji wa eneo'),
  g('Épicerie fine | Delicatessen | Vyakula vya kifahari', 'Peu de références, chacune a une histoire. | Few references, each with a story. | Bidhaa chache, kila moja na hadithi.', 'Produits rares; Coffrets; Dégustation; Petites séries | Rare products; Hampers; Tasting; Small batches | Bidhaa adimu; Masanduku ya zawadi; Kuonja; Makundi madogo'),
  g('Magasin multi-rayons | Multi-department food store | Duka la rafu nyingi', 'Quatre métiers, un seul ticket. | Four trades, one receipt. | Kazi nne, risiti moja.', 'Règles par rayon; Résultat par rayon; Équipes spécialisées; Caisse commune | Rules by department; Result by department; Specialist teams; Shared till | Kanuni kwa rafu; Matokeo kwa rafu; Timu maalumu; Kaunta moja'),
];
export const RULEBOOK = [
  row('Fruits et légumes | Fruit and vegetables | Matunda na mboga', 'Maturité, calibre, origine | Ripeness, grade, origin | Uivaji, ukubwa, asili', 'Tri du matin, prix du jour | Morning sorting, daily price | Uchambuzi wa asubuhi, bei ya siku'),
  row('Viande | Meat | Nyama', 'Lot, morceau, rendement | Batch, cut, yield | Kundi, kipande, mavuno', 'Pesée avant et après découpe | Weighed before and after cutting | Hupimwa kabla na baada ya kukata'),
  row('Poisson | Fish | Samaki', 'Espèce, provenance, arrivée | Species, source, arrival | Aina, chanzo, kufika', 'Priorité au plus ancien arrivage | Oldest arrival first | Mzigo wa zamani kwanza'),
  row('Laitages | Dairy | Maziwa', 'Lot, date limite | Batch, use-by date | Kundi, tarehe ya mwisho', 'La date la plus proche devant | Nearest date in front | Tarehe ya karibu mbele'),
  row('Surgelés | Frozen | Zilizogandishwa', 'Emplacement, température relevée | Location, recorded temperature | Eneo, joto lililopimwa', 'Alerte en cas de rupture du froid | Alert if the cold chain breaks | Tahadhari baridi ikikatika'),
  row('Vrac | Bulk | Wingi', 'Sac, lot, tare | Sack, batch, tare | Gunia, kundi, uzito wa chombo', 'Poids net facturé | Net weight charged | Uzito halisi hulipiwa'),
  row('Sec et emballé | Dry and packaged | Kavu na zilizofungwa', 'Code-barres, date, format | Barcode, date, size | Msimbopau, tarehe, ukubwa', 'Réassort selon les ventes | Restocked by sales | Kujaza kulingana na mauzo'),
];

export const FRESH = [
  g('Le matin | Morning | Asubuhi', 'On trie avant d’ouvrir. | Sort before opening. | Chambua kabla ya kufungua.', 'État des produits; Prix du jour; Retraits; Mise en avant | Condition of goods; Daily prices; Withdrawals; Display | Hali ya bidhaa; Bei za siku; Uondoaji; Maonyesho'),
  g('Dans la journée | During the day | Mchana', 'Le froid et les dates travaillent, vous êtes prévenu. | Cold and dates do their work, you are told. | Baridi na tarehe hufanya kazi, unajulishwa.', 'Relevés de température; Réassort; Dates proches; Démarque autorisée | Temperature readings; Restocking; Close dates; Authorised markdown | Vipimo vya joto; Kujaza; Tarehe za karibu; Punguzo lililoidhinishwa'),
  g('Le soir | Evening | Jioni', 'Ce qui reste a une destination, et un motif. | What is left has a destination, and a reason. | Kilichobaki kina mahali na sababu.', 'Conservation; Transformation; Don, là où il est permis; Perte enregistrée | Storage; Transformation; Donation, where allowed; Recorded loss | Kuhifadhi; Kuandaa upya; Kutoa msaada, panaporuhusiwa; Upotevu kuandikwa'),
];
export const NEAR = [
  step('Repérer | Spot | Tambua', 'Les lots dont la date approche. | Batches nearing their date. | Makundi yanayokaribia tarehe.'),
  step('Regarder | Look | Tazama', 'L’état réel, pas seulement l’étiquette. | The real condition, not only the label. | Hali halisi, si lebo tu.'),
  step('Vérifier le froid | Check the cold | Kagua baridi', 'La conservation a-t-elle été continue ? | Was storage uninterrupted? | Je, uhifadhi haukukatika?'),
  step('Décider | Decide | Amua', 'Encore vendable, ou non. | Still fit for sale, or not. | Inafaa kuuzwa, au la.'),
  step('Démarquer | Mark down | Punguza bei', 'Dans la règle fixée. | Within the set rule. | Ndani ya kanuni.'),
  step('Suivre la vente | Follow the sale | Fuatilia mauzo', 'Heure par heure. | Hour by hour. | Saa kwa saa.'),
  step('Retirer | Withdraw | Ondoa', 'Ce qui ne doit plus être vendu. | What must no longer be sold. | Kisichopaswa kuuzwa.'),
  step('Apprendre | Learn | Jifunze', 'La prochaine commande baisse d’autant. | The next order drops accordingly. | Oda ijayo hupungua.'),
];
export const TRACE = [
  g('D’où il vient | Where it came from | Kilikotoka', 'Le producteur, le lot, le jour. | The producer, the batch, the day. | Mzalishaji, kundi, siku.', 'Fournisseur et producteur; Lot d’origine et lot interne; Date de réception; Transport | Supplier and producer; Source and internal batch; Receiving date; Transport | Msambazaji na mzalishaji; Kundi la asili na la ndani; Tarehe; Usafiri'),
  g('Ce qu’il est devenu | What became of it | Kilichotokea', 'Découpé, préparé, déplacé : le fil ne casse pas. | Cut, prepared, moved: the thread does not break. | Kimekatwa, kimeandaliwa, kimehamishwa: uzi haukatiki.', 'Transformations; Transferts; Conditions de stockage; Relevés | Transformations; Transfers; Storage conditions; Readings | Maandalizi; Uhamisho; Hali za uhifadhi; Vipimo'),
  g('Où il est allé | Where it went | Kilikoenda', 'Un rappel se traite en minutes, pas en journées. | A recall is handled in minutes, not days. | Kurudisha hufanyika kwa dakika, si siku.', 'Ventes; Stock restant; Retraits; Rappels documentés | Sales; Remaining stock; Withdrawals; Documented recalls | Mauzo; Hifadhi iliyobaki; Uondoaji; Marejesho yaliyoandikwa'),
];
export const INCIDENT = [
  step('Signaler | Report | Ripoti', 'Un froid, une odeur, une alerte. | Cold, a smell, an alert. | Baridi, harufu, tahadhari.', 'Équipe | Team | Timu'),
  step('Bloquer | Block | Zuia', 'La vente s’arrête tout de suite. | Sale stops at once. | Mauzo husimama mara moja.', 'Okapi | Okapi | Okapi'),
  step('Isoler | Isolate | Tenga', 'Le lot part en quarantaine. | The batch goes to quarantine. | Kundi huenda karantini.', 'Responsable qualité | Quality manager | Msimamizi wa ubora'),
  step('Retrouver | Trace | Fuatilia', 'Où est le reste du lot ? | Where is the rest of the batch? | Kundi lililobaki liko wapi?', 'Responsable qualité | Quality manager | Msimamizi wa ubora'),
  step('Décider | Decide | Amua', 'Libérer, retirer ou détruire. | Release, withdraw or destroy. | Achilia, ondoa au haribu.', 'Personne habilitée | Authorised person | Mtu mwenye mamlaka'),
  step('Documenter | Document | Andika', 'Cause, action, prévention. | Cause, action, prevention. | Chanzo, hatua, kinga.', 'Responsable qualité | Quality manager | Msimamizi wa ubora'),
];

export const FAMILIES = [
  { id: 'produits', title: 'Les produits | Products | Bidhaa', lead: 'Un oignon n’est pas une boîte de conserve. | An onion is not a tin. | Kitunguu si kopo.', groups: [
    g('Référentiel alimentaire | Food master data | Rejista ya vyakula', 'L’étiquette, l’origine et l’allergène, toujours au même endroit. | Label, origin and allergen, always in one place. | Lebo, asili na vizio, mahali pamoja daima.', 'Variétés et formats; Allergènes et nutrition; Conservation; Attributs et justificatifs | Varieties and sizes; Allergens and nutrition; Storage; Attributes and evidence | Aina na ukubwa; Vizio na lishe; Uhifadhi; Sifa na uthibitisho'),
    g('Assortiment | Range | Bidhaa za kuuza', 'La saison change votre magasin. | The season changes your shop. | Msimu hubadilisha duka lako.', 'Permanent et saisonnier; Local et importé; Remplacements; Produits à arrêter | Permanent and seasonal; Local and imported; Replacements; Products to drop | Za kudumu na za msimu; Za eneo na za nje; Mbadala; Za kuacha'),
    g('Prix | Prices | Bei', 'Au kilo, à la pièce, à la barquette. | By the kilo, the piece, the tray. | Kwa kilo, kwa kimoja, kwa trei.', 'Prix du jour; Par qualité et calibre; Démarque de fin de journée; Historique | Daily price; By quality and grade; End-of-day markdown; History | Bei ya siku; Kwa ubora na ukubwa; Punguzo la jioni; Historia'),
  ] },
  { id: 'approvisionner', title: 'L’approvisionnement | Supply | Ugavi', lead: 'Acheter pour trois jours, pas pour trois semaines. | Buy for three days, not three weeks. | Nunua kwa siku tatu, si wiki tatu.', groups: [
    g('Fournisseurs | Suppliers | Wasambazaji', 'Du maraîcher voisin à l’importateur. | From the nearby grower to the importer. | Kutoka mkulima jirani hadi mwagizaji.', 'Producteurs et coopératives; Marchés de gros; Qualité et régularité; Documents | Producers and cooperatives; Wholesale markets; Quality and regularity; Documents | Wazalishaji na ushirika; Masoko ya jumla; Ubora na uthabiti; Nyaraka'),
    g('Achats | Purchasing | Ununuzi', 'Le prix change chaque matin, votre règle non. | The price changes every morning, your rule doesn’t. | Bei hubadilika kila asubuhi, kanuni yako la.', 'Comparaison; Commandes fréquentes; Écarts de poids; Factures et retours | Comparison; Frequent orders; Weight differences; Invoices and returns | Ulinganisho; Oda za mara kwa mara; Tofauti za uzito; Ankara na marejesho'),
    g('Stocks et froid | Stock and cold storage | Hifadhi na baridi', 'Réserve, chambre froide, congélateur, rayon. | Storeroom, cold room, freezer, shelf. | Stoo, chumba baridi, friza, rafu.', 'Par lot et emplacement; Premier périmé, premier sorti; Bloqué et quarantaine; Inventaires | By batch and location; First expired, first out; Blocked and quarantined; Counts | Kwa kundi na eneo; Kinachoisha kwanza hutoka kwanza; Imezuiwa na karantini; Hesabu'),
  ] },
  { id: 'laboratoire', title: 'Le laboratoire | The prep room | Chumba cha maandalizi', lead: 'Ce que vous fabriquez a aussi un coût. | What you make has a cost too. | Unachotengeneza pia kina gharama.', groups: [
    g('Découpe | Cutting | Kukata', 'Le poids perdu entre dans le prix. | Lost weight goes into the price. | Uzito uliopotea huingia kwenye bei.', 'Poids brut et net; Morceaux; Parures; Rendement | Gross and net weight; Cuts; Trimmings; Yield | Uzito wa jumla na halisi; Vipande; Mabaki; Mavuno'),
    g('Préparations | Preparations | Maandalizi', 'Une marinade a sa recette, sa date, son coût. | A marinade has its recipe, date and cost. | Kiungo kina mapishi, tarehe, gharama.', 'Recettes; Portions; Conditionnement; Étiquetage; Coût de revient | Recipes; Portions; Packing; Labelling; Cost price | Mapishi; Sehemu; Kufunga; Lebo; Gharama'),
    g('Pertes | Waste | Upotevu', 'On note tout, même ce qui gêne. | Everything is noted, even the awkward part. | Kila kitu huandikwa, hata kisichopendeza.', 'Péremption et casse; Dessèchement; Découpe; Dons autorisés; Destruction | Expiry and breakage; Drying out; Cutting; Authorised donations; Destruction | Kuisha na kuvunjika; Kukauka; Kukata; Misaada iliyoidhinishwa; Kuharibu'),
  ] },
  { id: 'vente', title: 'La vente | Selling | Mauzo', lead: 'La balance, le sourire, le ticket. | The scale, the smile, the receipt. | Mizani, tabasamu, risiti.', groups: [
    g('Caisse et balance | Till and scale | Kaunta na mizani', 'Le bocal est déduit, le compte est juste. | The jar is deducted, the sum is right. | Chombo huondolewa, hesabu ni sahihi.', 'Pesée et tare; Étiquettes de poids; Promotions; Paiements multiples; Retours | Weighing and tare; Weight labels; Promotions; Multiple payments; Returns | Kupima na uzito wa chombo; Lebo za uzito; Promosheni; Malipo mengi; Marejesho'),
    g('Commandes et livraison | Orders and delivery | Oda na uwasilishaji', 'Le poisson voyage au froid, ou ne voyage pas. | Fish travels cold, or not at all. | Samaki husafiri kwenye baridi, au hasafiri.', 'Téléphone, web, messagerie; Retrait; Créneaux et zones; Emballage adapté | Phone, web, messaging; Pick-up; Slots and zones; Suitable packing | Simu, wavuti, ujumbe; Kuchukua; Muda na maeneo; Vifungashio vinavyofaa'),
    g('Clients | Customers | Wateja', 'Votre habituée prend toujours deux kilos. Vous le savez. | Your regular always takes two kilos. You know it. | Mteja wako wa kila siku huchukua kilo mbili. Unajua.', 'Fidélité; Préférences; Coupons; Réclamations | Loyalty; Preferences; Coupons; Complaints | Uaminifu; Mapendeleo; Kuponi; Malalamiko'),
  ] },
  { id: 'maison', title: 'La maison | The business | Biashara', lead: 'Des marges fines, donc un œil fin. | Thin margins call for a sharp eye. | Faida ndogo huhitaji jicho kali.', groups: [
    g('Finance | Finance | Fedha', 'La marge après les pertes, la seule qui compte. | Margin after waste, the only one that counts. | Faida baada ya upotevu, ndiyo inayojalisha.', 'Résultat par rayon; Coût des pertes; Dépenses; Dettes fournisseurs | Result by department; Cost of waste; Expenses; Supplier payables | Matokeo kwa rafu; Gharama za upotevu; Matumizi; Madeni'),
    g('Qualité et sécurité | Quality and safety | Ubora na usalama', 'Des contrôles réguliers, un registre toujours à jour. | Regular checks, a register always up to date. | Ukaguzi wa mara kwa mara, rejista iliyosasishwa.', 'Points de contrôle; Températures; Non-conformités; Actions correctives; Registres | Control points; Temperatures; Non-conformities; Corrective actions; Registers | Vituo vya ukaguzi; Joto; Kasoro; Hatua za kurekebisha; Rejista'),
    g('Équipes | Teams | Timu', 'Le boucher, la caissière, le livreur. | The butcher, the cashier, the courier. | Muuza nyama, mhudumu, mwasilishaji.', 'Tâches; Horaires; Responsabilités; Contrôles signés | Tasks; Schedules; Responsibilities; Signed checks | Kazi; Ratiba; Majukumu; Ukaguzi uliosainiwa'),
  ] },
];

export const SUPPLY = [
  step('Lire les ventes | Read the sales | Soma mauzo', 'D’hier et du même jour, semaine passée. | Yesterday’s and the same day last week. | Ya jana na siku ileile wiki iliyopita.'),
  step('Regarder les dates | Look at the dates | Tazama tarehe', 'Avant d’en racheter. | Before buying more. | Kabla ya kununua zaidi.'),
  step('Comparer | Compare | Linganisha', 'Prix, qualité, régularité. | Price, quality, regularity. | Bei, ubora, uthabiti.'),
  step('Commander | Order | Agiza', 'Peu, souvent, juste. | Little, often, right. | Kidogo, mara kwa mara, sahihi.'),
  step('Peser et contrôler | Weigh and check | Pima na kagua', 'À la porte, pas après. | At the door, not after. | Mlangoni, si baadaye.'),
  step('Ranger au bon froid | Store at the right cold | Weka kwenye baridi sahihi', 'Dans l’ordre des urgences. | In order of urgency. | Kwa mpangilio wa haraka.'),
  step('Payer le juste poids | Pay the right weight | Lipia uzito sahihi', 'La facture suit la pesée. | The invoice follows the scale. | Ankara hufuata mizani.'),
];
export const RECEIVING = [
  step('Reconnaître l’envoi | Identify the delivery | Tambua mzigo', 'Fournisseur, commande, heure. | Supplier, order, time. | Msambazaji, oda, saa.'),
  step('Prendre la température | Take the temperature | Pima joto', 'Pour ce qui voyage au froid. | For what travels cold. | Kwa vinavyosafiri kwenye baridi.'),
  step('Peser | Weigh | Pima uzito', 'Brut, tare, net. | Gross, tare, net. | Jumla, chombo, halisi.'),
  step('Juger la fraîcheur | Judge freshness | Pima usafi', 'La couleur, l’odeur, la fermeté. | Colour, smell, firmness. | Rangi, harufu, ugumu.'),
  step('Noter l’origine | Record the origin | Andika asili', 'Producteur et lot. | Producer and batch. | Mzalishaji na kundi.'),
  step('Accepter ou refuser | Accept or refuse | Kubali au kataa', 'Tout, une partie, rien. | All, some, none. | Yote, sehemu, hakuna.'),
  step('Ranger | Put away | Panga', 'Le nouveau derrière l’ancien. | New behind old. | Mpya nyuma ya zamani.'),
];
export const WEIGHED = [
  step('Choisir | Choose | Chagua', 'Le client montre, vous sélectionnez. | The customer points, you select. | Mteja anaonyesha, unachagua.'),
  step('Déduire la tare | Deduct the tare | Ondoa chombo', 'Le bocal ne se paie pas. | The jar is not charged. | Chombo hakilipiwi.'),
  step('Peser | Weigh | Pima', 'Le poids net s’affiche pour deux. | The net weight shows to both. | Uzito halisi huonekana kwa wote.'),
  step('Calculer | Calculate | Kokotoa', 'Prix du jour, promotion comprise. | Daily price, promotion included. | Bei ya siku, pamoja na promosheni.'),
  step('Étiqueter | Label | Weka lebo', 'La caisse lira le même poids. | The till will read the same weight. | Kaunta itasoma uzito uleule.'),
  step('Encaisser | Take payment | Pokea malipo', 'Le stock baisse en grammes. | Stock drops in grams. | Hifadhi hupungua kwa gramu.'),
];
export const CUTTING = [
  step('Recevoir le lot | Receive the batch | Pokea kundi', 'Origine et documents. | Origin and documents. | Asili na nyaraka.'),
  step('Peser l’entier | Weigh the whole | Pima nzima', 'Le point de départ. | The starting point. | Mwanzo.'),
  step('Découper | Cut | Kata', 'Selon votre plan de coupe. | To your cutting plan. | Kwa mpango wako wa kukata.'),
  step('Peser les morceaux | Weigh the cuts | Pima vipande', 'Un par un, ou par famille. | One by one, or by family. | Kimoja kimoja, au kwa aina.'),
  step('Compter les parures | Count the trimmings | Hesabu mabaki', 'Une perte utile, ou pas. | A useful loss, or not. | Upotevu wenye manufaa, au la.'),
  step('Lire le rendement | Read the yield | Soma mavuno', 'Comparé aux lots précédents. | Compared with earlier batches. | Ukilinganisha na makundi ya awali.'),
  step('Répartir le coût | Spread the cost | Gawa gharama', 'Le filet ne vaut pas le collier. | Fillet is not worth the same as neck. | Minofu si sawa na shingo.'),
  step('Étiqueter et ranger | Label and store | Weka lebo na panga', 'Lot, date, poids. | Batch, date, weight. | Kundi, tarehe, uzito.'),
];
export const DELIVERY = [
  step('Recevoir la commande | Receive the order | Pokea oda', 'Avec le créneau choisi. | With the chosen slot. | Na muda uliochaguliwa.'),
  step('Confirmer | Confirm | Thibitisha', 'Un produit manque ? On propose. | Something missing? We suggest. | Kimekosekana? Tunapendekeza.'),
  step('Préparer le sec | Prepare dry goods | Andaa kavu', 'En premier. | First. | Kwanza.'),
  step('Ajouter le frais | Add the fresh | Ongeza safi', 'Au dernier moment. | At the last moment. | Dakika ya mwisho.'),
  step('Emballer | Pack | Funga', 'Le froid à part. | Cold items apart. | Baridi pembeni.'),
  step('Livrer | Deliver | Wasilisha', 'Le client est prévenu. | The customer is told. | Mteja hujulishwa.'),
  step('Confirmer la remise | Confirm handover | Thibitisha kukabidhi', 'Ou reprendre ce qui déçoit. | Or take back what disappoints. | Au rudisha kisichoridhisha.'),
];
export const EXCEPTIONS = [
  row('Poids reçu inférieur | Short weight received | Uzito pungufu', 'L’écart est noté à la porte et déduit de la facture. | The gap is noted at the door and deducted from the invoice. | Tofauti huandikwa mlangoni na kuondolewa kwenye ankara.'),
  row('Produit refusé à la livraison | Goods refused on arrival | Bidhaa imekataliwa', 'Photo, motif, avoir demandé au fournisseur. | Photo, reason, credit requested from the supplier. | Picha, sababu, mkopo huombwa.'),
  row('Température non conforme | Non-compliant temperature | Joto lisilofaa', 'Le lot est isolé jusqu’à la décision d’une personne habilitée. | The batch is isolated until an authorised person decides. | Kundi hutengwa hadi mtu mwenye mamlaka aamue.'),
  row('Coupure de courant | Power cut | Umeme kukatika', 'Les équipements touchés et leurs produits sont listés. | Affected equipment and products are listed. | Vifaa na bidhaa zilizoathirika huorodheshwa.'),
  row('Date dépassée en rayon | Expired item on shelf | Bidhaa iliyoisha rafuni', 'La caisse refuse la vente, le rayon est contrôlé. | The till refuses the sale, the shelf is checked. | Kaunta hukataa, rafu hukaguliwa.'),
  row('Balance en panne | Broken scale | Mizani imeharibika', 'Un autre poste prend le relais, la vente continue. | Another station takes over, sales continue. | Kituo kingine hushika, mauzo huendelea.'),
  row('Rendement trop faible | Yield too low | Mavuno madogo', 'La découpe et le fournisseur sont comparés. | Cutting and supplier are compared. | Ukataji na msambazaji hulinganishwa.'),
  row('Réclamation d’un client | Customer complaint | Lalamiko la mteja', 'Le ticket mène au lot, le lot au fournisseur. | The receipt leads to the batch, the batch to the supplier. | Risiti huongoza kwenye kundi, kundi kwa msambazaji.'),
  row('Alerte sur un lot | Batch alert | Tahadhari ya kundi', 'Vente bloquée, stock restant localisé. | Sale blocked, remaining stock located. | Mauzo huzuiwa, hifadhi iliyobaki hupatikana.'),
];
export const DASHBOARDS = [
  g('Direction | Management | Uongozi', 'Le magasin, une fois les pertes déduites. | The shop, once waste is deducted. | Duka, baada ya kuondoa upotevu.', 'Ventes; Marge nette de pertes; Rayons; Tendances | Sales; Margin net of waste; Departments; Trends | Mauzo; Faida baada ya upotevu; Rafu; Mielekeo'),
  g('Ventes | Sales | Mauzo', 'Les kilos autant que les tickets. | Kilos as well as receipts. | Kilo na risiti pia.', 'Par heure et rayon; Poids vendus; Panier; Promotions | By hour and department; Weight sold; Basket; Promotions | Kwa saa na rafu; Uzito uliouzwa; Kikapu; Promosheni'),
  g('Fraîcheur | Freshness | Usafi', 'Ce qui doit partir aujourd’hui. | What must go today. | Kinachopaswa kuuzwa leo.', 'Dates proches; Âge des lots; Démarques; Températures | Close dates; Batch age; Markdowns; Temperatures | Tarehe za karibu; Umri wa makundi; Punguzo; Joto'),
  g('Stocks | Stock | Hifadhi', 'Sec, froid, congelé, vrac. | Dry, chilled, frozen, bulk. | Kavu, baridi, gandishwa, wingi.', 'Couverture; Ruptures; Écarts; Emplacements | Coverage; Shortages; Differences; Locations | Muda; Upungufu; Tofauti; Maeneo'),
  g('Pertes | Waste | Upotevu', 'Le motif, le rayon, la valeur. | The reason, the department, the value. | Sababu, rafu, thamani.', 'Par cause; Par fournisseur; Découpe; Évolution | By cause; By supplier; Cutting; Trend | Kwa sababu; Kwa msambazaji; Kukata; Mwelekeo'),
  g('Achats | Purchasing | Ununuzi', 'Qui livre frais, vraiment. | Who really delivers fresh. | Nani huleta safi kweli.', 'Prix du marché; Refus; Régularité; Délais | Market prices; Refusals; Regularity; Lead times | Bei za soko; Kukataliwa; Uthabiti; Muda'),
  g('Sécurité alimentaire | Food safety | Usalama wa chakula', 'Les contrôles faits, ceux qui manquent. | Checks done, checks missing. | Ukaguzi uliofanyika na uliokosekana.', 'Relevés; Non-conformités; Quarantaines; Actions ouvertes | Readings; Non-conformities; Quarantines; Open actions | Vipimo; Kasoro; Karantini; Hatua zilizo wazi'),
];
export const KPIS = [
  KPI.revenue, KPI.margin, KPI.basket,
  row('Marge nette de pertes | Margin net of waste | Faida baada ya upotevu', 'Lire le vrai résultat d’un rayon frais | Read a fresh department’s true result | Kusoma matokeo halisi ya rafu safi'),
  row('Taux de perte | Waste rate | Kiwango cha upotevu', 'Comparer les rayons et les semaines | Compare departments and weeks | Kulinganisha rafu na wiki'),
  row('Rendement de découpe | Cutting yield | Mavuno ya kukata', 'Savoir ce qu’une carcasse a donné | Know what a carcass gave | Kujua mzoga umetoa nini'),
  row('Vente avant la date | Sold before date | Kuuzwa kabla ya tarehe', 'Mesurer l’effet d’une démarque | Measure the effect of a markdown | Kupima athari ya punguzo'),
  KPI.turnover, KPI.coverage, KPI.shortage,
  row('Refus à la réception | Receiving refusals | Kukataliwa mapokezi', 'Juger la qualité d’un fournisseur | Judge a supplier’s quality | Kutathmini ubora wa msambazaji'),
  row('Contrôles réalisés | Checks completed | Ukaguzi uliokamilika', 'Tenir un registre sans trou | Keep a register without gaps | Kuweka rejista bila mapengo'),
  row('Marge par rayon | Margin by department | Faida kwa rafu', 'Voir quel métier porte le magasin | See which trade carries the shop | Kuona kazi inayobeba duka'),
  KPI.till,
];
export const ROLES = [
  g('Gérant | Shop owner | Mmiliki', 'Le magasin entier avant le premier client. | The whole shop before the first customer. | Duka zima kabla ya mteja wa kwanza.', 'Ventes et marge; Dates; Achats; Équipe | Sales and margin; Dates; Purchasing; Team | Mauzo na faida; Tarehe; Ununuzi; Timu'),
  g('Primeur | Greengrocer | Muuza mboga', 'Trier, tarifer, présenter. | Sort, price, display. | Chambua, weka bei, panga.', 'Prix du jour; Maturité; Tri; Démarque | Daily prices; Ripeness; Sorting; Markdown | Bei za siku; Uivaji; Uchambuzi; Punguzo'),
  g('Boucher et poissonnier | Butcher and fishmonger | Muuza nyama na samaki', 'Un écran que l’on touche avec les mains occupées. | A screen for busy hands. | Skrini ya mikono yenye kazi.', 'Découpes; Rendement; Lots; Pesée | Cuts; Yield; Batches; Weighing | Vipande; Mavuno; Makundi; Kupima'),
  g('Caissier | Cashier | Mhudumu wa kaunta', 'Peser et encaisser dans le même mouvement. | Weigh and charge in one movement. | Kupima na kupokea malipo pamoja.', 'Balance; Codes et images; Promotions; Clôture | Scale; Codes and pictures; Promotions; Closing | Mizani; Misimbo na picha; Promosheni; Ufungaji'),
  g('Employé de rayon | Shelf staff | Mfanyakazi wa rafu', 'Le plus ancien devant, toujours. | Oldest in front, always. | Ya zamani mbele, daima.', 'Réassort; Dates; Étiquettes; Nettoyage | Restocking; Dates; Labels; Cleaning | Kujaza; Tarehe; Lebo; Usafi'),
  g('Réceptionnaire | Receiving clerk | Mpokeaji', 'Refuser poliment, avec une preuve. | Refuse politely, with proof. | Kataa kwa heshima, kwa ushahidi.', 'Pesée; Température; Fraîcheur; Écarts | Weighing; Temperature; Freshness; Differences | Kupima; Joto; Usafi; Tofauti'),
  g('Responsable qualité | Quality manager | Msimamizi wa ubora', 'Le registre se remplit pendant qu’on travaille. | The register fills in as people work. | Rejista hujazwa kazi ikiendelea.', 'Relevés; Alertes; Quarantaines; Rappels | Readings; Alerts; Quarantines; Recalls | Vipimo; Tahadhari; Karantini; Marejesho'),
  g('Livreur | Courier | Mwasilishaji', 'Le frais en dernier, livré en premier. | Fresh packed last, delivered first. | Safi hufungwa mwisho, hufika kwanza.', 'Créneaux; Adresses; Remise; Retours | Slots; Addresses; Handover; Returns | Muda; Anwani; Kukabidhi; Marejesho'),
];
export const APPLICATIONS = [
  e('Espace central | Central workspace | Eneo kuu', same('Okapi Food Retail Web'), 'Les rayons, les achats et les comptes. | Departments, purchasing and accounts. | Rafu, ununuzi na hesabu.', 'Produits et prix; Fournisseurs; Stocks et lots; Pertes; Finance | Products and prices; Suppliers; Stock and batches; Waste; Finance | Bidhaa na bei; Wasambazaji; Hifadhi na makundi; Upotevu; Fedha'),
  APP.pos('La caisse qui sait peser. | The till that knows how to weigh. | Kaunta inayojua kupima.', 'Balance; Tare; Étiquettes; Promotions; Paiements | Scale; Tare; Labels; Promotions; Payments | Mizani; Chombo; Lebo; Promosheni; Malipo'),
  APP.operations('Réceptions, réassorts et contrôles du jour. | The day’s receiving, restocking and checks. | Mapokezi, ujazaji na ukaguzi wa siku.', 'Tâches; Réceptions; Relevés; Incidents | Tasks; Receiving; Readings; Incidents | Kazi; Mapokezi; Vipimo; Matukio'),
  e('Direction du magasin | Store management | Uongozi wa duka', same('Okapi Food Management'), 'Rayon par rayon, pertes comprises. | Department by department, waste included. | Rafu kwa rafu, pamoja na upotevu.', 'Marges; Assortiment; Équipes; Objectifs | Margins; Range; Teams; Targets | Faida; Bidhaa; Timu; Malengo'),
  e('Réserves et froid | Storage and cold rooms | Stoo na baridi', same('Okapi Food Warehouse'), 'Le bon lot, au bon froid. | The right batch, at the right cold. | Kundi sahihi, baridi sahihi.', 'Emplacements; Lots et dates; Transferts; Inventaires | Locations; Batches and dates; Transfers; Counts | Maeneo; Makundi na tarehe; Uhamisho; Hesabu'),
  e('Qualité | Quality | Ubora', same('Okapi Food Safety'), 'Des contrôles planifiés, un registre complet. | Planned checks, a complete register. | Ukaguzi uliopangwa, rejista kamili.', 'Plans de contrôle; Températures; Incidents; Rappels | Check plans; Temperatures; Incidents; Recalls | Mipango ya ukaguzi; Joto; Matukio; Marejesho'),
  e('Clients | Customers | Wateja', same('Okapi Food Retail Customer Portal'), 'Commander le panier de la semaine. | Order the week’s basket. | Agiza kikapu cha wiki.', 'Offres du jour; Commandes; Créneaux; Fidélité | Daily offers; Orders; Slots; Loyalty | Ofa za siku; Oda; Muda; Uaminifu'),
  APP.desktop('Pour le bureau derrière le magasin. | For the office behind the shop. | Kwa ofisi nyuma ya duka.', 'Prix en masse; Étiquettes; Factures; Analyses | Bulk prices; Labels; Invoices; Analyses | Bei kwa wingi; Lebo; Ankara; Uchambuzi'),
];
export const MOBILE = [
  g(same('Okapi Food Retail Mobile'), 'Le magasin suivi depuis le marché de gros. | The shop followed from the wholesale market. | Duka hufuatiliwa kutoka soko la jumla.', 'Ventes; Alertes; Prix; Validations | Sales; Alerts; Prices; Approvals | Mauzo; Tahadhari; Bei; Idhini'),
  g(same('Okapi Food Stock Mobile'), 'Compter dans la chambre froide, vite. | Count in the cold room, quickly. | Hesabu kwenye chumba baridi, haraka.', 'Scan; Lots; Inventaires; Mouvements | Scan; Batches; Counts; Movements | Skani; Makundi; Hesabu; Miondoko'),
  g(same('Okapi Food Operations Mobile'), 'Une tâche, un geste, c’est fait. | One task, one action, done. | Kazi moja, hatua moja, tayari.', 'Réceptions; Réassort; Contrôles; Incidents | Receiving; Restocking; Checks; Incidents | Mapokezi; Kujaza; Ukaguzi; Matukio'),
  g(same('Okapi Fresh Mobile'), 'Le tri du matin, produit par produit. | Morning sorting, product by product. | Uchambuzi wa asubuhi, bidhaa kwa bidhaa.', 'Maturité; Prix du jour; Démarques; Pertes | Ripeness; Daily prices; Markdowns; Waste | Uivaji; Bei za siku; Punguzo; Upotevu'),
  g(same('Okapi Food Safety Mobile'), 'Relever, photographier, signer. | Read, photograph, sign. | Pima, piga picha, saini.', 'Températures; Points de contrôle; Quarantaines; Actions | Temperatures; Control points; Quarantines; Actions | Joto; Vituo vya ukaguzi; Karantini; Hatua'),
  g(same('Okapi Management Mobile'), 'Le résultat du jour sur le chemin du retour. | The day’s result on the way home. | Matokeo ya siku ukirudi nyumbani.', 'Ventes; Pertes; Rayons; Alertes | Sales; Waste; Departments; Alerts | Mauzo; Upotevu; Rafu; Tahadhari'),
  g(same('Okapi Food Customer Mobile'), 'Votre étal dans la poche des clients. | Your stall in customers’ pockets. | Meza yako mfukoni mwa wateja.', 'Offres; Commandes; Fidélité; Livraison | Offers; Orders; Loyalty; Delivery | Ofa; Oda; Uaminifu; Uwasilishaji'),
];
export const INTELLIGENCE = [
  g('Demande | Demand | Mahitaji', 'Il fera chaud samedi. Prévoyez l’eau et les fruits. | Saturday will be hot. Plan water and fruit. | Jumamosi kutakuwa na joto. Andaa maji na matunda.', 'Jour et saison; Fêtes; Marchés locaux; Arrivages | Day and season; Holidays; Local markets; Arrivals | Siku na msimu; Sikukuu; Masoko ya eneo; Mizigo'),
  g('Fraîcheur | Freshness | Usafi', 'Dire ce qui doit passer devant. | Say what should come to the front. | Kusema kipi kiende mbele.', 'Lots à risque; Durée restante; Priorités; Démarque conseillée | Batches at risk; Remaining life; Priorities; Suggested markdown | Makundi hatarini; Muda uliobaki; Vipaumbele; Punguzo'),
  g('Gaspillage | Waste | Taka', 'La même salade perdue chaque mardi. | The same lettuce lost every Tuesday. | Saladi ileile hupotea kila Jumanne.', 'Causes répétées; Quantités à réduire; Découpe; Comparaison | Repeated causes; Quantities to cut; Cutting; Comparison | Sababu za kujirudia; Kiasi cha kupunguza; Kukata; Ulinganisho'),
  g('Achats | Procurement | Ununuzi', 'Moins à la fois, plus souvent, mieux. | Less at a time, more often, better. | Kidogo, mara nyingi, vizuri zaidi.', 'Quantités du jour; Fournisseurs réguliers; Variations; Alternatives | Daily quantities; Steady suppliers; Changes; Alternatives | Kiasi cha siku; Wasambazaji thabiti; Mabadiliko; Mbadala'),
  g('Prix | Pricing | Bei', 'Un prix juste à midi, un autre à dix-huit heures. | One fair price at noon, another at six. | Bei moja mchana, nyingine jioni.', 'Marge visée; Démarque utile; Prix du marché; Effet des offres | Target margin; Useful markdown; Market price; Offer effect | Faida lengwa; Punguzo lenye manufaa; Bei ya soko; Athari za ofa'),
  g('Sécurité alimentaire | Food safety | Usalama wa chakula', 'Un congélateur qui dérive lentement se voit. | A slowly drifting freezer gets noticed. | Friza inayobadilika polepole huonekana.', 'Dérives; Contrôles oubliés; Incidents répétés; Lots concernés | Drifts; Missed checks; Repeated incidents; Batches concerned | Mabadiliko; Ukaguzi uliosahaulika; Matukio ya kujirudia; Makundi'),
  g('Clients | Customers | Wateja', 'Ce qu’ils viennent chercher, et quand. | What they come for, and when. | Wanachokuja kutafuta, na lini.', 'Habitudes; Paniers; Offres utiles; Absences | Habits; Baskets; Useful offers; Absences | Mazoea; Vikapu; Ofa zenye manufaa; Kutokuja'),
  g('Magasins | Stores | Maduka', 'Pourquoi le rayon frais réussit mieux là-bas. | Why the fresh department does better over there. | Kwa nini rafu safi inafanya vizuri kule.', 'Rayons comparés; Pertes; Bonnes pratiques; Potentiel | Departments compared; Waste; Good practice; Potential | Rafu kulinganishwa; Upotevu; Mazoea mazuri; Uwezo'),
];
export const COPILOT = [
  group('Avant l’ouverture | Before opening | Kabla ya kufungua', 'Quels produits approchent de leur date ?; Que dois-je commander ce matin ?; Quel relevé manque ? | Which products are nearing their date?; What should I order this morning?; Which reading is missing? | Bidhaa zipi zinakaribia tarehe?; Niagize nini asubuhi hii?; Kipimo gani kimekosekana?'),
  group('En fin de journée | At the end of the day | Mwisho wa siku', 'Combien avons-nous perdu, et pourquoi ?; Quel rayon a le mieux gagné ?; Que faut-il démarquer maintenant ? | How much did we lose, and why?; Which department earned best?; What should be marked down now? | Tumepoteza kiasi gani, na kwa nini?; Rafu gani imepata zaidi?; Nini kipunguzwe bei sasa?'),
  group('Avec un fournisseur | With a supplier | Na msambazaji', 'Combien de fois avons-nous refusé ses produits ?; Son prix a-t-il augmenté ce mois ?; Qui peut le remplacer ? | How often did we refuse its goods?; Has its price risen this month?; Who could replace it? | Tumekataa bidhaa zake mara ngapi?; Bei yake imepanda mwezi huu?; Nani anaweza kuchukua nafasi yake?'),
];
export const RULES = [
  row('Date limite proche | Use-by date near | Tarehe ya mwisho karibu', 'Le rayon reçoit une tâche de contrôle | The department gets a check task | Rafu hupokea kazi ya ukaguzi'),
  row('Date dépassée | Date passed | Tarehe imepita', 'La vente est bloquée | The sale is blocked | Mauzo huzuiwa'),
  row('Température hors plage | Temperature out of range | Joto nje ya kiwango', 'Le responsable est alerté | The manager is alerted | Msimamizi hujulishwa'),
  row('Relevé oublié | Missed reading | Kipimo kimesahaulika', 'Un rappel part à l’équipe | A reminder goes to the team | Kikumbusho hutumwa kwa timu'),
  row('Rayon presque vide | Shelf nearly empty | Rafu karibu tupu', 'Un réassort est créé | A restock is created | Ujazaji huundwa'),
  row('Prix d’achat en hausse | Purchase price rising | Bei ya ununuzi inapanda', 'La marge du produit est à revoir | The product’s margin needs review | Faida ya bidhaa ipitiwe'),
  row('Perte inhabituelle | Unusual waste | Upotevu usio wa kawaida', 'Un motif détaillé est demandé | A detailed reason is requested | Sababu ya kina huombwa'),
  row('Lot sous alerte | Batch under alert | Kundi lenye tahadhari', 'Tout le stock du lot est immobilisé | All stock from the batch is held | Hifadhi yote ya kundi huzuiwa'),
  row('Créneau de livraison proche | Delivery slot near | Muda wa kuwasilisha karibu', 'Le frais est ajouté à la préparation | Fresh goods are added to the order | Bidhaa safi huongezwa'),
  row('Fin de journée | End of day | Mwisho wa siku', 'Ventes, pertes et écarts sont résumés | Sales, waste and differences are summarised | Mauzo, upotevu na tofauti hufupishwa'),
];
export const OFFERS = [
  e('Commerce indépendant | Independent shop | Duka huru', same('Okapi Food Retail Lite'), 'Vendre frais, peser juste, compter vrai. | Sell fresh, weigh right, count true. | Uza safi, pima sahihi, hesabu kweli.', 'Produits et prix; Achats; Stock et dates; Caisse et balance; Rapports essentiels | Products and prices; Purchasing; Stock and dates; Till and scale; Essential reports | Bidhaa na bei; Ununuzi; Hifadhi na tarehe; Kaunta na mizani; Ripoti muhimu'),
  e('Magasin spécialisé | Specialist shop | Duka maalumu', same('Okapi Food Retail Professional'), 'Le métier du frais, avec ses lots et ses rendements. | The fresh trade, with its batches and yields. | Kazi ya bidhaa safi, na makundi na mavuno.', 'Lots et traçabilité; Découpe et préparations; Pertes détaillées; Fidélité; Commandes et livraison | Batches and traceability; Cutting and preparations; Detailed waste; Loyalty; Orders and delivery | Makundi na ufuatiliaji; Kukata na maandalizi; Upotevu kwa undani; Uaminifu; Oda na uwasilishaji'),
  e('Plusieurs rayons ou magasins | Several departments or shops | Rafu au maduka kadhaa', same('Okapi Food Retail Business / Advanced'), 'Chaque rayon piloté, chaque magasin comparé. | Every department steered, every shop compared. | Kila rafu huongozwa, kila duka hulinganishwa.', 'Multi-rayons et multi-magasins; Qualité avancée; Achats groupés; Transferts; Intelligence avancée | Multi-department and multi-store; Advanced quality; Group purchasing; Transfers; Advanced intelligence | Rafu na maduka mengi; Ubora wa juu; Ununuzi wa pamoja; Uhamisho; Intelligence ya juu'),
  e('Réseaux alimentaires | Food networks | Mitandao ya vyakula', same('Okapi Food Retail Enterprise'), 'Des enseignes, des plateformes, un même niveau d’exigence. | Banners, platforms, one level of care. | Chapa, vituo, kiwango kimoja cha umakini.', 'Plateformes régionales; Politiques qualité; Franchises; Intégrations; Accompagnement dédié | Regional platforms; Quality policies; Franchises; Integrations; Dedicated support | Vituo vya kanda; Sera za ubora; Franchise; Muunganisho; Msaada maalumu'),
];
export const ONBOARDING = [
  step('Goûter au métier | Get a taste of the trade | Kuelewa kazi', 'Une matinée dans votre magasin. | A morning in your shop. | Asubuhi moja dukani kwako.'),
  step('Créer les rayons | Create departments | Unda rafu', 'Avec leurs règles à eux. | With their own rules. | Na kanuni zake.'),
  step('Saisir les produits | Enter products | Ingiza bidhaa', 'Poids, unités, dates. | Weights, units, dates. | Uzito, vipimo, tarehe.'),
  step('Relier les balances | Connect the scales | Unganisha mizani', 'Et les imprimantes d’étiquettes. | And label printers. | Na printa za lebo.'),
  step('Écrire les contrôles | Write the checks | Andika ukaguzi', 'Les vôtres, selon votre pays. | Yours, for your country. | Wako, kulingana na nchi yako.'),
  step('Former sur place | Train on site | Funza dukani', 'Au comptoir, pas en salle. | At the counter, not in a classroom. | Kaunta, si darasani.'),
  step('Ouvrir | Open | Fungua', 'Un rayon, puis tout le magasin. | One department, then the whole shop. | Rafu moja, kisha duka zima.'),
];
export const GROWTH = [
  e('Un comptoir | One counter | Kaunta moja', 'Commerce indépendant | Independent shop | Duka huru', 'Vous connaissez chaque client et chaque caisse de fruits. | You know every customer and every crate of fruit. | Unamjua kila mteja na kila kreti ya matunda.', 'Prix du jour; Caisse; Dates | Daily prices; Till; Dates | Bei za siku; Kaunta; Tarehe'),
  e('Des métiers | Several trades | Kazi kadhaa', 'Magasin multi-rayons | Multi-department shop | Duka la rafu nyingi', 'Le boucher et le primeur ont chacun leur résultat. | Butcher and greengrocer each have a result. | Muuza nyama na muuza mboga kila mmoja ana matokeo.', 'Rayons; Rendements; Équipes | Departments; Yields; Teams | Rafu; Mavuno; Timu'),
  e('Des adresses | Several addresses | Anwani kadhaa', 'Petit réseau | Small network | Mtandao mdogo', 'Une commande au producteur, trois magasins servis. | One order to the grower, three shops served. | Oda moja kwa mkulima, maduka matatu.', 'Achats communs; Transferts; Comparaisons | Shared purchasing; Transfers; Comparisons | Ununuzi wa pamoja; Uhamisho; Ulinganisho'),
  e('Une enseigne | A banner | Chapa', 'Réseau alimentaire | Food network | Mtandao wa vyakula', 'La même fraîcheur sous chaque toit. | The same freshness under every roof. | Usafi uleule chini ya kila paa.', 'Plateformes; Qualité; Franchises | Platforms; Quality; Franchises | Vituo; Ubora; Franchise'),
];
export const GOVERNANCE = [
  row('Règles de qualité et de dates | Quality and date rules | Kanuni za ubora na tarehe', 'La direction, selon la loi locale | Management, under local law | Uongozi, kwa sheria ya eneo'),
  row('Référentiel et origines | Master data and origins | Rejista na asili', 'Le siège | Head office | Makao makuu'),
  row('Prix du frais | Fresh prices | Bei za bidhaa safi', 'Chaque magasin, dans une fourchette | Each shop, within a range | Kila duka, ndani ya mipaka'),
  row('Démarque du soir | Evening markdown | Punguzo la jioni', 'Le chef de rayon | The department head | Mkuu wa rafu'),
  row('Libérer un lot bloqué | Releasing a blocked batch | Kuachilia kundi lililozuiwa', 'Une personne habilitée | An authorised person | Mtu mwenye mamlaka'),
];
