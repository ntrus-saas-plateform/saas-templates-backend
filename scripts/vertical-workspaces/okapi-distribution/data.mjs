/** Facts of the product, from the « Okapi Distribution » product file. */
import { APP, e, g, group, KPI, row, same, step } from '../retail-kit.mjs';

export const NETWORKS = [
  g('Distributeur généraliste | General distributor | Msambazaji wa jumla', 'Plusieurs familles, plusieurs types de clients, une même route. | Several families, several customer types, the same road. | Familia nyingi, wateja wa aina nyingi, barabara moja.', 'Alimentaire, hygiène, ménage; Produits professionnels; Intrants agricoles; Clients variés | Food, hygiene, household; Professional goods; Farm inputs; Varied customers | Vyakula, usafi, nyumbani; Bidhaa za kitaalamu; Pembejeo za kilimo; Wateja mbalimbali'),
  g('Grande consommation | Consumer goods | Bidhaa za matumizi', 'La boutique du coin vue chaque semaine, pas chaque mois. | The corner shop visited every week, not every month. | Duka la mtaani hutembelewa kila wiki, si kila mwezi.', 'Fréquence de visite; Supérettes et proximité; Sous-grossistes; Promotions de marque | Visit frequency; Mini-markets and corner shops; Sub-wholesalers; Brand promotions | Mara za ziara; Maduka madogo; Wauzaji wadogo wa jumla; Promosheni za chapa'),
  g('Importateur-distributeur | Importer-distributor | Mwagizaji-msambazaji', 'Le conteneur arrive, les régions l’attendent déjà. | The container lands, the regions are already waiting. | Kontena linafika, kanda tayari zinasubiri.', 'Commandes internationales; Stock en transit; Allocation par territoire; Distributeurs secondaires | International orders; Stock in transit; Allocation by territory; Secondary distributors | Oda za kimataifa; Hifadhi njiani; Mgawanyo kwa eneo; Wasambazaji wa pili'),
  g('Exclusif et concessionnaire | Exclusive and dealership | Msambazaji wa kipekee', 'Une marque, une zone, des engagements à tenir. | One brand, one zone, commitments to keep. | Chapa moja, eneo moja, ahadi za kutimiza.', 'Territoires protégés; Quotas; Objectifs de contrat; Rapports à la marque | Protected territories; Quotas; Contract targets; Reports to the brand | Maeneo yaliyolindwa; Viwango; Malengo ya mkataba; Ripoti kwa chapa'),
  g('Régional et national | Regional and national | Kanda na taifa', 'Dix dépôts, cent partenaires, une direction. | Ten depots, a hundred partners, one management. | Depo kumi, washirika mia, uongozi mmoja.', 'Dépôts et agences; Équipes par région; Transferts; Vue consolidée | Depots and branches; Teams by region; Transfers; Consolidated view | Depo na matawi; Timu kwa kanda; Uhamisho; Muhtasari wa pamoja'),
  g('Distribution spécialisée | Specialist distribution | Usambazaji maalumu', 'Le produit impose ses règles jusque dans le camion. | The product sets its rules, even in the truck. | Bidhaa huweka kanuni zake, hata kwenye lori.', 'Médical et vétérinaire; Pièces et électronique; Matériaux et énergie; Produits sensibles à la température | Medical and veterinary; Parts and electronics; Materials and energy; Temperature-sensitive goods | Matibabu na mifugo; Vipuri na elektroniki; Malighafi na nishati; Bidhaa zinazohitaji baridi'),
];
export const PROFILES = [
  row('Distributeur local | Local distributor | Msambazaji wa eneo', 'Organiser ventes, stocks et livraisons sur une zone | Organise sales, stock and deliveries in one area | Kupanga mauzo, hifadhi na mizigo ya eneo'),
  row('Distributeur régional | Regional distributor | Msambazaji wa kanda', 'Coordonner dépôts et équipes commerciales | Coordinate depots and sales teams | Kuratibu depo na timu za mauzo'),
  row('Distributeur national | National distributor | Msambazaji wa taifa', 'Piloter un réseau étendu, province par province | Steer a wide network, province by province | Kuongoza mtandao mpana, mkoa kwa mkoa'),
  row('Importateur-distributeur | Importer-distributor | Mwagizaji-msambazaji', 'Relier l’importation, le stock et le marché | Link imports, stock and market | Kuunganisha uagizaji, hifadhi na soko'),
  row('Distributeur FMCG | FMCG distributor | Msambazaji wa FMCG', 'Augmenter la fréquence et la couverture | Raise frequency and coverage | Kuongeza ziara na ufikiaji'),
  row('Distributeur exclusif | Exclusive distributor | Msambazaji wa kipekee', 'Suivre quotas et engagements | Follow quotas and commitments | Kufuatilia viwango na ahadi'),
  row('Réseau de revendeurs | Reseller network | Mtandao wa wauzaji', 'Animer les partenaires et mesurer leurs résultats | Support partners and measure results | Kusaidia washirika na kupima matokeo'),
];

export const LEVELS = [
  step('Importateur | Importer | Mwagizaji', 'Il fait entrer la marchandise. | Brings the goods in. | Huingiza bidhaa.'),
  step('Distributeur national | National distributor | Msambazaji wa taifa', 'Il répartit entre les régions. | Splits them between regions. | Hugawa kati ya kanda.'),
  step('Distributeur régional | Regional distributor | Msambazaji wa kanda', 'Il tient un dépôt et des tournées. | Runs a depot and rounds. | Huendesha depo na safari.'),
  step('Sous-distributeur | Sub-distributor | Msambazaji mdogo', 'Il connaît chaque quartier. | Knows every neighbourhood. | Anajua kila mtaa.'),
  step('Détaillant | Retailer | Muuzaji wa rejareja', 'Il ouvre à six heures. | Opens at six. | Hufungua saa kumi na mbili.'),
  step('Point de vente | Point of sale | Sehemu ya mauzo', 'Là où le produit est choisi. | Where the product is chosen. | Ambapo bidhaa huchaguliwa.'),
];
export const TERRITORY = [
  g('Découper | Divide | Gawa', 'Du pays à la rue, sans zone oubliée. | From country to street, no zone forgotten. | Kutoka nchi hadi mtaa, bila eneo kusahaulika.', 'Pays, provinces, districts; Villes, communes, quartiers; Secteurs de vente; Zones de livraison | Countries, provinces, districts; Towns, municipalities, neighbourhoods; Sales areas; Delivery zones | Nchi, mikoa, wilaya; Miji, manispaa, mitaa; Maeneo ya mauzo; Maeneo ya uwasilishaji'),
  g('Attribuer | Assign | Kabidhi', 'Un point de vente, un responsable, jamais deux. | One point of sale, one owner, never two. | Sehemu moja ya mauzo, mhusika mmoja, kamwe si wawili.', 'Distributeurs et commerciaux; Territoires exclusifs; Suspensions temporaires; Historique des affectations | Distributors and salespeople; Exclusive territories; Temporary suspensions; Assignment history | Wasambazaji na wauzaji; Maeneo ya kipekee; Kusimamishwa kwa muda; Historia ya ugawaji'),
  g('Mesurer | Measure | Pima', 'Une carte qui montre aussi les blancs. | A map that also shows the gaps. | Ramani inayoonyesha pia mapengo.', 'Points de vente recensés; Actifs et inactifs; Potentiel; Zones à faible présence | Listed points of sale; Active and inactive; Potential; Low-presence zones | Sehemu za mauzo; Zinazofanya kazi na zisizofanya; Uwezekano; Maeneo dhaifu'),
];
export const COVERAGE = [
  step('Observer le marché | Observe the market | Tazama soko', 'Où vend-on déjà ? | Where do we already sell? | Tunauza wapi tayari?'),
  step('Tracer les zones | Draw the zones | Chora maeneo', 'Des limites nettes. | Clear boundaries. | Mipaka wazi.'),
  step('Recenser | List | Orodhesha', 'Chaque point de vente, à sa place. | Every point of sale, in its place. | Kila sehemu ya mauzo, mahali pake.'),
  step('Estimer le potentiel | Estimate potential | Kadiria uwezekano', 'Là où une visite rapporte. | Where a visit pays off. | Ambapo ziara ina faida.'),
  step('Fixer les objectifs | Set targets | Weka malengo', 'Couverture, volume, fréquence. | Coverage, volume, frequency. | Ufikiaji, kiasi, mara.'),
  step('Affecter | Assign | Kabidhi', 'Distributeurs, puis commerciaux. | Distributors, then salespeople. | Wasambazaji, kisha wauzaji.'),
  step('Rythmer les visites | Set visit rhythm | Panga ziara', 'Chaque semaine, chaque quinzaine. | Weekly, fortnightly. | Kila wiki, kila wiki mbili.'),
  step('Relire la carte | Reread the map | Soma ramani tena', 'Et corriger le découpage. | And correct the division. | Na kurekebisha mgawanyo.'),
];

export const PARTNER = [
  step('Repérer | Spot | Tambua', 'Un partenaire possible. | A possible partner. | Mshirika anayewezekana.', 'Commercial | Sales | Mauzo'),
  step('Créer sa fiche | Create the record | Unda rekodi', 'Identité, activité, contacts. | Identity, business, contacts. | Utambulisho, shughuli, mawasiliano.', 'Commercial | Sales | Mauzo'),
  step('Réunir les documents | Collect documents | Kusanya nyaraka', 'Ceux que votre pays demande. | The ones your country requires. | Zinazohitajika na nchi yako.', 'Partenaire | Partner | Mshirika'),
  step('Qualifier | Qualify | Tathmini', 'Stockage, livraison, solidité. | Storage, delivery, strength. | Uhifadhi, usafirishaji, uimara.', 'Responsable | Manager | Msimamizi'),
  step('Attribuer un territoire | Assign a territory | Toa eneo', 'Exclusif ou partagé. | Exclusive or shared. | La kipekee au la pamoja.', 'Responsable | Manager | Msimamizi'),
  step('Fixer les conditions | Set the terms | Weka masharti', 'Prix, crédit, objectifs. | Prices, credit, targets. | Bei, mkopo, malengo.', 'Finance | Finance | Fedha'),
  step('Valider | Approve | Idhinisha', 'Une décision signée. | A signed decision. | Uamuzi uliosainiwa.', 'Direction | Management | Uongozi'),
  step('Ouvrir son accès | Open access | Fungua ufikiaji', 'Le portail et ses prix. | The portal and its prices. | Lango na bei zake.', 'Administration | Administration | Utawala'),
  step('Suivre les débuts | Follow the first weeks | Fuatilia mwanzo', 'Les trois premières commandes. | The first three orders. | Oda tatu za kwanza.', 'Commercial | Sales | Mauzo'),
];
export const PARTNERSHIP = [
  g('Le contrat | The contract | Mkataba', 'Les engagements des deux côtés, au même endroit. | Commitments from both sides, in one place. | Ahadi za pande zote, mahali pamoja.', 'Territoire et durée; Quotas et objectifs; Conditions de prix; Renouvellement | Territory and term; Quotas and targets; Price terms; Renewal | Eneo na muda; Viwango na malengo; Masharti ya bei; Kuhuisha'),
  g('L’espace partenaire | The partner space | Eneo la mshirika', 'Votre distributeur travaille chez vous sans vous appeler. | Your distributor works with you without calling. | Msambazaji hufanya kazi nawe bila kupiga simu.', 'Catalogue autorisé; Tarifs; Commandes et suivi; Factures et paiements; Réclamations | Authorised catalogue; Prices; Orders and tracking; Invoices and payments; Claims | Orodha iliyoruhusiwa; Bei; Oda na ufuatiliaji; Ankara na malipo; Malalamiko'),
  g('L’animation | Partner support | Uhamasishaji', 'Un bon partenaire se cultive. | A good partner is nurtured. | Mshirika mzuri hulelewa.', 'Objectifs partagés; Primes de volume; Campagnes; Visites communes | Shared targets; Volume bonuses; Campaigns; Joint visits | Malengo ya pamoja; Bonasi za kiasi; Kampeni; Ziara za pamoja'),
];

export const FAMILIES = [
  { id: 'reseau', title: 'Le réseau | The network | Mtandao', lead: 'Qui vend, où, et à quelles conditions. | Who sells, where, and on what terms. | Nani anauza, wapi, kwa masharti gani.', groups: [
    g('Partenaires et territoires | Partners and territories | Washirika na maeneo', 'Le registre vivant de votre marché. | The living register of your market. | Rejista hai ya soko lako.', 'Distributeurs et revendeurs; Agents et concessionnaires; Points de vente et de livraison; Contrats et autorisations | Distributors and resellers; Agents and dealers; Points of sale and delivery; Contracts and authorisations | Wasambazaji na wauzaji; Mawakala; Sehemu za mauzo; Mikataba na vibali'),
    g('Circuits | Routes to market | Njia za soko', 'Le même produit n’emprunte pas toujours la même route. | The same product does not always take the same road. | Bidhaa ileile haipiti njia moja daima.', 'Direct et indirect; Sous-distributeurs; Institutions; Livraison planifiée ou retrait | Direct and indirect; Sub-distributors; Institutions; Planned delivery or pick-up | Moja kwa moja na kupitia wengine; Wasambazaji wadogo; Taasisi; Kuletewa au kuchukua'),
    g('Prix et promotions | Prices and promotions | Bei na promosheni', 'Un prix à Goma, un autre à Lubumbashi, une seule règle. | One price in Goma, another in Lubumbashi, one rule. | Bei moja Goma, nyingine Lubumbashi, kanuni moja.', 'Par territoire et catégorie; Contrats et volumes; Lancements; Primes conditionnelles | By territory and category; Contracts and volumes; Launches; Conditional bonuses | Kwa eneo na kundi; Mikataba na kiasi; Uzinduzi; Bonasi zenye masharti'),
    g('Catalogue | Catalogue | Orodha', 'Chaque partenaire voit ce qu’il a le droit de vendre. | Each partner sees what it may sell. | Kila mshirika huona anachoruhusiwa kuuza.', 'Marques et gammes; Cartons, packs, palettes; Substituts; Conservation particulière | Brands and ranges; Cartons, packs, pallets; Substitutes; Special storage | Chapa na aina; Katoni, pakiti, godoro; Mbadala; Uhifadhi maalumu'),
  ] },
  { id: 'approvisionnement', title: 'L’approvisionnement | Supply | Ugavi', lead: 'La bonne quantité, avant que la région n’appelle. | The right quantity, before the region calls. | Kiasi sahihi, kabla kanda haijapiga simu.', groups: [
    g('Achats et importations | Purchasing and imports | Ununuzi na uagizaji', 'Du fabricant au dépôt central, sans zone d’ombre. | From maker to central depot, no blind spots. | Kutoka mtengenezaji hadi depo kuu, bila giza.', 'Offres et contrats; Documents d’expédition; Douane et transit; Coût rendu; Reliquats | Offers and contracts; Shipping documents; Customs and transit; Landed cost; Backorders | Ofa na mikataba; Nyaraka za usafirishaji; Forodha; Gharama kamili; Mabaki'),
    g('Prévision | Demand planning | Utabiri', 'Chaque territoire a sa saison. | Every territory has its season. | Kila eneo lina msimu wake.', 'Historique et tendances; Événements; Stocks de sécurité; Besoins par dépôt | History and trends; Events; Safety stock; Needs by depot | Historia na mielekeo; Matukio; Hifadhi ya usalama; Mahitaji kwa depo'),
    g('Allocation | Allocation | Mgawanyo', 'Quand il n’y en a pas pour tous, la règle décide avant l’humeur. | When there isn’t enough, the rule decides before the mood. | Bidhaa zikiwa chache, kanuni huamua.', 'Priorités et quotas; Contrats; Pénuries; Réallocation entre territoires | Priorities and quotas; Contracts; Shortages; Reallocation between territories | Vipaumbele na viwango; Mikataba; Upungufu; Kugawa upya kati ya maeneo'),
    g('Stocks et entrepôts | Stock and warehouses | Hifadhi na maghala', 'Le central, le régional, le local et la route. | Central, regional, local and on the road. | Kuu, kanda, eneo na njiani.', 'Disponible, réservé, bloqué; Transit; Consignation; Inventaires et valorisation | Available, reserved, blocked; Transit; Consignment; Counts and valuation | Ipo, imetengwa, imezuiwa; Njiani; Amana; Hesabu na thamani'),
  ] },
  { id: 'terrain', title: 'La vente terrain | Field sales | Mauzo ya nje', lead: 'Là où la distribution se gagne. | Where distribution is won. | Ambapo usambazaji hushindwa au hufaulu.', groups: [
    g('Tournées commerciales | Sales rounds | Ziara za mauzo', 'Douze visites utiles valent mieux que vingt passages. | Twelve useful visits beat twenty drive-bys. | Ziara kumi na mbili zenye maana ni bora kuliko ishirini za kupita.', 'Portefeuille; Plan de visite; Compte rendu; Prospects qualifiés | Portfolio; Visit plan; Report; Qualified prospects | Orodha ya wateja; Mpango wa ziara; Ripoti; Wateja watarajiwa'),
    g('Commandes | Orders | Oda', 'Téléphone, portail, terrain : une seule file. | Phone, portal, field: a single queue. | Simu, lango, nje: foleni moja.', 'Tous les canaux; Récurrentes et contractuelles; Contrôles; Affectation au dépôt | Every channel; Recurring and contract; Checks; Assignment to a depot | Njia zote; Za kawaida na za mkataba; Ukaguzi; Kupelekwa depo'),
    g('Objectifs et commissions | Targets and commissions | Malengo na kamisheni', 'Le calcul est visible par celui qui le touche. | The sum is visible to the person it concerns. | Hesabu huonekana kwa mhusika.', 'Par territoire et produit; Primes; Réalisation; Validation | By territory and product; Bonuses; Achievement; Approval | Kwa eneo na bidhaa; Bonasi; Mafanikio; Idhini'),
  ] },
  { id: 'route', title: 'La route | The road | Barabara', lead: 'Du quai au comptoir du détaillant. | From dock to the retailer’s counter. | Kutoka mapokezi hadi kaunta ya muuzaji.', groups: [
    g('Préparation | Fulfilment | Maandalizi', 'Par vague, par zone, jamais au hasard. | By wave, by zone, never at random. | Kwa awamu, kwa eneo, si kwa bahati.', 'Prélèvement; Consolidation; Double contrôle; Palettes et étiquettes | Picking; Consolidation; Double check; Pallets and labels | Kukusanya; Kuunganisha; Ukaguzi mara mbili; Godoro na lebo'),
    g('Flotte | Fleet | Magari', 'Un camion à l’arrêt coûte aussi. | A parked truck costs money too. | Lori lililosimama pia hugharimu.', 'Capacités; Chauffeurs et convoyeurs; Carburant et entretien; Documents et assurances | Capacities; Drivers and crew; Fuel and maintenance; Documents and insurance | Uwezo; Madereva na wasaidizi; Mafuta na matengenezo; Nyaraka na bima'),
    g('Livraisons | Deliveries | Mizigo', 'Complet, partiel ou refusé : on le sait avant le retour. | Complete, partial or refused: you know before the truck is back. | Kamili, sehemu au umekataliwa: unajua kabla lori halijarudi.', 'Tournées; Suivi des étapes; Signature et photo; Échecs et nouvelles dates | Rounds; Step tracking; Signature and photo; Failures and new dates | Safari; Ufuatiliaji; Saini na picha; Kushindwa na tarehe mpya'),
    g('Retours et réclamations | Returns and claims | Marejesho na malalamiko', 'Remis en stock, isolé ou détruit : la décision est écrite. | Restocked, isolated or destroyed: the decision is written. | Kurudishwa, kutengwa au kuharibiwa: uamuzi huandikwa.', 'Déclaration et motif; Autorisation; Inspection; Avoir | Declaration and reason; Authorisation; Inspection; Credit note | Taarifa na sababu; Idhini; Ukaguzi; Mkopo'),
  ] },
  { id: 'maitrise', title: 'La maîtrise | Control | Udhibiti', lead: 'Savoir ce que rapporte vraiment une route. | Know what a route really earns. | Kujua njia inaingiza nini kweli.', groups: [
    g('Finance et crédit | Finance and credit | Fedha na mikopo', 'Du bon de livraison au solde. | From delivery note to balance. | Kutoka hati ya mzigo hadi salio.', 'Factures et avoirs; Plafonds; Recouvrement; Rentabilité par circuit et territoire | Invoices and credits; Limits; Collection; Profitability by route and territory | Ankara na mikopo; Viwango; Ukusanyaji; Faida kwa njia na eneo'),
    g('Qualité et traçabilité | Quality and traceability | Ubora na ufuatiliaji', 'Un lot se retrouve jusqu’au dernier point de vente. | A batch can be traced to the last point of sale. | Kundi hufuatiliwa hadi sehemu ya mwisho ya mauzo.', 'Lots, séries, dates; Conditions de transport; Rappels; Non-conformités; Audits | Batches, serials, dates; Transport conditions; Recalls; Non-conformities; Audits | Makundi, serial, tarehe; Hali za usafirishaji; Kurudishwa; Kasoro; Ukaguzi'),
  ] },
];

export const ALLOCATION = [
  step('Recueillir les besoins | Gather needs | Kusanya mahitaji', 'Région par région. | Region by region. | Kanda kwa kanda.'),
  step('Compter le disponible | Count what is available | Hesabu iliyopo', 'Central, dépôts, transit. | Central, depots, transit. | Kuu, depo, njiani.'),
  step('Appliquer les priorités | Apply priorities | Tumia vipaumbele', 'Contrats, quotas, urgences. | Contracts, quotas, urgencies. | Mikataba, viwango, dharura.'),
  step('Proposer un partage | Suggest a split | Pendekeza mgawanyo', 'Chacun voit la règle suivie. | Everyone sees the rule used. | Kila mtu huona kanuni.'),
  step('Valider | Approve | Idhinisha', 'Une personne tranche. | A person decides. | Mtu huamua.'),
  step('Transférer | Transfer | Hamisha', 'Préparé, scellé, parti. | Prepared, sealed, gone. | Imeandaliwa, imefungwa, imeondoka.'),
  step('Suivre le transit | Follow the transit | Fuatilia safari', 'La marchandise reste visible. | The goods stay visible. | Bidhaa hubaki kuonekana.'),
  step('Recevoir | Receive | Pokea', 'Compter avant de ranger. | Count before storing. | Hesabu kabla ya kupanga.'),
];
export const ORDER = [
  step('Ouvrir le catalogue | Open the catalogue | Fungua orodha', 'Le sien, à ses prix. | Its own, at its prices. | Yake, kwa bei zake.', 'Partenaire | Partner | Mshirika'),
  step('Composer la commande | Build the order | Tengeneza oda', 'Cartons, packs, palettes. | Cartons, packs, pallets. | Katoni, pakiti, godoro.', 'Partenaire | Partner | Mshirika'),
  step('Vérifier | Check | Kagua', 'Stock, quota, crédit. | Stock, quota, credit. | Hifadhi, kiwango, mkopo.', 'Okapi | Okapi | Okapi'),
  step('Valider l’exception | Approve the exception | Idhinisha hali maalumu', 'Seulement s’il y en a une. | Only if there is one. | Ikiwepo tu.', 'Responsable | Manager | Msimamizi'),
  step('Réserver | Reserve | Tenga', 'Au dépôt le mieux placé. | At the best-placed depot. | Kwenye depo iliyo karibu.', 'Dépôt | Depot | Depo'),
  step('Préparer | Prepare | Andaa', 'Scanné, contrôlé. | Scanned, checked. | Imeskaniwa, imekaguliwa.', 'Dépôt | Depot | Depo'),
  step('Livrer | Deliver | Wasilisha', 'Le partenaire suit l’arrivée. | The partner follows the arrival. | Mshirika hufuatilia ujio.', 'Chauffeur | Driver | Dereva'),
  step('Facturer et encaisser | Invoice and collect | Toa ankara na kusanya', 'Selon ses conditions. | On its terms. | Kwa masharti yake.', 'Finance | Finance | Fedha'),
];
export const FIELD = [
  step('Ouvrir sa journée | Open the day | Anza siku', 'Les visites, dans l’ordre de la route. | Visits, in road order. | Ziara, kwa mpangilio wa njia.'),
  step('Arriver préparé | Arrive prepared | Fika tayari', 'Derniers achats, solde, promesses. | Last purchases, balance, promises. | Manunuzi ya mwisho, deni, ahadi.'),
  step('Regarder le rayon | Look at the shelf | Tazama rafu', 'Ce qui manque, ce qui dort. | What is missing, what is sleeping. | Kinachokosekana, kilicholala.'),
  step('Proposer | Suggest | Pendekeza', 'Les bons produits, au bon prix. | The right products, at the right price. | Bidhaa sahihi, bei sahihi.'),
  step('Prendre la commande | Take the order | Chukua oda', 'Même sans réseau. | Even without a network. | Hata bila mtandao.'),
  step('Noter la visite | Record the visit | Andika ziara', 'Photo, remarque, prochain pas. | Photo, comment, next step. | Picha, maoni, hatua inayofuata.'),
  step('Suivre | Follow up | Fuatilia', 'Jusqu’à la livraison. | Until delivery. | Hadi kufika.'),
];
export const ROUND = [
  step('Regrouper | Group | Panga pamoja', 'Les commandes d’un même secteur. | Orders from one area. | Oda za eneo moja.'),
  step('Choisir le véhicule | Choose the vehicle | Chagua gari', 'Poids, volume, accès. | Weight, volume, access. | Uzito, ujazo, njia.'),
  step('Vérifier avant départ | Pre-departure check | Kagua kabla ya kuondoka', 'Documents, carburant, pneus. | Documents, fuel, tyres. | Nyaraka, mafuta, matairi.'),
  step('Charger | Load | Pakia', 'À rebours de la route. | In reverse road order. | Kinyume cha njia.'),
  step('Partir | Depart | Ondoka', 'Le dépôt et les clients le savent. | Depot and customers know. | Depo na wateja wanajua.'),
  step('Remettre | Hand over | Kabidhi', 'Compter ensemble, signer. | Count together, sign. | Hesabu pamoja, saini.'),
  step('Traiter l’imprévu | Handle the unexpected | Shughulikia dharura', 'Refus, absence, casse. | Refusal, absence, breakage. | Kukataa, kutokuwepo, uharibifu.'),
  step('Rentrer | Return | Rudi', 'Retours, fonds, kilomètres. | Returns, cash, kilometres. | Marejesho, fedha, kilomita.'),
  step('Clore | Close | Funga', 'La tournée a un coût connu. | The round has a known cost. | Safari ina gharama inayojulikana.'),
];
export const RETURNS = [
  step('Déclarer | Declare | Taarifu', 'Motif, quantité, photo. | Reason, quantity, photo. | Sababu, idadi, picha.'),
  step('Relier | Link | Unganisha', 'À la commande ou la facture. | To the order or invoice. | Na oda au ankara.'),
  step('Autoriser | Authorise | Ruhusu', 'Ou refuser, avec une raison. | Or refuse, with a reason. | Au kataa, kwa sababu.'),
  step('Récupérer | Collect | Chukua', 'Lors d’une prochaine tournée. | On an upcoming round. | Kwenye safari ijayo.'),
  step('Inspecter | Inspect | Kagua', 'Au dépôt, à part. | At the depot, set apart. | Depo, pembeni.'),
  step('Décider | Decide | Amua', 'Stock, quarantaine, réparation, destruction. | Stock, quarantine, repair, destruction. | Hifadhi, karantini, ukarabati, kuharibu.'),
  step('Régler | Settle | Maliza', 'Un avoir, s’il est dû. | A credit note, if due. | Mkopo, ikistahili.'),
];
export const EXCEPTIONS = [
  row('Rupture au dépôt | Depot shortage | Upungufu depo', 'Un autre dépôt est proposé, ou une livraison partielle. | Another depot is suggested, or a partial delivery. | Depo nyingine au sehemu ya mzigo hupendekezwa.'),
  row('Commande au-dessus du quota | Order above quota | Oda juu ya kiwango', 'Le surplus attend une décision d’allocation. | The surplus waits for an allocation decision. | Ziada husubiri uamuzi wa mgawanyo.'),
  row('Plafond de crédit dépassé | Credit limit exceeded | Kikomo cha mkopo kimezidi', 'La finance tranche avant la réservation. | Finance decides before reservation. | Fedha huamua kabla ya kutenga.'),
  row('Véhicule indisponible | Vehicle unavailable | Gari halipatikani', 'La tournée est réaffectée, les clients prévenus. | The round is reassigned, customers told. | Safari hupangwa upya, wateja hujulishwa.'),
  row('Adresse incorrecte | Wrong address | Anwani si sahihi', 'Le chauffeur la corrige, le responsable confirme. | The driver corrects it, the manager confirms. | Dereva hurekebisha, msimamizi huthibitisha.'),
  row('Destinataire absent | Recipient absent | Mpokeaji hayupo', 'Le passage est prouvé, une date est proposée. | The attempt is proven, a date is suggested. | Ziara huthibitishwa, tarehe hupendekezwa.'),
  row('Livraison refusée | Delivery refused | Mzigo umekataliwa', 'Motif, photo, retour contrôlé. | Reason, photo, checked return. | Sababu, picha, marejesho hukaguliwa.'),
  row('Écart expédié et reçu | Shipped and received differ | Tofauti ya kilichotumwa na kupokelewa', 'Les trois contrôles sont comparés. | The three checks are compared. | Ukaguzi mitatu hulinganishwa.'),
  row('Paiement partiel | Partial payment | Malipo ya sehemu', 'Le reste garde son échéance et son suivi. | The balance keeps its due date and follow-up. | Salio hubaki na tarehe na ufuatiliaji.'),
  row('Retour non autorisé | Unauthorised return | Marejesho bila idhini', 'Mis à part, sans avoir, jusqu’à décision. | Set aside, no credit, until decided. | Huwekwa pembeni hadi uamuzi.'),
];
export const DASHBOARDS = [
  g('Direction | Management | Uongozi', 'Le réseau entier, d’un seul regard. | The whole network at a single glance. | Mtandao mzima kwa mtazamo mmoja.', 'Volume et ventes; Couverture; Coût de distribution; Taux de service | Volume and sales; Coverage; Distribution cost; Service rate | Kiasi na mauzo; Ufikiaji; Gharama za usambazaji; Kiwango cha huduma'),
  g('Réseau | Network | Mtandao', 'Des partenaires qui commandent, pas seulement inscrits. | Partners who order, not just registered. | Washirika wanaoagiza, si waliosajiliwa tu.', 'Actifs et activés; Densité; Fréquence; Dépendance | Active and activated; Density; Frequency; Dependency | Wanaofanya kazi; Msongamano; Mara; Utegemezi'),
  g('Ventes | Sales | Mauzo', 'Par marque, circuit, distributeur et commercial. | By brand, route, distributor and salesperson. | Kwa chapa, njia, msambazaji na muuzaji.', 'Objectifs; Conversion des visites; Panier; Marge par client | Targets; Visit conversion; Basket; Margin by customer | Malengo; Matokeo ya ziara; Kikapu; Faida kwa mteja'),
  g('Territoires | Territories | Maeneo', 'Les provinces fortes, les quartiers oubliés. | Strong provinces, forgotten neighbourhoods. | Mikoa imara, mitaa iliyosahaulika.', 'Couverture; Potentiel; Points inactifs; Expansion | Coverage; Potential; Inactive points; Expansion | Ufikiaji; Uwezekano; Zisizofanya kazi; Upanuzi'),
  g('Stocks | Stock | Hifadhi', 'Trop à l’ouest, plus rien à l’est. | Too much in the west, none left in the east. | Nyingi magharibi, hakuna mashariki.', 'Par dépôt; Jours de couverture; Dates proches; Transit | By depot; Days of cover; Close dates; Transit | Kwa depo; Siku za hifadhi; Tarehe za karibu; Njiani'),
  g('Livraisons | Deliveries | Mizigo', 'Réussies du premier coup, ou à refaire. | Right first time, or to redo. | Kufaulu mara ya kwanza, au kurudia.', 'À temps et complètes; Remplissage; Coût par livraison; Refus | On time and in full; Fill rate; Cost per delivery; Refusals | Kwa wakati na kamili; Ujazaji; Gharama; Kukataliwa'),
  g('Finance | Finance | Fedha', 'Une route qui vend peut perdre de l’argent. | A route that sells can still lose money. | Njia inayouza inaweza kupoteza fedha.', 'Encaissements; Balance âgée; Marge par territoire; Coût des retours | Collections; Aged balance; Margin by territory; Cost of returns | Makusanyo; Umri wa madeni; Faida kwa eneo; Gharama za marejesho'),
];
export const KPIS = [
  KPI.revenue,
  row('Partenaires actifs | Active partners | Washirika hai', 'Connaître la taille réelle du réseau | Know the network’s real size | Kujua ukubwa halisi wa mtandao'),
  row('Taux d’activation | Activation rate | Kiwango cha kuanza', 'Compter les partenaires qui ont commencé à commander | Count partners who have started ordering | Kuhesabu washirika walioanza kuagiza'),
  row('Couverture territoriale | Territory coverage | Ufikiaji wa maeneo', 'Voir quels territoires sont vraiment servis | See which territories are really served | Kuona maeneo yanayohudumiwa kweli'),
  row('Densité de distribution | Distribution density | Msongamano wa usambazaji', 'Compter les points de vente servis par zone | Count points of sale served per zone | Kuhesabu sehemu za mauzo kwa eneo'),
  row('Fréquence de commande | Order frequency | Mara za kuagiza', 'Mesurer la régularité d’un partenaire | Measure a partner’s regularity | Kupima utaratibu wa mshirika'),
  row('Conversion des visites | Visit conversion | Matokeo ya ziara', 'Savoir si une visite finit en commande | Know whether a visit ends in an order | Kujua kama ziara huleta oda'),
  KPI.turnover, KPI.coverage, KPI.shortage,
  row('Taux de service | Service rate | Kiwango cha huduma', 'Livrer ce qui a été commandé | Deliver what was ordered | Kuleta kilichoagizwa'),
  row('Réussite au premier passage | First-attempt success | Mafanikio ya mara ya kwanza', 'Éviter les kilomètres payés deux fois | Avoid paying for kilometres twice | Kuepuka kulipia kilomita mara mbili'),
  row('Remplissage des véhicules | Vehicle fill rate | Ujazaji wa magari', 'Ne plus transporter du vide | Stop carrying empty space | Kuacha kubeba nafasi tupu'),
  row('Coût par livraison | Cost per delivery | Gharama kwa uwasilishaji', 'Connaître le prix réel d’un arrêt | Know the real price of a stop | Kujua gharama halisi ya kituo'),
  row('Marge par territoire | Margin by territory | Faida kwa eneo', 'Décider où investir | Decide where to invest | Kuamua pa kuwekeza'),
  row('Balance âgée | Aged balance | Umri wa madeni', 'Voir vieillir les créances, et réagir | Watch receivables age, and act | Kuona madeni yanavyozeeka na kuchukua hatua'),
];
export const ROLES = [
  g('Direction commerciale | Sales management | Uongozi wa mauzo', 'Le marché, puis les chiffres qui l’expliquent. | The market, then the figures that explain it. | Soko, kisha takwimu zinazolieleza.', 'Couverture; Objectifs; Contrats; Rentabilité | Coverage; Targets; Contracts; Profitability | Ufikiaji; Malengo; Mikataba; Faida'),
  g('Responsable de territoire | Territory manager | Msimamizi wa eneo', 'Sa carte, ses partenaires, ses écarts. | Their map, partners and gaps. | Ramani, washirika na tofauti zake.', 'Partenaires; Visites; Zones faibles; Actions | Partners; Visits; Weak zones; Actions | Washirika; Ziara; Maeneo dhaifu; Hatua'),
  g('Commercial terrain | Field salesperson | Muuzaji wa nje', 'Moins de papier, plus de comptoirs. | Less paper, more counters. | Karatasi chache, kaunta nyingi.', 'Tournée; Historique; Commande; Prime | Round; History; Order; Bonus | Ziara; Historia; Oda; Bonasi'),
  g('Acheteur et planificateur | Buyer and planner | Mnunuzi na mpangaji', 'Les besoins des régions, réunis en une commande. | The regions’ needs, gathered in one order. | Mahitaji ya kanda, kwenye oda moja.', 'Prévisions; Fournisseurs; Transit; Allocation | Forecasts; Suppliers; Transit; Allocation | Utabiri; Wasambazaji; Njiani; Mgawanyo'),
  g('Responsable de dépôt | Depot manager | Mkuu wa depo', 'Ce qui entre, ce qui sort, ce qui attend. | What comes in, goes out, waits. | Kinachoingia, kinachotoka, kinachosubiri.', 'Réceptions; Préparations; Transferts; Inventaires | Receiving; Picking; Transfers; Counts | Mapokezi; Maandalizi; Uhamisho; Hesabu'),
  g('Responsable de flotte | Fleet manager | Msimamizi wa magari', 'Les véhicules, avant qu’ils ne tombent en panne. | Vehicles, before they break down. | Magari, kabla hayajaharibika.', 'Disponibilité; Entretien; Carburant; Documents | Availability; Maintenance; Fuel; Documents | Upatikanaji; Matengenezo; Mafuta; Nyaraka'),
  g('Chauffeur et livreur | Driver and courier | Dereva na mwasilishaji', 'Le prochain arrêt, et la preuve du précédent. | The next stop, and proof of the last. | Kituo kinachofuata, na ushahidi wa kilichopita.', 'Tournée; Remise; Signature; Incidents | Round; Handover; Signature; Incidents | Safari; Kukabidhi; Saini; Matukio'),
  g('Finance et recouvrement | Finance and collection | Fedha na ukusanyaji', 'Les soldes, partenaire par partenaire. | Balances, partner by partner. | Madeni, mshirika kwa mshirika.', 'Plafonds; Échéances; Promesses; Rapprochements | Limits; Due dates; Promises; Reconciliation | Viwango; Tarehe; Ahadi; Ulinganisho'),
  g('Partenaire distributeur | Distribution partner | Mshirika msambazaji', 'Votre meilleur vendeur mérite de bons outils. | Your best seller deserves good tools. | Muuzaji wako bora anastahili zana nzuri.', 'Catalogue; Commandes; Livraisons; Factures | Catalogue; Orders; Deliveries; Invoices | Orodha; Oda; Mizigo; Ankara'),
];
export const APPLICATIONS = [
  e('Espace central | Central workspace | Eneo kuu', same('Okapi Distribution Web'), 'Le réseau, les stocks et les comptes, réunis. | Network, stock and accounts together. | Mtandao, hifadhi na hesabu pamoja.', 'Partenaires; Achats et stocks; Commandes; Prix; Finance | Partners; Purchasing and stock; Orders; Prices; Finance | Washirika; Ununuzi na hifadhi; Oda; Bei; Fedha'),
  e('Direction du réseau | Network management | Uongozi wa mtandao', same('Okapi Distribution Management'), 'Piloter les territoires et les circuits. | Steer territories and routes. | Kuongoza maeneo na njia.', 'Couverture; Objectifs; Contrats; Rentabilité | Coverage; Targets; Contracts; Profitability | Ufikiaji; Malengo; Mikataba; Faida'),
  APP.pos('Pour les comptoirs, le retrait et la vente au comptant. | For counters, pick-up and cash sales. | Kwa kaunta, kuchukua na mauzo ya taslimu.', 'Vente directe; Encaissement; Retrait; Clôture | Direct sale; Payment; Pick-up; Closing | Mauzo ya moja kwa moja; Malipo; Kuchukua; Ufungaji'),
  APP.operations('Les tâches du jour, avec leur priorité. | The day’s tasks, with their priority. | Kazi za siku, na kipaumbele chake.', 'Réceptions; Chargements; Contrôles; Incidents | Receiving; Loading; Checks; Incidents | Mapokezi; Kupakia; Ukaguzi; Matukio'),
  e('Entrepôts | Warehouses | Maghala', same('Okapi Warehouse'), 'Un métier à part entière, un écran à part entière. | A trade of its own, a screen of its own. | Kazi kamili, skrini kamili.', 'Emplacements; Vagues; Emballage; Expédition; Inventaires | Locations; Waves; Packing; Shipping; Counts | Maeneo; Awamu; Kufunga; Kutuma; Hesabu'),
  e('Transport | Transport | Usafiri', same('Okapi Fleet & Delivery'), 'Véhicules, chauffeurs et tournées sur un plan. | Vehicles, drivers and rounds on one plan. | Magari, madereva na safari kwenye mpango mmoja.', 'Tournées; Affectations; Suivi; Coûts | Rounds; Assignments; Tracking; Costs | Safari; Ugawaji; Ufuatiliaji; Gharama'),
  e('Partenaires | Partners | Washirika', same('Okapi Partner Portal'), 'La porte de service de vos distributeurs. | The service door for your distributors. | Mlango wa huduma wa wasambazaji.', 'Commandes; Tarifs; Livraisons; Factures; Réclamations | Orders; Prices; Deliveries; Invoices; Claims | Oda; Bei; Mizigo; Ankara; Malalamiko'),
  APP.desktop('Pour les postes qui traitent toute la journée. | For workstations that process all day. | Kwa vituo vinavyofanya kazi siku nzima.', 'Grands volumes; Documents; Inventaires; Analyse financière | Large volumes; Documents; Counts; Financial analysis | Kiasi kikubwa; Nyaraka; Hesabu; Uchambuzi wa fedha'),
];
export const MOBILE = [
  g(same('Okapi Distribution Mobile'), 'Le superviseur garde un œil sur chaque zone. | The supervisor keeps an eye on every zone. | Msimamizi huangalia kila eneo.', 'Partenaires; Territoires; Alertes; Validations | Partners; Territories; Alerts; Approvals | Washirika; Maeneo; Tahadhari; Idhini'),
  g(same('Okapi Sales Mobile'), 'La carte, la visite, la commande. | The map, the visit, the order. | Ramani, ziara, oda.', 'Itinéraire; Prospection; Commandes; Commissions | Route; Prospecting; Orders; Commissions | Njia; Kutafuta wateja; Oda; Kamisheni'),
  APP.warehouse,
  g(same('Okapi Delivery Mobile'), 'Signer sur l’écran, repartir tout de suite. | Sign on screen, leave straight away. | Saini kwenye skrini, endelea mara moja.', 'Navigation; Quantités remises; Signature et photo; Refus | Navigation; Quantities delivered; Signature and photo; Refusals | Uelekezaji; Idadi iliyotolewa; Saini na picha; Kukataliwa'),
  g(same('Okapi Fleet Mobile'), 'Le tour du véhicule avant de tourner la clé. | A walk around the vehicle before turning the key. | Kagua gari kabla ya kuwasha.', 'Contrôle de départ; Carburant; Entretien; Incidents | Departure check; Fuel; Maintenance; Incidents | Ukaguzi wa kuondoka; Mafuta; Matengenezo; Matukio'),
  g(same('Okapi Management Mobile'), 'Trois alertes, trois décisions. | Three alerts, three decisions. | Tahadhari tatu, maamuzi matatu.', 'Ventes; Territoires; Créances; Livraisons | Sales; Territories; Receivables; Deliveries | Mauzo; Maeneo; Madai; Mizigo'),
  g(same('Okapi Partner Mobile'), 'Le distributeur commande depuis son dépôt. | The distributor orders from its depot. | Msambazaji huagiza akiwa depo.', 'Catalogue; Commandes; Suivi; Paiements | Catalogue; Orders; Tracking; Payments | Orodha; Oda; Ufuatiliaji; Malipo'),
];
export const OFFLINE = [
  row('Visite et compte rendu | Visit and report | Ziara na ripoti', 'Saisis sur place, transmis ensuite | Entered on site, sent later | Huandikwa papo hapo, hutumwa baadaye'),
  row('Commande client | Customer order | Oda ya mteja', 'Enregistrée, puis vérifiée au retour du réseau | Saved, then checked when the network returns | Huhifadhiwa, hukaguliwa mtandao ukirudi'),
  row('Inventaire et scan | Count and scan | Hesabu na skani', 'Poursuivis sans attendre | Carried on without waiting | Huendelea bila kusubiri'),
  row('Preuve de livraison | Proof of delivery | Ushahidi wa uwasilishaji', 'Signature et photo gardées sur l’appareil | Signature and photo kept on the device | Saini na picha hubaki kwenye kifaa'),
  row('Opération sensible | Sensitive operation | Shughuli nyeti', 'Elle attend la connexion et sa validation | It waits for connection and approval | Husubiri mtandao na idhini'),
];
export const INTELLIGENCE = [
  g('Demande | Demand | Mahitaji', 'Une province s’anime avant les autres. | One province stirs before the others. | Mkoa mmoja huamka kabla ya mingine.', 'Par produit et territoire; Saisons; Tendances; Changements inhabituels | By product and territory; Seasons; Trends; Unusual changes | Kwa bidhaa na eneo; Misimu; Mielekeo; Mabadiliko yasiyo ya kawaida'),
  g('Réseau | Network | Mtandao', 'Quel partenaire faiblit, lequel mérite plus. | Which partner weakens, which deserves more. | Mshirika gani anadhoofika, yupi anastahili zaidi.', 'Perte d’activité; Fort potentiel; Zones mal couvertes; Dépendances | Loss of activity; High potential; Poorly covered zones; Dependencies | Kupungua kwa shughuli; Uwezo mkubwa; Maeneo dhaifu; Utegemezi'),
  g('Stocks | Inventory | Hifadhi', 'Déplacer avant de racheter. | Move before buying again. | Hamisha kabla ya kununua tena.', 'Ruptures; Excédents; Péremptions; Déséquilibres | Shortages; Surpluses; Expiry; Imbalances | Upungufu; Ziada; Kuisha muda; Kutolingana'),
  g('Ventes | Sales | Mauzo', 'La visite la plus utile de demain. | Tomorrow’s most useful visit. | Ziara yenye manufaa zaidi kesho.', 'Visites conseillées; Clients inactifs; Compléments; Effet des promotions | Suggested visits; Inactive customers; Add-ons; Promotion effect | Ziara zinazopendekezwa; Wateja wasionunua; Za ziada; Athari za promosheni'),
  g('Logistique | Logistics | Usafirishaji', 'Dix kilomètres de moins, chaque matin. | Ten kilometres fewer, every morning. | Kilomita kumi pungufu, kila asubuhi.', 'Tournées; Retards prévus; Remplissage; Transporteurs | Rounds; Expected delays; Fill rate; Carriers | Safari; Ucheleweshaji unaotarajiwa; Ujazaji; Wasafirishaji'),
  g('Finance | Finance | Fedha', 'Le risque arrive rarement sans prévenir. | Risk rarely arrives unannounced. | Hatari huja kwa ishara.', 'Encaissements prévus; Risque de crédit; Remises inhabituelles; Marge par territoire | Expected collections; Credit risk; Unusual discounts; Margin by territory | Makusanyo; Hatari ya mkopo; Punguzo zisizo za kawaida; Faida kwa eneo'),
  g('Fournisseurs | Suppliers | Wasambazaji', 'Un retard répété n’est plus un hasard. | A repeated delay is no longer chance. | Ucheleweshaji wa kujirudia si bahati mbaya.', 'Délais; Qualité; Coûts; Dépendance | Lead times; Quality; Costs; Dependency | Muda; Ubora; Gharama; Utegemezi'),
  g('Direction | Management | Uongozi', 'Et si l’on ouvrait le Nord ? | What if we opened the North? | Je, tukifungua Kaskazini?', 'Priorités; Écarts aux objectifs; Scénarios; Rentabilité | Priorities; Gaps to target; Scenarios; Profitability | Vipaumbele; Tofauti na malengo; Mazingira; Faida'),
];
export const COPILOT = [
  group('Sur le réseau | About the network | Kuhusu mtandao', 'Quels distributeurs n’ont pas commandé depuis plusieurs semaines ?; Quels partenaires ont dépassé leurs objectifs ?; Quel territoire a le meilleur potentiel ? | Which distributors haven’t ordered for weeks?; Which partners beat their targets?; Which territory has the best potential? | Wasambazaji gani hawajaagiza kwa wiki kadhaa?; Washirika gani wamepita malengo?; Eneo gani lina uwezo zaidi?'),
  group('Sur la marchandise | About the goods | Kuhusu bidhaa', 'Quels produits risquent de manquer en région ?; Quel dépôt peut aider un autre ?; Quelles commandes attendent une décision ? | Which products may run out in the regions?; Which depot can help another?; Which orders await a decision? | Bidhaa zipi zinaweza kukosekana mikoani?; Depo gani inaweza kusaidia nyingine?; Oda zipi zinasubiri uamuzi?'),
  group('Sur la route | About the road | Kuhusu barabara', 'Quelles livraisons demandent une intervention ?; Quelles tournées coûtent trop cher ?; Où les refus se répètent-ils ? | Which deliveries need action?; Which rounds cost too much?; Where do refusals keep happening? | Mizigo ipi inahitaji hatua?; Safari zipi ni ghali?; Kukataliwa hurudia wapi?'),
];
export const RULES = [
  row('Partenaire inactif | Inactive partner | Mshirika asiyeagiza', 'Une visite est proposée au commercial | A visit is suggested to sales | Ziara hupendekezwa kwa muuzaji'),
  row('Contrat à renouveler | Contract to renew | Mkataba wa kuhuisha', 'Le rappel arrive avant la date | The reminder comes before the date | Kikumbusho hufika kabla ya tarehe'),
  row('Seuil minimum d’un dépôt | Depot minimum reached | Kiwango cha chini cha depo', 'Transfert ou achat est suggéré | A transfer or purchase is suggested | Uhamisho au ununuzi hupendekezwa'),
  row('Fournisseur en retard | Late supplier | Msambazaji amechelewa', 'Les régions concernées sont prévenues | The regions concerned are told | Kanda husika hujulishwa'),
  row('Péremption proche | Expiry approaching | Tarehe ya kuisha inakaribia', 'Une réallocation est étudiée | Reallocation is considered | Ugawaji upya huangaliwa'),
  row('Commande reçue | Order received | Oda imepokelewa', 'Prix, stock et crédit sont contrôlés | Price, stock and credit are checked | Bei, hifadhi na mkopo hukaguliwa'),
  row('Commande validée | Order approved | Oda imeidhinishwa', 'Le dépôt reçoit l’ordre de préparation | The depot receives the picking order | Depo hupokea agizo la maandalizi'),
  row('Départ tardif | Late departure | Kuchelewa kuondoka', 'Les horaires des clients sont revus | Customers’ times are revised | Saa za wateja hupangwa upya'),
  row('Livraison échouée | Failed delivery | Uwasilishaji umeshindwa', 'Une nouvelle date est proposée | A new date is suggested | Tarehe mpya hupendekezwa'),
  row('Facture non rapprochée | Unreconciled invoice | Ankara isiyolinganishwa', 'Elle remonte à la finance | It goes up to finance | Hupelekwa fedha'),
  row('Objectif dépassé | Target beaten | Lengo limepitwa', 'La prime est calculée et soumise | The bonus is calculated and submitted | Bonasi huhesabiwa na kuwasilishwa'),
  row('Fin de semaine | End of week | Mwisho wa wiki', 'La synthèse part aux responsables | The summary goes to managers | Muhtasari hutumwa kwa wasimamizi'),
];
export const OFFERS = [
  e('Réseau en développement | Growing network | Mtandao unaokua', same('Okapi Distribution Lite'), 'Vos premières zones, bien tenues. | Your first zones, well kept. | Maeneo yako ya kwanza, yanayotunzwa.', 'Produits et partenaires; Commandes; Entrepôt principal; Ventes et livraisons; Suivi financier essentiel | Products and partners; Orders; Main warehouse; Sales and deliveries; Essential finance | Bidhaa na washirika; Oda; Ghala kuu; Mauzo na mizigo; Fedha muhimu'),
  e('Distribution structurée | Structured distribution | Usambazaji uliopangwa', same('Okapi Distribution Professional'), 'Des territoires, des commerciaux, des tournées. | Territories, salespeople, rounds. | Maeneo, wauzaji, safari.', 'Territoires avancés; Équipes terrain; Prix par partenaire; Tournées et preuves; Crédit | Advanced territories; Field teams; Prices by partner; Rounds and proofs; Credit | Maeneo ya juu; Timu za nje; Bei kwa mshirika; Safari na ushahidi; Mikopo'),
  e('Réseau régional | Regional network | Mtandao wa kanda', same('Okapi Distribution Business / Advanced'), 'Plusieurs dépôts, une allocation juste, une flotte suivie. | Several depots, fair allocation, a tracked fleet. | Depo kadhaa, mgawanyo wa haki, magari yanayofuatiliwa.', 'Multi-dépôts et allocation; Importation; Flotte; Portail partenaire; Intelligence avancée | Multi-depot and allocation; Imports; Fleet; Partner portal; Advanced intelligence | Depo nyingi na mgawanyo; Uagizaji; Magari; Lango la washirika; Intelligence ya juu'),
  e('National et international | National and international | Taifa na kimataifa', same('Okapi Distribution Enterprise'), 'Des pays, des niveaux, une gouvernance. | Countries, levels, one governance. | Nchi, ngazi, utawala mmoja.', 'Hiérarchies de distribution; Sociétés et pays; Contrôles avancés; Intégrations; Accompagnement dédié | Distribution hierarchies; Companies and countries; Advanced controls; Integrations; Dedicated support | Ngazi za usambazaji; Kampuni na nchi; Udhibiti wa juu; Muunganisho; Msaada maalumu'),
];
export const ONBOARDING = [
  step('Lire votre réseau | Read your network | Soma mtandao wako', 'Marchés, partenaires, routes. | Markets, partners, roads. | Masoko, washirika, njia.'),
  step('Dessiner les territoires | Draw territories | Chora maeneo', 'Avec ceux qui les parcourent. | With those who travel them. | Na wanaoyazunguka.'),
  step('Reprendre les données | Bring in data | Hamisha data', 'Partenaires, soldes, tarifs. | Partners, balances, prices. | Washirika, madeni, bei.'),
  step('Compter les dépôts | Count the depots | Hesabu depo', 'Le stock de départ doit être vrai. | Opening stock must be true. | Hifadhi ya kuanzia lazima iwe sahihi.'),
  step('Régler les circuits | Set up the routes | Panga njia', 'Commandes, crédit, allocation. | Orders, credit, allocation. | Oda, mkopo, mgawanyo.'),
  step('Former par métier | Train by role | Funza kwa kazi', 'Le chauffeur autant que le directeur. | The driver as much as the director. | Dereva sawa na mkurugenzi.'),
  step('Ouvrir une région | Open one region | Fungua kanda moja', 'La première tournée se fait ensemble. | We do the first round together. | Safari ya kwanza hufanywa pamoja.'),
  step('Étendre | Extend | Panua', 'Région après région, puis le portail. | Region after region, then the portal. | Kanda baada ya kanda, kisha lango.'),
];
export const GROWTH = [
  e('Une ville | One town | Mji mmoja', 'Distributeur local | Local distributor | Msambazaji wa eneo', 'Un entrepôt, deux véhicules, des clients fidèles. | One warehouse, two vehicles, loyal customers. | Ghala moja, magari mawili, wateja waaminifu.', 'Secteurs; Commandes; Livraisons | Areas; Orders; Deliveries | Maeneo; Oda; Mizigo'),
  e('Une province | A province | Mkoa', 'Distributeur régional | Regional distributor | Msambazaji wa kanda', 'Des dépôts qui s’entraident. | Depots that help one another. | Depo zinazosaidiana.', 'Agences; Transferts; Équipes terrain | Branches; Transfers; Field teams | Matawi; Uhamisho; Timu za nje'),
  e('Un pays | A country | Nchi', 'Distributeur national | National distributor | Msambazaji wa taifa', 'La capitale n’est plus le seul marché. | The capital is no longer the only market. | Mji mkuu si soko pekee tena.', 'Plateformes; Allocation; Sous-distributeurs | Platforms; Allocation; Sub-distributors | Vituo; Mgawanyo; Wasambazaji wadogo'),
  e('Des marques | Brands | Chapa', 'Portefeuille exclusif | Exclusive portfolio | Chapa za kipekee', 'Chaque marque attend ses chiffres. | Every brand expects its figures. | Kila chapa inasubiri takwimu zake.', 'Contrats; Quotas; Rapports | Contracts; Quotas; Reports | Mikataba; Viwango; Ripoti'),
  e('Des pays | Countries | Nchi kadhaa', 'Groupe international | International group | Kikundi cha kimataifa', 'Des monnaies et des règles différentes, une même méthode. | Different currencies and rules, one method. | Sarafu na kanuni tofauti, njia moja.', 'Sociétés; Devises; Consolidation | Companies; Currencies; Consolidation | Kampuni; Sarafu; Ujumuishaji'),
];
export const GOVERNANCE = [
  row('Territoires et exclusivités | Territories and exclusivity | Maeneo na upekee', 'La direction commerciale | Sales management | Uongozi wa mauzo'),
  row('Allocation en pénurie | Allocation in shortage | Mgawanyo wakati wa upungufu', 'Le siège, selon une règle connue | Head office, by a known rule | Makao makuu, kwa kanuni inayojulikana'),
  row('Prix de zone | Zone prices | Bei za eneo', 'La région, dans un cadre fixé | The region, within a set frame | Kanda, ndani ya mipaka'),
  row('Crédit partenaire | Partner credit | Mkopo wa mshirika', 'La finance | Finance | Fedha'),
  row('Visites et tournées | Visits and rounds | Ziara na safari', 'Chaque dépôt | Each depot | Kila depo'),
];
