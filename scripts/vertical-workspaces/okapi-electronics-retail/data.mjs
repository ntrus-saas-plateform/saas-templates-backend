/** Facts of the product, from the « Okapi Electronics Retail » product file. */
import { APP, e, g, group, KPI, row, same, step } from '../retail-kit.mjs';

export const SHOPS = [
  g('Téléphonie | Phones | Simu', 'Deux boîtes identiques, deux appareils différents. | Two identical boxes, two different devices. | Maboksi mawili sawa, vifaa viwili tofauti.', 'Smartphones et tablettes; Montres connectées; IMEI; Coques et chargeurs | Smartphones and tablets; Smartwatches; IMEI; Cases and chargers | Simu janja na tableti; Saa janja; IMEI; Makava na chaja'),
  g('Informatique | Computers | Kompyuta', 'Un processeur, une mémoire, un clavier : trois prix. | A processor, a memory, a keyboard: three prices. | Kichakataji, kumbukumbu, kibodi: bei tatu.', 'Portables et fixes; Composants; Périphériques; Montage | Laptops and desktops; Components; Peripherals; Assembly | Kompyuta za mkononi na mezani; Vipengele; Vifaa vya ziada; Uunganishaji'),
  g('Image, son et jeu | Picture, sound and gaming | Picha, sauti na michezo', 'On l’écoute avant de l’acheter. | You listen before you buy. | Unasikiliza kabla ya kununua.', 'Téléviseurs; Enceintes; Consoles; Objets connectés | Televisions; Speakers; Consoles; Smart devices | Televisheni; Spika; Konsoli; Vifaa janja'),
  g('Énergie | Power | Nishati', 'Quand le courant s’en va, votre magasin sert encore. | When the power goes, your shop still serves. | Umeme ukikatika, duka lako bado lina faida.', 'Panneaux solaires; Batteries; Onduleurs; Régulateurs | Solar panels; Batteries; Inverters and UPS; Regulators | Paneli za jua; Betri; Inverta na UPS; Vidhibiti'),
  g('Boutique multi-technologies | Multi-tech shop | Duka la teknolojia nyingi', 'Le câble à deux pas du téléviseur. | The cable two steps from the television. | Waya hatua mbili kutoka televisheni.', 'Plusieurs univers; Accessoires; Petites réparations; Clientèle variée | Several worlds; Accessories; Small repairs; Varied customers | Aina nyingi; Vifaa vya ziada; Ukarabati mdogo; Wateja mbalimbali'),
  g('Revendeur agréé et réseau | Authorised reseller and network | Muuzaji aliyeidhinishwa na mtandao', 'La marque compte sur vos chiffres. | The brand relies on your figures. | Chapa inategemea takwimu zako.', 'Suivi par marque; Showroom; Objectifs; Plusieurs magasins | Tracking by brand; Showroom; Targets; Several stores | Ufuatiliaji kwa chapa; Chumba cha maonyesho; Malengo; Maduka kadhaa'),
];
export const PROFILES = [
  row('Petite boutique | Small shop | Duka dogo', 'Vendre, encaisser, retrouver une garantie | Sell, take payment, find a warranty | Kuuza, kupokea malipo, kupata dhamana'),
  row('Boutique de téléphones | Phone shop | Duka la simu', 'Savoir quel IMEI est parti chez qui | Know which IMEI went to whom | Kujua IMEI ipi ilienda kwa nani'),
  row('Magasin informatique | Computer store | Duka la kompyuta', 'Configurer sans se tromper de pièce | Configure without picking the wrong part | Kusanidi bila kukosea kipengele'),
  row('Magasin d’électronique | Electronics store | Duka la elektroniki', 'Exposer, expliquer, livrer, dépanner | Display, explain, deliver, fix | Kuonyesha, kueleza, kuleta, kurekebisha'),
  row('Revendeur agréé | Authorised reseller | Muuzaji aliyeidhinishwa', 'Rendre compte à la marque | Report to the brand | Kuripoti kwa chapa'),
  row('Réseau de magasins | Store network | Mtandao wa maduka', 'Trouver l’appareil dans la ville d’à côté | Find the device in the next town | Kupata kifaa mji jirani'),
];

export const IDENTITY = [
  g('Le modèle | The model | Modeli', 'Ce que dit la publicité. | What the advert says. | Kinachosemwa na tangazo.', 'Marque et génération; Référence fabricant; Fiche technique; Accessoires compatibles | Brand and generation; Manufacturer reference; Data sheet; Compatible accessories | Chapa na kizazi; Rejea ya mtengenezaji; Maelezo ya kiufundi; Vifaa vinavyolingana'),
  g('La configuration | The configuration | Usanidi', 'Ce que le client choisit. | What the customer chooses. | Anachochagua mteja.', 'Stockage et mémoire; Couleur; Clavier; Version régionale | Storage and memory; Colour; Keyboard; Regional version | Hifadhi na kumbukumbu; Rangi; Kibodi; Toleo la eneo'),
  g('L’appareil | The device | Kifaa', 'Celui-ci, et aucun autre. | This one, and no other. | Hiki, na si kingine.', 'Numéro de série; IMEI; État; Garantie; Historique | Serial number; IMEI; Condition; Warranty; History | Namba ya serial; IMEI; Hali; Dhamana; Historia'),
];
export const SPECS = [
  row('Smartphones et tablettes | Smartphones and tablets | Simu na tableti', 'Stockage, mémoire, écran, appareils photo, batterie, double SIM | Storage, memory, screen, cameras, battery, dual SIM | Hifadhi, kumbukumbu, skrini, kamera, betri, SIM mbili'),
  row('Ordinateurs | Computers | Kompyuta', 'Processeur, mémoire, stockage, carte graphique, écran, clavier | Processor, memory, storage, graphics, screen, keyboard | Kichakataji, kumbukumbu, hifadhi, kadi ya picha, skrini, kibodi'),
  row('Téléviseurs | Televisions | Televisheni', 'Taille, définition, technologie d’écran, connectique | Size, resolution, screen technology, connections | Ukubwa, ubora wa picha, teknolojia ya skrini, viunganishi'),
  row('Audio | Audio | Sauti', 'Puissance, autonomie, connexions, compatibilité | Power, battery life, connections, compatibility | Nguvu, muda wa betri, viunganishi, ulinganifu'),
  row('Énergie | Power | Nishati', 'Tension, capacité, puissance, connecteurs | Voltage, capacity, power, connectors | Volti, uwezo, nguvu, viunganishi'),
  row('Accessoires | Accessories | Vifaa vya ziada', 'Modèles compatibles, connecteur, longueur, couleur | Compatible models, connector, length, colour | Modeli zinazolingana, kiunganishi, urefu, rangi'),
];
export const STATUSES = [
  row('Disponible | Available | Kinapatikana', 'Vendable tout de suite | Ready to sell now | Kinaweza kuuzwa sasa'),
  row('Réservé | Reserved | Kimehifadhiwa', 'Promis à un client, avec une date | Promised to a customer, with a date | Kimeahidiwa mteja, kwa tarehe'),
  row('En réception | In receiving | Mapokezi', 'Numéro et état à contrôler | Number and condition to check | Namba na hali vinakaguliwa'),
  row('En transit | In transit | Njiani', 'Entre deux magasins | Between two stores | Kati ya maduka mawili'),
  row('Démonstration | Demonstration | Maonyesho', 'Exposé, manipulé, suivi | Displayed, handled, tracked | Kimewekwa wazi, kinafuatiliwa'),
  row('Bloqué | Blocked | Kimezuiwa', 'Une question reste ouverte | A question is still open | Kuna swali bado'),
  row('Défectueux | Faulty | Kina kasoro', 'Hors vente jusqu’à décision | Off sale until a decision | Hakiuzwi hadi uamuzi'),
  row('En réparation | In repair | Kwenye ukarabati', 'Chez le technicien | With the technician | Kwa fundi'),
  row('Retourné | Returned | Kimerudishwa', 'À contrôler avant tout reclassement | To check before any reclassification | Kikaguliwe kabla ya kupangwa upya'),
  row('En liquidation | Clearance | Kumalizwa', 'Dernier prix, seuil respecté | Final price, floor respected | Bei ya mwisho, ndani ya kikomo'),
];
export const LIFE = [
  step('Entrer | Arrive | Kuingia', 'Scanné, contrôlé, nommé. | Scanned, checked, named. | Huskaniwa, hukaguliwa, hupewa jina.'),
  step('Attendre | Wait | Kusubiri', 'Son âge est compté. | Its age is counted. | Umri wake huhesabiwa.'),
  step('Se montrer | Be shown | Kuonyeshwa', 'Peut-être en vitrine. | Perhaps in the window. | Huenda dirishani.'),
  step('Partir | Leave | Kuondoka', 'Avec une date et un client. | With a date and a customer. | Kwa tarehe na mteja.'),
  step('Revenir | Come back | Kurudi', 'Un jour, pour un écran. | One day, for a screen. | Siku moja, kwa skrini.'),
  step('Repartir | Leave again | Kuondoka tena', 'Son histoire continue. | Its story goes on. | Historia yake inaendelea.'),
];

export const COVER = [
  g('Garantie constructeur | Manufacturer warranty | Dhamana ya mtengenezaji', 'La promesse de la marque. | The brand’s promise. | Ahadi ya chapa.', 'Durée; Conditions; Références; Prise en charge | Term; Conditions; References; Handling | Muda; Masharti; Rejea; Ushughulikiaji'),
  g('Garantie du magasin | Shop warranty | Dhamana ya duka', 'La vôtre, écrite noir sur blanc. | Yours, in black and white. | Yako, imeandikwa wazi.', 'Durée; Exclusions; Pièces; Main-d’œuvre | Term; Exclusions; Parts; Labour | Muda; Visivyojumuishwa; Vipuri; Kazi'),
  g('Extension et protection | Extension and protection | Nyongeza na ulinzi', 'Un service que l’on vend avec honnêteté. | A service sold honestly. | Huduma inayouzwa kwa uaminifu.', 'Début et fin; Contrat; Renouvellement; Demandes | Start and end; Contract; Renewal; Claims | Mwanzo na mwisho; Mkataba; Kuhuisha; Madai'),
];
export const REPAIR = [
  step('Accueillir | Welcome | Pokea', 'Écouter la panne, sans jargon. | Listen to the fault, no jargon. | Sikiliza tatizo, bila lugha ngumu.', 'Accueil | Front desk | Mapokezi'),
  step('Reconnaître | Recognise | Tambua', 'Scan du numéro, tout apparaît. | Scan the number, everything appears. | Skani namba, yote huonekana.', 'Okapi | Okapi | Okapi'),
  step('Vérifier la couverture | Check the cover | Kagua dhamana', 'Sous garantie, ou pas. | Under warranty, or not. | Ndani ya dhamana, au la.', 'Okapi | Okapi | Okapi'),
  step('Photographier | Photograph | Piga picha', 'L’état à l’arrivée. | Condition on arrival. | Hali wakati wa kufika.', 'Accueil | Front desk | Mapokezi'),
  step('Diagnostiquer | Diagnose | Chunguza', 'La vraie cause. | The real cause. | Chanzo halisi.', 'Technicien | Technician | Fundi'),
  step('Proposer un devis | Offer a quote | Toa makadirio', 'Hors garantie, rien sans accord. | Out of warranty, nothing without consent. | Nje ya dhamana, hakuna bila idhini.', 'Client | Customer | Mteja'),
  step('Commander la pièce | Order the part | Agiza kipuri', 'Le client connaît le délai. | The customer knows the wait. | Mteja anajua muda.', 'Atelier | Workshop | Karakana'),
  step('Réparer | Repair | Rekebisha', 'Pièce, temps, geste notés. | Part, time, action noted. | Kipuri, muda, hatua huandikwa.', 'Technicien | Technician | Fundi'),
  step('Tester | Test | Jaribu', 'Par quelqu’un d’autre, si possible. | By someone else, if possible. | Na mtu mwingine, ikiwezekana.', 'Contrôle | Check | Ukaguzi'),
  step('Rendre | Return | Rudisha', 'Signature, conseil, suivi. | Signature, advice, follow-up. | Saini, ushauri, ufuatiliaji.', 'Accueil | Front desk | Mapokezi'),
];
export const FAULTY = [
  row('En attente de diagnostic | Awaiting diagnosis | Inasubiri uchunguzi', 'Une date et un technicien | A date and a technician | Tarehe na fundi'),
  row('En attente de pièce | Awaiting a part | Inasubiri kipuri', 'La commande liée et le délai | The linked order and lead time | Oda na muda wake'),
  row('En attente d’accord | Awaiting consent | Inasubiri idhini', 'Le devis envoyé et sa relance | The quote sent and its reminder | Makadirio na kikumbusho'),
  row('Retour fournisseur | Supplier return | Kurudishwa kwa msambazaji', 'L’envoi, la preuve, l’avoir attendu | The shipment, the proof, the expected credit | Usafirishaji, ushahidi, mkopo'),
  row('Irréparable | Beyond repair | Hakirekebishiki', 'Le motif et la solution proposée | The reason and the solution offered | Sababu na suluhisho'),
  row('Non récupéré | Not collected | Hakijachukuliwa', 'Les rappels déjà faits | Reminders already sent | Vikumbusho vilivyotumwa'),
];

export const FAMILIES = [
  { id: 'catalogue', title: 'Le catalogue | The catalogue | Orodha', lead: 'Précis comme une fiche technique, simple comme une étiquette. | Precise as a data sheet, simple as a label. | Sahihi kama maelezo ya kiufundi, rahisi kama lebo.', groups: [
    g('Modèles et variantes | Models and variants | Modeli na aina', 'Le bon clavier, la bonne capacité, du premier coup. | The right keyboard and capacity, first time. | Kibodi na uwezo sahihi, mara ya kwanza.', 'Marques et générations; Configurations; Codes et références; Images et documents | Brands and generations; Configurations; Codes and references; Images and documents | Chapa na vizazi; Usanidi; Misimbo na rejea; Picha na nyaraka'),
    g('Packs et accessoires | Bundles and accessories | Pakiti na vifaa vya ziada', 'Personne n’aime rentrer sans le bon câble. | Nobody likes going home without the right cable. | Hakuna anayependa kurudi bila waya sahihi.', 'Compatibilité; Packs; Suggestions; Prix d’ensemble | Compatibility; Bundles; Suggestions; Package price | Ulinganifu; Pakiti; Mapendekezo; Bei ya pamoja'),
    g('Prix et marges | Prices and margins | Bei na faida', 'La remise s’arrête là où la perte commence. | The discount stops where the loss begins. | Punguzo huishia hasara inapoanza.', 'Prix par magasin et canal; Seuils; Démarques; Liquidation | Prices by store and channel; Floors; Markdowns; Clearance | Bei kwa duka na njia; Vikomo; Punguzo; Kumaliza'),
  ] },
  { id: 'stock', title: 'Achats et stock | Purchasing and stock | Ununuzi na hifadhi', lead: 'Un appareil qui dort perd de la valeur chaque nuit. | A sleeping device loses value every night. | Kifaa kilicholala hupoteza thamani kila usiku.', groups: [
    g('Fournisseurs | Suppliers | Wasambazaji', 'L’offre la moins chère n’est pas toujours celle qui arrive. | The cheapest offer isn’t always the one that arrives. | Ofa ya bei nafuu si daima inayofika.', 'Offres comparées; Commandes; Écarts; Retours et avoirs | Compared offers; Orders; Differences; Returns and credits | Ofa kulinganishwa; Oda; Tofauti; Marejesho na mikopo'),
    g('Importation | Imports | Uagizaji', 'Le vrai prix, taux de change et douane compris. | The true price, exchange rate and customs included. | Bei halisi, pamoja na sarafu na forodha.', 'Devises; Transport et assurance; Droits et taxes; Coût par appareil | Currencies; Transport and insurance; Duties and taxes; Cost per device | Sarafu; Usafiri na bima; Ushuru na kodi; Gharama kwa kifaa'),
    g('Stock par appareil | Stock by device | Hifadhi kwa kifaa', 'Trois en stock ? Lesquels, où, et depuis quand. | Three in stock? Which ones, where, since when. | Vitatu stoo? Vipi, wapi, tangu lini.', 'Magasins et emplacements; Statuts; Transferts; Inventaires par scan | Stores and locations; Statuses; Transfers; Scanned counts | Maduka na maeneo; Hali; Uhamisho; Hesabu kwa skani'),
    g('Showroom | Showroom | Chumba cha maonyesho', 'L’appareil d’exposition a une vie à part. | The display device has a life of its own. | Kifaa cha maonyesho kina maisha yake.', 'Affectation; État et accessoires; Contrôles; Vente déclassée | Assignment; Condition and accessories; Checks; Downgraded sale | Ugawaji; Hali na vifaa; Ukaguzi; Kuuzwa kwa punguzo'),
  ] },
  { id: 'vente', title: 'La vente | Selling | Mauzo', lead: 'Conseiller d’abord, encaisser ensuite. | Advise first, take payment next. | Shauri kwanza, pokea malipo baadaye.', groups: [
    g('Comptoir | Counter | Kaunta', 'Le numéro de série passe sur la facture sans être recopié. | The serial number reaches the invoice without retyping. | Namba ya serial huingia kwenye ankara bila kuandikwa.', 'Devis; Acomptes et soldes; Paiements multiples; Services associés | Quotes; Deposits and balances; Multiple payments; Related services | Makadirio; Amana na salio; Malipo mengi; Huduma'),
    g('En ligne | Online | Mtandaoni', 'Voir le stock réel avant de se déplacer. | See real stock before travelling. | Kuona hifadhi halisi kabla ya safari.', 'Disponibilité par magasin; Réservation; Retrait; Livraison et retours | Availability by store; Reservation; Pick-up; Delivery and returns | Upatikanaji kwa duka; Kuhifadhi; Kuchukua; Kuleta na kurudisha'),
    g('Clients | Customers | Wateja', 'Le téléphone acheté il y a deux ans mérite un message utile. | The phone bought two years ago deserves a useful message. | Simu iliyonunuliwa miaka miwili iliyopita inastahili ujumbe wenye manufaa.', 'Appareils possédés; Garanties; Fidélité; Renouvellement | Devices owned; Warranties; Loyalty; Renewal | Vifaa alivyo navyo; Dhamana; Uaminifu; Kubadilisha'),
  ] },
  { id: 'controle', title: 'Le contrôle | Control | Udhibiti', lead: 'De petits objets, de grandes valeurs. | Small objects, high values. | Vitu vidogo, thamani kubwa.', groups: [
    g('Finance | Finance | Fedha', 'La marge vraie, garantie et change compris. | True margin, warranty and exchange included. | Faida halisi, pamoja na dhamana na sarafu.', 'Caisses; Créances; Marge par appareil et marque; Commissions | Tills; Receivables; Margin by device and brand; Commissions | Kaunta; Madai; Faida kwa kifaa na chapa; Kamisheni'),
    g('Équipes | Teams | Timu', 'Un bon vendeur ne vend pas seulement le plus cher. | A good seller doesn’t only sell the dearest. | Muuzaji mzuri hauzi ghali tu.', 'Objectifs; Accessoires; Horaires; Ouverture et fermeture | Targets; Accessories; Schedules; Opening and closing | Malengo; Vifaa; Ratiba; Kufungua na kufunga'),
    g('Audit et risques | Audit and risk | Ukaguzi na hatari', 'Un numéro inconnu ne passe pas inaperçu. | An unknown number does not slip by. | Namba isiyojulikana haipiti bila kuonekana.', 'Doubles ventes; Retours suspects; Remises inhabituelles; Journal complet | Double sales; Suspicious returns; Unusual discounts; Full log | Kuuzwa mara mbili; Marejesho ya shaka; Punguzo zisizo za kawaida; Kumbukumbu kamili'),
  ] },
];

export const SUPPLY = [
  step('Lire la demande | Read demand | Soma mahitaji', 'Par modèle et configuration. | By model and configuration. | Kwa modeli na usanidi.'),
  step('Comparer | Compare | Linganisha', 'Prix rendu, délai, sérieux. | Landed price, delay, reliability. | Bei kamili, muda, uaminifu.'),
  step('Commander | Order | Agiza', 'La bonne version régionale. | The right regional version. | Toleo sahihi la eneo.'),
  step('Suivre | Track | Fuatilia', 'Expédition, transit, douane. | Shipment, transit, customs. | Usafirishaji, njiani, forodha.'),
  step('Ouvrir et compter | Open and count | Fungua na hesabu', 'Carton par carton. | Box by box. | Boksi kwa boksi.'),
  step('Scanner chaque appareil | Scan each device | Skani kila kifaa', 'Série ou IMEI. | Serial or IMEI. | Serial au IMEI.'),
  step('Isoler les doutes | Isolate doubts | Tenga yenye shaka', 'Un numéro inattendu attend. | An unexpected number waits. | Namba isiyotarajiwa husubiri.'),
  step('Répartir les frais | Spread the costs | Gawa gharama', 'Chaque appareil porte sa part. | Every device carries its share. | Kila kifaa hubeba sehemu yake.'),
  step('Mettre en vente | Put on sale | Weka sokoni', 'Prix, étiquette, vitrine. | Price, label, window. | Bei, lebo, dirisha.'),
];
export const SALE = [
  step('Écouter l’usage | Listen to the use | Sikiliza matumizi', 'Photos, travail ou études ? | Photos, work or studies? | Picha, kazi au masomo?'),
  step('Comparer | Compare | Linganisha', 'Deux modèles, pas dix. | Two models, not ten. | Modeli mbili, si kumi.'),
  step('Choisir la version | Choose the version | Chagua toleo', 'Capacité et couleur. | Capacity and colour. | Uwezo na rangi.'),
  step('Scanner l’appareil | Scan the device | Skani kifaa', 'Celui que l’on remet. | The one being handed over. | Kinachokabidhiwa.'),
  step('Ouvrir ensemble | Open together | Fungua pamoja', 'État et accessoires vus par le client. | Condition and accessories seen by the customer. | Hali na vifaa huonwa na mteja.'),
  step('Proposer l’utile | Offer what helps | Pendekeza chenye manufaa', 'Une protection, un chargeur. | A cover, a charger. | Kava, chaja.'),
  step('Encaisser | Take payment | Pokea malipo', 'En une ou plusieurs fois. | In one or several payments. | Mara moja au kadhaa.'),
  step('Activer la garantie | Start the warranty | Anzisha dhamana', 'À la bonne date. | On the right date. | Kwa tarehe sahihi.'),
  step('Remettre la preuve | Hand over the proof | Toa uthibitisho', 'Facture et numéro, ensemble. | Invoice and number together. | Ankara na namba pamoja.'),
];
export const RESERVE = [
  step('Choisir | Choose | Chagua', 'Un modèle, ou cet appareil précis. | A model, or this exact device. | Modeli, au kifaa hiki hasa.'),
  step('Vérifier | Check | Kagua', 'Ici, ou dans un autre magasin. | Here, or in another store. | Hapa, au duka lingine.'),
  step('Fixer le délai | Set the time limit | Weka muda', 'Le client le connaît. | The customer knows it. | Mteja anaujua.'),
  step('Prendre l’acompte | Take the deposit | Pokea amana', 'Si votre règle le prévoit. | If your rule requires it. | Kanuni yako ikitaka.'),
  step('Rappeler | Remind | Kumbusha', 'Avant l’expiration. | Before it expires. | Kabla ya kuisha.'),
  step('Vendre ou libérer | Sell or release | Uza au achilia', 'Jamais oublié au fond d’un tiroir. | Never forgotten in a drawer. | Hakisahauliki kwenye droo.'),
];
export const CONFIGURE = [
  step('Partir du besoin | Start from the need | Anza na hitaji', 'Bureau, montage vidéo, jeu. | Office, video editing, gaming. | Ofisi, video, michezo.'),
  step('Choisir les pièces | Choose the parts | Chagua vipengele', 'Une à une. | One by one. | Kimoja kimoja.'),
  step('Contrôler l’accord | Check the match | Kagua ulinganifu', 'Selon les règles enregistrées. | By the recorded rules. | Kwa kanuni zilizohifadhiwa.'),
  step('Valider le devis | Approve the quote | Idhinisha makadirio', 'Pièces et montage. | Parts and assembly. | Vipengele na uunganishaji.'),
  step('Réserver | Reserve | Tenga', 'Rien ne part ailleurs. | Nothing goes elsewhere. | Hakuna kinachoenda kwingine.'),
  step('Assembler | Assemble | Unganisha', 'Chaque pièce garde son numéro. | Each part keeps its number. | Kila kipengele hubaki na namba.'),
  step('Tester et remettre | Test and hand over | Jaribu na kabidhi', 'Une machine, une identité. | One machine, one identity. | Mashine moja, utambulisho mmoja.'),
];
export const EXCEPTIONS = [
  row('Remise exceptionnelle | Exceptional discount | Punguzo la kipekee', 'Elle dépend de la limite du vendeur, puis d’un responsable. | It depends on the seller’s limit, then a manager. | Hutegemea kikomo cha muuzaji, kisha msimamizi.'),
  row('Vente sous le seuil de marge | Sale below margin floor | Kuuza chini ya kikomo', 'Une personne habilitée valide, ou la vente attend. | An authorised person approves, or the sale waits. | Mtu mwenye mamlaka huidhinisha, au mauzo husubiri.'),
  row('Annulation | Cancellation | Kughairi', 'Motif, auteur et heure restent au journal. | Reason, author and time stay in the log. | Sababu, mhusika na saa hubaki.'),
  row('Appareil rapporté | Returned device | Kifaa kilichorudishwa', 'Le numéro et les accessoires sont comparés à la vente. | Number and accessories are compared with the sale. | Namba na vifaa hulinganishwa na mauzo.'),
  row('Numéro déjà vendu | Number already sold | Namba imeshauzwa', 'L’opération est arrêtée, l’historique ouvert. | The operation is stopped, the history opened. | Shughuli husimamishwa, historia hufunguliwa.'),
  row('Écart d’inventaire | Count difference | Tofauti ya hesabu', 'On cherche un appareil précis, pas un chiffre. | You look for a specific device, not a figure. | Unatafuta kifaa hasa, si takwimu.'),
  row('Changement de numéro | Number change | Kubadilisha namba', 'Réservé à une personne habilitée, ancien numéro conservé. | Reserved for an authorised person, old number kept. | Kwa mwenye mamlaka tu, namba ya zamani hubaki.'),
  row('Remplacement sous garantie | Warranty replacement | Kubadilishiwa kwa dhamana', 'Les deux appareils restent liés au même client. | Both devices stay linked to the same customer. | Vifaa vyote hubaki kwa mteja yuleyule.'),
  row('Remboursement | Refund | Kurejesha fedha', 'Après contrôle physique et documentaire. | After physical and document checks. | Baada ya ukaguzi wa kifaa na nyaraka.'),
];
export const DASHBOARDS = [
  g('Direction | Management | Uongozi', 'La valeur en vitrine, et celle qui s’évapore. | The value on display, and the value evaporating. | Thamani dirishani, na inayopotea.', 'Ventes nettes; Marge; Valeur du stock; Coût des garanties | Net sales; Margin; Stock value; Warranty cost | Mauzo halisi; Faida; Thamani ya hifadhi; Gharama za dhamana'),
  g('Ventes | Sales | Mauzo', 'Par marque, modèle et vendeur. | By brand, model and seller. | Kwa chapa, modeli na muuzaji.', 'Panier; Accessoires; Remises; Annulations | Basket; Accessories; Discounts; Cancellations | Kikapu; Vifaa; Punguzo; Kughairi'),
  g('Stock | Stock | Hifadhi', 'Jeune, mûr ou trop vieux. | Young, mature or too old. | Mpya, wastani au ya zamani sana.', 'Ancienneté; Couverture; Dormant; Démonstration | Age; Coverage; Dead stock; Demonstration | Umri; Muda; Iliyolala; Maonyesho'),
  g('Produits et marques | Products and brands | Bidhaa na chapa', 'La nouvelle génération pousse l’ancienne. | The new generation pushes the old. | Kizazi kipya husukuma cha zamani.', 'Meilleurs modèles; Déclin; Configurations; Retours par modèle | Best models; Decline; Configurations; Returns by model | Modeli bora; Kushuka; Usanidi; Marejesho kwa modeli'),
  g('Service après-vente | After-sales service | Huduma baada ya mauzo', 'Qui attend, depuis combien de temps. | Who is waiting, and for how long. | Nani anasubiri, kwa muda gani.', 'Réparations en cours; Délais; Récidives; Non récupérés | Open repairs; Turnaround; Repeat faults; Uncollected | Ukarabati unaoendelea; Muda; Kurudia; Havijachukuliwa'),
  g('Achats | Purchasing | Ununuzi', 'Ce que coûte vraiment une bonne affaire. | What a good deal really costs. | Gharama halisi ya ununuzi mzuri.', 'Commandes; Retards; Évolution des coûts; Dépendance aux marques | Orders; Delays; Cost trends; Brand dependency | Oda; Ucheleweshaji; Mwelekeo wa gharama; Utegemezi wa chapa'),
];
export const KPIS = [
  KPI.revenue, KPI.margin, KPI.basket, KPI.turnover,
  row('Ancienneté du stock | Inventory age | Umri wa hifadhi', 'Repérer ce qui vieillit avant qu’il soit trop tard | Spot what is ageing before it is too late | Kutambua kinachozeeka mapema'),
  row('Taux d’écoulement | Sell-through rate | Kasi ya kuuzika', 'Comparer ce qui entre et ce qui sort | Compare what comes in and goes out | Kulinganisha kinachoingia na kutoka'),
  row('Accessoires par vente | Attach rate | Vifaa kwa mauzo', 'Mesurer la qualité du conseil | Measure the quality of advice | Kupima ubora wa ushauri'),
  row('Taux de retour | Return rate | Kiwango cha marejesho', 'Reconnaître un modèle qui déçoit | Recognise a model that disappoints | Kutambua modeli isiyoridhisha'),
  row('Délai de réparation | Repair turnaround | Muda wa ukarabati', 'Rendre plus vite, prévenir mieux | Return sooner, keep people informed | Kurudisha haraka, kujulisha vizuri'),
  row('Coût des garanties | Warranty cost | Gharama za dhamana', 'Savoir ce que coûte une promesse | Know what a promise costs | Kujua gharama ya ahadi'),
  row('Stock dormant | Dead stock | Hifadhi iliyolala', 'Libérer l’argent immobilisé | Free up tied capital | Kuachilia fedha zilizofungwa'),
  row('Marge par marque | Margin by brand | Faida kwa chapa', 'Négocier avec des faits | Negotiate with facts | Kujadiliana kwa ushahidi'),
];
export const ROLES = [
  g('Propriétaire et direction | Owner and management | Mmiliki na uongozi', 'La valeur du stock chaque matin. | Stock value every morning. | Thamani ya hifadhi kila asubuhi.', 'Marges; Vieillissement; Magasins; Risques | Margins; Ageing; Stores; Risks | Faida; Kuzeeka; Maduka; Hatari'),
  g('Responsable de magasin | Store manager | Msimamizi wa duka', 'La vitrine, l’équipe, les validations. | The window, the team, the approvals. | Dirisha, timu, idhini.', 'Objectifs; Remises; Réservations; Fermeture | Targets; Discounts; Reservations; Closing | Malengo; Punguzo; Uhifadhi; Kufunga'),
  g('Conseiller de vente | Sales adviser | Mshauri wa mauzo', 'Répondre sans aller chercher dans la réserve. | Answer without going to the storeroom. | Kujibu bila kwenda stoo.', 'Comparaisons; Stock réel; Devis; Accessoires | Comparisons; Real stock; Quotes; Accessories | Ulinganisho; Hifadhi halisi; Makadirio; Vifaa'),
  g('Caissier | Cashier | Mhudumu wa kaunta', 'Un scan, le bon appareil, la bonne facture. | One scan, the right device, the right invoice. | Skani moja, kifaa sahihi, ankara sahihi.', 'Série; Paiements; Acomptes; Remboursements | Serial; Payments; Deposits; Refunds | Serial; Malipo; Amana; Kurejesha'),
  g('Magasinier | Stock keeper | Mtunza stoo', 'Chaque boîte a un nom. | Every box has a name. | Kila boksi lina jina.', 'Réception; Scan; Transferts; Inventaires | Receiving; Scan; Transfers; Counts | Mapokezi; Skani; Uhamisho; Hesabu'),
  g('Acheteur | Buyer | Mnunuzi', 'Acheter la bonne génération, pas la dernière affaire. | Buy the right generation, not the latest bargain. | Nunua kizazi sahihi, si ofa ya mwisho.', 'Prévisions; Coût rendu; Fournisseurs; Fins de série | Forecasts; Landed cost; Suppliers; End of line | Utabiri; Gharama kamili; Wasambazaji; Mwisho wa toleo'),
  g('Technicien | Technician | Fundi', 'Un établi propre, un dossier complet. | A clean bench, a complete file. | Meza safi, faili kamili.', 'Diagnostic; Pièces; Photos; Tests | Diagnosis; Parts; Photos; Tests | Uchunguzi; Vipuri; Picha; Majaribio'),
  g('Responsable après-vente | After-sales manager | Msimamizi wa huduma', 'Aucun client ne doit rappeler deux fois. | No customer should have to call twice. | Mteja asilazimike kupiga simu mara mbili.', 'Délais; Garanties; Fournisseurs; Satisfaction | Turnaround; Warranties; Suppliers; Satisfaction | Muda; Dhamana; Wasambazaji; Kuridhika'),
];
export const APPLICATIONS = [
  e('Espace central | Central workspace | Eneo kuu', same('Okapi Electronics Web'), 'Catalogue, achats, stock et finance. | Catalogue, purchasing, stock and finance. | Orodha, ununuzi, hifadhi na fedha.', 'Modèles; Fournisseurs; Numéros de série; Prix; Rapports | Models; Suppliers; Serial numbers; Prices; Reports | Modeli; Wasambazaji; Namba za serial; Bei; Ripoti'),
  APP.pos('La caisse qui reconnaît chaque appareil. | The till that recognises every device. | Kaunta inayotambua kila kifaa.', 'Scan série et IMEI; Packs; Acomptes; Retours | Serial and IMEI scan; Bundles; Deposits; Returns | Skani ya serial na IMEI; Pakiti; Amana; Marejesho'),
  APP.operations('Réceptions, transferts et showroom. | Receiving, transfers and showroom. | Mapokezi, uhamisho na maonyesho.', 'Tâches; Contrôles; Inventaires; Anomalies | Tasks; Checks; Counts; Anomalies | Kazi; Ukaguzi; Hesabu; Kasoro'),
  e('Atelier | Workshop | Karakana', same('Okapi Electronics Service Management'), 'Du dépôt à la restitution. | From drop-off to return. | Kutoka kupokelewa hadi kurudishwa.', 'Demandes; Diagnostics; Devis; Pièces; Délais | Requests; Diagnoses; Quotes; Parts; Turnaround | Maombi; Uchunguzi; Makadirio; Vipuri; Muda'),
  e('Vente en ligne et clients | Online sales and customers | Mauzo mtandaoni na wateja', same('Okapi Commerce & Customer Portal'), 'Acheter, suivre, retrouver sa garantie. | Buy, track, find your warranty. | Nunua, fuatilia, pata dhamana.', 'Catalogue; Réservations; Commandes; Garanties; Demandes | Catalogue; Reservations; Orders; Warranties; Requests | Orodha; Uhifadhi; Oda; Dhamana; Maombi'),
  e('Analyse | Analysis | Uchambuzi', same('Okapi Intelligence'), 'Voir vieillir un modèle avant le marché. | See a model ageing before the market does. | Kuona modeli ikizeeka kabla ya soko.', 'Demande; Obsolescence; Marges; Pannes | Demand; Obsolescence; Margins; Faults | Mahitaji; Kupitwa na wakati; Faida; Hitilafu'),
  APP.desktop('Pour les longs catalogues et les gros arrivages. | For long catalogues and large arrivals. | Kwa orodha ndefu na mizigo mikubwa.', 'Import de fiches; Étiquettes; Documents; Rapports | Data sheet import; Labels; Documents; Reports | Kuingiza maelezo; Lebo; Nyaraka; Ripoti'),
];
export const MOBILE = [
  g(same('Okapi Electronics Mobile'), 'Le magasin dans la poche du responsable. | The store in the manager’s pocket. | Duka mfukoni mwa msimamizi.', 'Ventes; Stock; Garanties; Alertes | Sales; Stock; Warranties; Alerts | Mauzo; Hifadhi; Dhamana; Tahadhari'),
  g(same('Okapi Stock Mobile'), 'Vingt boîtes scannées avant le café. | Twenty boxes scanned before coffee. | Maboksi ishirini kabla ya kahawa.', 'Série et IMEI; Réception; Transferts; Inventaires | Serial and IMEI; Receiving; Transfers; Counts | Serial na IMEI; Mapokezi; Uhamisho; Hesabu'),
  g(same('Okapi Sales Mobile'), 'Comparer deux modèles à côté du client. | Compare two models beside the customer. | Linganisha modeli mbili kando ya mteja.', 'Fiches; Comparaison; Réservation; Accessoires | Data sheets; Comparison; Reservation; Accessories | Maelezo; Ulinganisho; Kuhifadhi; Vifaa'),
  g(same('Okapi Service Mobile'), 'L’établi, avec tout le dossier. | The bench, with the whole file. | Meza ya kazi, na faili lote.', 'Diagnostic; Photos; Pièces; Restitution | Diagnosis; Photos; Parts; Return | Uchunguzi; Picha; Vipuri; Kurudisha'),
  g(same('Okapi Management Mobile'), 'Le réseau en une minute. | The network in a minute. | Mtandao kwa dakika moja.', 'Magasins; Marges; Stock dormant; Validations | Stores; Margins; Dead stock; Approvals | Maduka; Faida; Hifadhi iliyolala; Idhini'),
  g(same('Okapi Customer Mobile'), 'Toutes ses garanties, sans fouiller les tiroirs. | All their warranties, no drawers to search. | Dhamana zote, bila kupekua droo.', 'Achats; Garanties; Réparations; Fidélité | Purchases; Warranties; Repairs; Loyalty | Manunuzi; Dhamana; Ukarabati; Uaminifu'),
];
export const INTELLIGENCE = [
  g('Demande | Demand | Mahitaji', 'La rentrée veut des portables, décembre des consoles. | Back-to-school wants laptops, December consoles. | Shule hutaka kompyuta, Desemba konsoli.', 'Modèle et configuration; Saison; Magasin; Gamme de prix | Model and configuration; Season; Store; Price range | Modeli na usanidi; Msimu; Duka; Kiwango cha bei'),
  g('Obsolescence | Obsolescence | Kupitwa na wakati', 'Vendre l’ancien pendant qu’on le désire encore. | Sell the old while it is still wanted. | Uza cha zamani kikiwa bado kinapendwa.', 'Âge du stock; Vitesse; Nouvelle génération; Marge restante | Stock age; Speed; New generation; Remaining margin | Umri; Kasi; Kizazi kipya; Faida iliyobaki'),
  g('Réassort | Replenishment | Kujaza', 'Deux de plus en noir, aucun en rose. | Two more in black, none in pink. | Viwili zaidi vyeusi, hakuna vya waridi.', 'Vitesse d’écoulement; Délais; Commandes en cours; Trésorerie | Sell-through speed; Lead times; Open orders; Cash | Kasi; Muda; Oda zilizopo; Fedha'),
  g('Marge | Margin | Faida', 'La remise qui fait vendre, et celle qui coûte. | The discount that sells, and the one that costs. | Punguzo linalouza, na linalogharimu.', 'Marge par modèle; Simulation; Ventes croisées; Liquidation | Margin by model; Simulation; Cross-selling; Clearance | Faida kwa modeli; Majaribio; Mauzo ya ziada; Kumaliza'),
  g('Garantie et pannes | Warranty and faults | Dhamana na hitilafu', 'La même charnière, pour la cinquième fois. | The same hinge, for the fifth time. | Bawaba ileile, kwa mara ya tano.', 'Pannes récurrentes; Modèles fragiles; Coûts; Fournisseurs | Recurring faults; Fragile models; Costs; Suppliers | Hitilafu za kujirudia; Modeli dhaifu; Gharama; Wasambazaji'),
  g('Clients | Customers | Wateja', 'Proposer au bon moment, ou se taire. | Offer at the right time, or say nothing. | Pendekeza kwa wakati, au nyamaza.', 'Renouvellement; Accessoires; Fidélité; Inactivité | Renewal; Accessories; Loyalty; Inactivity | Kubadilisha; Vifaa; Uaminifu; Kutonunua'),
  g('Direction | Management | Uongozi', 'Une question posée simplement suffit. | A plain question is enough. | Swali la kawaida linatosha.', 'Résultats; Risques; Écarts; Opportunités | Results; Risks; Gaps; Opportunities | Matokeo; Hatari; Tofauti; Fursa'),
];
export const COPILOT = [
  group('Avant d’acheter | Before buying | Kabla ya kununua', 'Quels modèles devons-nous réapprovisionner ?; Quel fournisseur livre le mieux ?; Cette génération sera-t-elle bientôt remplacée ? | Which models should we restock?; Which supplier delivers best?; Will this generation soon be replaced? | Modeli zipi tujaze?; Msambazaji gani analeta vizuri?; Je, kizazi hiki kitabadilishwa karibuni?'),
  group('Avant de baisser un prix | Before cutting a price | Kabla ya kupunguza bei', 'Quels appareils deviennent difficiles à vendre ?; Quelle marge restera-t-il ?; Où le transférer plutôt que le solder ? | Which devices are becoming hard to sell?; What margin will be left?; Where could it go instead of clearance? | Vifaa vipi vinakuwa vigumu kuuza?; Faida gani itabaki?; Kihamishwe wapi badala ya kupunguza?'),
  group('Au service après-vente | In after-sales | Kwenye huduma', 'Quels modèles reviennent le plus ?; Quelles réparations dépassent leur délai ?; Qui n’a pas récupéré son appareil ? | Which models come back most?; Which repairs are overdue?; Who hasn’t collected their device? | Modeli zipi hurudi zaidi?; Ukarabati upi umechelewa?; Nani hajachukua kifaa chake?'),
];
export const RULES = [
  row('Stock sous le seuil | Stock below threshold | Hifadhi chini ya kiwango', 'Un réassort est proposé | A restock is suggested | Kujaza hupendekezwa'),
  row('Appareil vendu | Device sold | Kifaa kimeuzwa', 'Son numéro est lié au client | Its number is linked to the customer | Namba yake huunganishwa na mteja'),
  row('Vente validée | Sale confirmed | Mauzo yamethibitishwa', 'La garantie commence | The warranty starts | Dhamana huanza'),
  row('Réservation expirée | Reservation expired | Uhifadhi umeisha', 'L’appareil revient en vente | The device goes back on sale | Kifaa hurudi sokoni'),
  row('Numéro en double | Duplicate number | Namba mbili sawa', 'L’enregistrement est bloqué | The record is blocked | Usajili huzuiwa'),
  row('Nouvelle génération annoncée | New generation recorded | Kizazi kipya kimesajiliwa', 'Les anciens stocks sont signalés | Older stock is flagged | Hifadhi ya zamani huonyeshwa'),
  row('Remise au-dessus de la limite | Discount above limit | Punguzo juu ya kikomo', 'Un responsable est sollicité | A manager is asked | Msimamizi huulizwa'),
  row('Diagnostic terminé | Diagnosis complete | Uchunguzi umekamilika', 'Le client reçoit le devis | The customer gets the quote | Mteja hupokea makadirio'),
  row('Pièce arrivée | Part arrived | Kipuri kimefika', 'Le technicien reprend la réparation | The technician resumes the repair | Fundi huendelea'),
  row('Réparation terminée | Repair complete | Ukarabati umekamilika', 'Le client est invité à passer | The customer is invited in | Mteja hualikwa'),
  row('Appareil non récupéré | Uncollected device | Kifaa hakijachukuliwa', 'Un rappel courtois est envoyé | A courteous reminder is sent | Kikumbusho cha heshima hutumwa'),
  row('Fin de garantie proche | Warranty ending soon | Dhamana inakaribia kuisha', 'Le client peut être informé | The customer can be told | Mteja anaweza kujulishwa'),
];
export const OFFERS = [
  e('Petite boutique | Small shop | Duka dogo', same('Okapi Electronics Retail Lite'), 'Chaque appareil a son numéro, dès le premier jour. | Every device has its number, from day one. | Kila kifaa na namba yake, tangu siku ya kwanza.', 'Catalogue et variantes; Stock; Ventes et caisse; Numéros de série; Garanties essentielles | Catalogue and variants; Stock; Sales and till; Serial numbers; Essential warranties | Orodha na aina; Hifadhi; Mauzo na kaunta; Namba za serial; Dhamana muhimu'),
  e('Magasin spécialisé | Specialist store | Duka maalumu', same('Okapi Electronics Retail Professional'), 'Le conseil, l’atelier et les marges, au complet. | Advice, workshop and margins, complete. | Ushauri, karakana na faida, kamili.', 'Atelier et réparations; Coût rendu; Packs; Réservations et devis; Fidélité | Workshop and repairs; Landed cost; Bundles; Reservations and quotes; Loyalty | Karakana na ukarabati; Gharama kamili; Pakiti; Uhifadhi na makadirio; Uaminifu'),
  e('Plusieurs magasins | Several stores | Maduka kadhaa', same('Okapi Electronics Retail Business / Advanced'), 'Trouver le dernier exemplaire, où qu’il soit. | Find the last unit, wherever it is. | Pata cha mwisho, popote kilipo.', 'Multi-magasins; Vente en ligne; Showroom; Achats centralisés; Intelligence avancée | Multi-store; Online sales; Showroom; Central purchasing; Advanced intelligence | Maduka mengi; Mauzo mtandaoni; Maonyesho; Ununuzi wa pamoja; Intelligence ya juu'),
  e('Réseaux et marques | Networks and brands | Mitandao na chapa', same('Okapi Electronics Retail Enterprise'), 'Une gouvernance à la hauteur de la valeur transportée. | Governance to match the value being moved. | Utawala unaolingana na thamani.', 'Réseaux nationaux; Contrôles avancés; Intégrations; Services centralisés; Accompagnement dédié | National networks; Advanced controls; Integrations; Central service; Dedicated support | Mitandao ya taifa; Udhibiti wa juu; Muunganisho; Huduma ya pamoja; Msaada maalumu'),
];
export const ONBOARDING = [
  step('Faire connaissance | Get to know you | Kufahamiana', 'Vos univers, vos marques, vos habitudes. | Your worlds, brands, habits. | Aina, chapa, mazoea yako.'),
  step('Structurer le catalogue | Structure the catalogue | Panga orodha', 'Modèles, versions, accessoires. | Models, versions, accessories. | Modeli, matoleo, vifaa.'),
  step('Écrire les garanties | Write the warranties | Andika dhamana', 'Durées et exclusions. | Terms and exclusions. | Muda na visivyojumuishwa.'),
  step('Scanner le stock | Scan the stock | Skani hifadhi', 'Chaque appareil, une seule fois. | Every device, just once. | Kila kifaa, mara moja tu.'),
  step('Reprendre l’historique | Bring in history | Hamisha historia', 'Clients et garanties en cours. | Customers and live warranties. | Wateja na dhamana zinazoendelea.'),
  step('Installer l’atelier | Set up the workshop | Sanidi karakana', 'Étapes, délais, messages. | Steps, delays, messages. | Hatua, muda, ujumbe.'),
  step('Former | Train | Funza', 'Avec vos vrais appareils. | With your real devices. | Kwa vifaa vyako halisi.'),
  step('Ouvrir et suivre | Open and follow | Fungua na fuatilia', 'Nous restons joignables. | We remain within reach. | Tunapatikana.'),
];
export const GROWTH = [
  e('Une vitrine | One window | Dirisha moja', 'Boutique indépendante | Independent shop | Duka huru', 'Vous réparez parfois derrière le comptoir. | You sometimes repair behind the counter. | Wakati mwingine unarekebisha nyuma ya kaunta.', 'Séries; Caisse; Garanties | Serials; Till; Warranties | Serial; Kaunta; Dhamana'),
  e('Un atelier | A workshop | Karakana', 'Magasin spécialisé | Specialist store | Duka maalumu', 'Le service devient une raison de revenir. | Service becomes a reason to return. | Huduma huwa sababu ya kurudi.', 'Réparations; Pièces; Showroom | Repairs; Parts; Showroom | Ukarabati; Vipuri; Maonyesho'),
  e('Des magasins | Several stores | Maduka kadhaa', 'Réseau régional | Regional network | Mtandao wa kanda', 'L’appareil voyage, pas le client. | The device travels, not the customer. | Kifaa husafiri, si mteja.', 'Transferts; Retrait; Atelier commun | Transfers; Pick-up; Shared workshop | Uhamisho; Kuchukua; Karakana ya pamoja'),
  e('Des marques | Brands | Chapa', 'Revendeur national | National reseller | Muuzaji wa taifa', 'Un partenaire que les fabricants écoutent. | A partner manufacturers listen to. | Mshirika anayesikilizwa na watengenezaji.', 'Rapports; Objectifs; Importation | Reports; Targets; Imports | Ripoti; Malengo; Uagizaji'),
];
export const GOVERNANCE = [
  row('Référentiel et numéros | Master data and numbers | Rejista na namba', 'Le siège, avec journal complet | Head office, with a full log | Makao makuu, na kumbukumbu kamili'),
  row('Conditions de garantie | Warranty terms | Masharti ya dhamana', 'La direction | Management | Uongozi'),
  row('Limites de remise | Discount limits | Vikomo vya punguzo', 'Fixées par rôle | Set by role | Kwa kila jukumu'),
  row('Vitrine et animations | Window and events | Dirisha na matukio', 'Chaque magasin | Each store | Kila duka'),
  row('Liquidation | Clearance | Kumaliza hifadhi', 'Proposée par le magasin, validée au siège | Proposed by the store, approved by head office | Duka hupendekeza, makao makuu huidhinisha'),
];
