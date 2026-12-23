/** Facts of the product, from the « Okapi Auto Parts » product file. */
import { APP, e, g, group, KPI, row, same, step } from '../retail-kit.mjs';

export const SHOPS = [
  g('Pièces automobiles | Car parts | Vipuri vya magari', 'Du joint à trois sous au moteur complet. | From a penny gasket to a complete engine. | Kutoka gasketi ndogo hadi injini nzima.', 'Mécanique et carrosserie; Électricité; Consommables; Accessoires | Mechanical and body; Electrical; Consumables; Accessories | Mitambo na bodi; Umeme; Vya matumizi; Vifaa'),
  g('Spécialiste d’un système | One-system specialist | Mtaalamu wa mfumo mmoja', 'Vous ne vendez que des freins, mais tous les freins. | You only sell brakes, but every brake. | Unauza breki tu, lakini breki zote.', 'Moteur; Freinage; Suspension et direction; Transmission | Engine; Brakes; Suspension and steering; Transmission | Injini; Breki; Sasupensheni na usukani; Gia'),
  g('Poids lourds et utilitaires | Trucks and vans | Malori na magari ya kazi', 'Un camion arrêté coûte plus que la pièce. | A stopped truck costs more than the part. | Lori lililosimama hugharimu kuliko kipuri.', 'Camions et autobus; Freinage pneumatique; Flottes; Urgences | Trucks and buses; Air brakes; Fleets; Urgent orders | Malori na mabasi; Breki za hewa; Makundi ya magari; Dharura'),
  g('Motos et deux-roues | Motorcycles | Pikipiki', 'Le taxi-moto attend dehors, moteur chaud. | The motorcycle taxi waits outside, engine warm. | Bodaboda inasubiri nje, injini moto.', 'Chaînes et pignons; Freins; Pneus; Pièces à forte rotation | Chains and sprockets; Brakes; Tyres; Fast-moving parts | Minyororo; Breki; Matairi; Vipuri vinavyouzwa haraka'),
  g('Engins et véhicules spéciaux | Machinery and special vehicles | Mitambo na magari maalumu', 'Agricole, chantier, mine, manutention. | Farm, site, mine, handling. | Kilimo, ujenzi, mgodi, kubeba mizigo.', 'Références longues; Commandes spéciales; Heures d’usage; Clients professionnels | Long references; Special orders; Hours of use; Professional customers | Rejea ndefu; Oda maalumu; Saa za matumizi; Wateja wa kitaalamu'),
  g('Centre multimarque et distributeur | Multi-brand centre and distributor | Kituo cha chapa nyingi', 'Vingt constructeurs, mille équivalences. | Twenty makes, a thousand equivalents. | Watengenezaji ishirini, mbadala elfu moja.', 'Références croisées; Catalogues fournisseurs; Garages; Plusieurs comptoirs | Cross-references; Supplier catalogues; Garages; Several counters | Rejea za mbadala; Orodha za wasambazaji; Karakana; Kaunta kadhaa'),
];
export const PROFILES = [
  row('Petit magasin | Small shop | Duka dogo', 'Trouver vite, vendre juste, encaisser | Find fast, sell right, take payment | Kupata haraka, kuuza sahihi, kupokea malipo'),
  row('Magasin multimarque | Multi-brand shop | Duka la chapa nyingi', 'Maîtriser compatibilités et équivalences | Master compatibility and equivalents | Kumudu ulinganifu na mbadala'),
  row('Spécialiste moteur | Engine specialist | Mtaalamu wa injini', 'Ne jamais confondre deux cotes | Never confuse two dimensions | Kutochanganya vipimo viwili'),
  row('Pièces poids lourds | Truck parts | Vipuri vya malori', 'Servir l’urgence d’une flotte | Serve a fleet’s urgency | Kuhudumia dharura ya kundi la magari'),
  row('Pièces motos | Motorcycle parts | Vipuri vya pikipiki', 'Garder les pièces du quotidien en stock | Keep everyday parts in stock | Kuwa na vipuri vya kila siku'),
  row('Importateur | Importer | Mwagizaji', 'Connaître le coût réel de chaque référence | Know the true cost of each reference | Kujua gharama halisi ya kila rejea'),
  row('Fournisseur de garages | Garage supplier | Msambazaji wa karakana', 'Devis, crédit et livraison sans délai | Quotes, credit and delivery without delay | Makadirio, mkopo na mizigo bila kuchelewa'),
  row('Réseau de magasins | Store network | Mtandao wa maduka', 'Trouver la pièce ailleurs, en un instant | Find the part elsewhere, instantly | Kupata kipuri kwingine papo hapo'),
];

export const VEHICLE = [
  step('Le constructeur | The make | Mtengenezaji', 'Ou la photo de la carte grise. | Or a photo of the registration. | Au picha ya kadi ya gari.'),
  step('Le modèle | The model | Modeli', 'Le nom ne suffit pas encore. | The name isn’t enough yet. | Jina pekee halitoshi.'),
  step('La génération | The generation | Kizazi', 'Avant ou après la refonte ? | Before or after the redesign? | Kabla au baada ya mabadiliko?'),
  step('L’année | The year | Mwaka', 'Parfois même le mois. | Sometimes even the month. | Wakati mwingine hata mwezi.'),
  step('Le moteur | The engine | Injini', 'Code, cylindrée, carburant. | Code, capacity, fuel. | Msimbo, ujazo, mafuta.'),
  step('L’équipement | The equipment | Vifaa', 'Boîte, freins, climatisation. | Gearbox, brakes, air conditioning. | Gia, breki, kiyoyozi.'),
  step('Les bonnes pièces | The right parts | Vipuri sahihi', 'Avec stock, prix et qualité. | With stock, price and quality. | Na hifadhi, bei na ubora.'),
];
export const SEARCH = [
  g('Par véhicule | By vehicle | Kwa gari', 'Le client connaît sa voiture, pas la référence. | The customer knows the car, not the reference. | Mteja anajua gari, si rejea.', 'Marque, modèle, année; Motorisation; Équipement; Pièces proposées | Make, model, year; Engine; Equipment; Suggested parts | Chapa, modeli, mwaka; Injini; Vifaa; Vipuri vinavyopendekezwa'),
  g('Par référence | By reference | Kwa rejea', 'Un numéro gravé, souvent à moitié effacé. | An engraved number, often half worn away. | Namba iliyochongwa, mara nyingi nusu imefutika.', 'Constructeur ou fabricant; Référence interne; Recherche partielle; Remplacements | Vehicle maker or part maker; Internal reference; Partial search; Replacements | Mtengenezaji; Rejea ya ndani; Utafutaji wa sehemu; Mbadala'),
  g('Par pièce | By part | Kwa kipuri', 'Sur quelles voitures va-t-elle ? | Which cars does it fit? | Inafaa magari gani?', 'Véhicules associés; Variantes; Position de montage; Restrictions | Linked vehicles; Variants; Fitting position; Restrictions | Magari husika; Aina; Mahali pa kufunga; Vikwazo'),
  g('Par VIN | By VIN | Kwa VIN', 'Un excellent indice, pas une certitude absolue. | An excellent clue, not absolute certainty. | Kidokezo kizuri, si uhakika kamili.', 'Décodage si disponible; Niveau de fiabilité; Variantes; Confirmation | Decoding when available; Reliability level; Variants; Confirmation | Kusoma ikiwa inapatikana; Kiwango cha uhakika; Aina; Uthibitisho'),
];
export const CERTAINTY = [
  row('Confirmée | Confirmed | Imethibitishwa', 'La correspondance est documentée | The match is documented | Ulinganifu umeandikwa', 'Vendre | Sell | Uza'),
  row('À vérifier | To check | Ikaguliwe', 'Une variante existe pour ce véhicule | A variant exists for this vehicle | Kuna aina nyingine kwa gari hili', 'Demander un détail de plus | Ask for one more detail | Uliza jambo moja zaidi'),
  row('Équivalente | Equivalent | Mbadala', 'Une autre marque remplit la même fonction | Another brand does the same job | Chapa nyingine inafanya kazi ileile', 'Expliquer la différence | Explain the difference | Eleza tofauti'),
  row('Remplacée | Superseded | Imebadilishwa', 'Le fabricant a changé de référence | The maker changed the reference | Mtengenezaji alibadilisha rejea', 'Suivre la nouvelle | Follow the new one | Fuata mpya'),
  row('Inconnue | Unknown | Haijulikani', 'Aucune donnée fiable | No reliable data | Hakuna data ya kuaminika', 'Comparer la pièce en main | Compare the part in hand | Linganisha kipuri mkononi'),
];

export const REFERENCES = [
  g('Constructeur | Vehicle maker | Mtengenezaji wa gari', 'Le numéro d’origine, point de départ. | The original number, the starting point. | Namba ya asili, mwanzo.', 'Référence d’origine; Successeurs; Périodes; Documents | Original reference; Successors; Periods; Documents | Rejea ya asili; Zilizofuata; Vipindi; Nyaraka'),
  g('Fabricant et fournisseur | Part maker and supplier | Mtengenezaji na msambazaji wa kipuri', 'La même pièce, sous trois noms. | The same part, under three names. | Kipuri kilekile, majina matatu.', 'Référence fabricant; Référence fournisseur; Marque; Conditionnement | Maker reference; Supplier reference; Brand; Packaging | Rejea ya mtengenezaji; Rejea ya msambazaji; Chapa; Ufungashaji'),
  g('Interne | Internal | Ya ndani', 'Votre code, court et parlant. | Your code, short and clear. | Msimbo wako, mfupi na wazi.', 'Code maison; Emplacement; Équivalences; Historique | House code; Location; Equivalents; History | Msimbo wa duka; Eneo; Mbadala; Historia'),
];
export const QUALITY = [
  row('Origine constructeur | Genuine | Asili ya mtengenezaji', 'La boîte porte le nom du véhicule | The box bears the vehicle’s name | Boksi lina jina la gari'),
  row('Origine équipementier | OEM | Mtengenezaji wa vipuri', 'Produite par un équipementier | Made by an equipment manufacturer | Imetengenezwa na kampuni ya vipuri'),
  row('Marque de rechange | Aftermarket brand | Chapa ya mbadala', 'Une alternative au niveau annoncé | An alternative at a stated level | Mbadala wa kiwango kilichotajwa'),
  row('Gamme premium | Premium range | Aina ya juu', 'Pour ceux qui roulent beaucoup | For those who drive a lot | Kwa wanaoendesha sana'),
  row('Gamme économique | Economy range | Aina ya bei nafuu', 'Un prix bas, dit clairement | A low price, stated plainly | Bei ya chini, imeelezwa wazi'),
  row('Reconditionnée | Remanufactured | Iliyotengenezwa upya', 'Une seconde vie, une garantie à préciser | A second life, a warranty to specify | Maisha ya pili, dhamana ielezwe'),
  row('Occasion | Used | Iliyotumika', 'Origine, usure, contrôle et photos | Source, wear, check and photos | Asili, uchakavu, ukaguzi na picha'),
];

export const GARAGE = [
  g('Le compte | The account | Akaunti', 'Un garage n’est pas un passant. | A garage is not a passer-by. | Karakana si mpita njia.', 'Prix négociés; Plafond; Échéances; Interlocuteurs | Negotiated prices; Limit; Due dates; Contacts | Bei zilizokubaliwa; Kikomo; Tarehe; Mawasiliano'),
  g('La commande | The order | Oda', 'Une photo, une plaque, un devis. | A photo, a plate, a quote. | Picha, namba ya gari, makadirio.', 'Par véhicule; Devis; Réservation; Livraison à l’atelier | By vehicle; Quotes; Reservation; Workshop delivery | Kwa gari; Makadirio; Kuhifadhi; Kupelekwa karakana'),
  g('La durée | The long run | Muda mrefu', 'Un garage bien servi ne cherche plus ailleurs. | A garage well served stops looking elsewhere. | Karakana inayohudumiwa vizuri haitafuti kwingine.', 'Historique par véhicule; Relevés; Commandes récurrentes; Fidélité | History by vehicle; Statements; Recurring orders; Loyalty | Historia kwa gari; Taarifa; Oda za kawaida; Uaminifu'),
];

export const FAMILIES = [
  { id: 'catalogue', title: 'Le catalogue | The catalogue | Orodha', lead: 'Huit familles, des milliers de façons de se tromper. | Eight families, thousands of ways to get it wrong. | Familia nane, njia maelfu za kukosea.', groups: [
    g('Moteur et refroidissement | Engine and cooling | Injini na upoozaji', 'Des cotes, des joints, de la chaleur. | Dimensions, gaskets, heat. | Vipimo, gasketi, joto.', 'Pistons et segments; Distribution; Culasses et joints; Radiateurs et pompes | Pistons and rings; Timing; Cylinder heads and gaskets; Radiators and pumps | Pistoni na ringi; Timing; Silinda na gasketi; Rejeta na pampu'),
    g('Freinage et liaison au sol | Brakes and chassis | Breki na chasisi', 'La famille où l’à-peu-près est interdit. | The family where near enough is not allowed. | Familia ambayo makadirio hayaruhusiwi.', 'Plaquettes et disques; Amortisseurs; Rotules et bras; Crémaillères | Pads and discs; Shock absorbers; Ball joints and arms; Steering racks | Pedi na diski; Shokomzoba; Bolijointi na mikono; Usukani'),
    g('Transmission et électricité | Transmission and electrical | Gia na umeme', 'Un alternateur a un moteur, une tension, une fixation. | An alternator has an engine, a voltage, a mounting. | Altaneta ina injini, volti, na jinsi ya kufungwa.', 'Embrayages; Cardans; Alternateurs et démarreurs; Capteurs et batteries | Clutches; Driveshafts; Alternators and starters; Sensors and batteries | Klachi; Shafti; Altaneta na stata; Sensa na betri'),
    g('Carrosserie et consommables | Body and consumables | Bodi na vya matumizi', 'Gauche ou droite ? Il faut toujours demander. | Left or right? Always ask. | Kushoto au kulia? Uliza daima.', 'Phares et rétroviseurs; Pare-chocs; Filtres et huiles; Accessoires | Headlights and mirrors; Bumpers; Filters and oils; Accessories | Taa na vioo; Bampa; Filta na oili; Vifaa'),
  ] },
  { id: 'achat', title: 'Achats et magasin | Purchasing and stores | Ununuzi na stoo', lead: 'La pièce rare doit exister, la pièce lente doit partir. | The rare part must exist, the slow one must go. | Kipuri adimu kiwepo, kinachokaa kiondoke.', groups: [
    g('Fournisseurs | Suppliers | Wasambazaji', 'Le moins cher revient parfois deux fois. | The cheapest sometimes comes back twice. | Cha bei nafuu wakati mwingine hurudi mara mbili.', 'Marques et catalogues; Délais; Taux de défaut; Réclamations | Brands and catalogues; Lead times; Defect rate; Claims | Chapa na orodha; Muda; Kiwango cha kasoro; Malalamiko'),
    g('Achats et importation | Purchasing and imports | Ununuzi na uagizaji', 'Le poids d’un moteur change le prix du transport. | An engine’s weight changes the freight price. | Uzito wa injini hubadilisha gharama za usafiri.', 'Offres comparées; Commandes ouvertes; Frais répartis; Coût rendu | Compared offers; Open orders; Shared costs; Landed cost | Ofa kulinganishwa; Oda zilizo wazi; Gharama kugawanywa; Gharama kamili'),
    g('Rayonnages | Shelving | Rafu', 'Allée C, travée 4, casier 12. | Aisle C, bay 4, bin 12. | Njia C, sehemu 4, kisanduku 12.', 'Casiers et emplacements; Scan; Transferts; Inventaires tournants | Bins and locations; Scan; Transfers; Rolling counts | Visanduku na maeneo; Skani; Uhamisho; Hesabu za mzunguko'),
    g('Unités et kits | Units and kits | Vipimo na seti', 'Les plaquettes se vendent par jeu, pas par deux et demi. | Pads are sold by set, not by two and a half. | Pedi huuzwa kwa seti, si kwa nusu.', 'Unité, paire, jeu; Kits de réparation; Conversion à l’achat; Lots et dates | Unit, pair, set; Repair kits; Purchase conversion; Batches and dates | Kimoja, jozi, seti; Seti za ukarabati; Kubadilisha vipimo; Makundi na tarehe'),
  ] },
  { id: 'comptoir', title: 'Le comptoir | The counter | Kaunta', lead: 'Les mains noires d’un côté, l’écran de l’autre. | Oily hands on one side, the screen on the other. | Mikono yenye oili upande mmoja, skrini mwingine.', groups: [
    g('Vente | Sale | Mauzo', 'Trois qualités proposées, un choix éclairé. | Three quality levels offered, one informed choice. | Viwango vitatu, uamuzi mmoja wenye taarifa.', 'Recherche; Alternatives; Pièces associées; Paiements multiples | Search; Alternatives; Related parts; Multiple payments | Utafutaji; Mbadala; Vipuri vinavyohusiana; Malipo mengi'),
    g('Devis et commandes | Quotes and orders | Makadirio na oda', 'La pièce absente devient une date. | A missing part becomes a date. | Kipuri kinachokosekana huwa tarehe.', 'Devis comparés; Acomptes; Commandes spéciales; Suivi du solde | Compared quotes; Deposits; Special orders; Balance tracking | Makadirio; Amana; Oda maalumu; Ufuatiliaji wa salio'),
    g('Livraison | Delivery | Uwasilishaji', 'Le véhicule est déjà sur le pont. | The vehicle is already on the lift. | Gari tayari liko juu ya jeki.', 'Priorités; Contrôle des références; Livraisons partielles; Preuve | Priorities; Reference check; Partial deliveries; Proof | Vipaumbele; Ukaguzi wa rejea; Mizigo ya sehemu; Ushahidi'),
    g('Prix | Prices | Bei', 'Un prix pour le passant, un autre pour le garage. | One price for the passer-by, another for the garage. | Bei ya mteja wa kawaida, nyingine ya karakana.', 'Par qualité; Tarifs négociés; Seuils; Liquidation | By quality; Negotiated rates; Floors; Clearance | Kwa ubora; Bei zilizokubaliwa; Vikomo; Kumaliza'),
  ] },
  { id: 'maitrise', title: 'La maîtrise | Control | Udhibiti', lead: 'Des milliers de petites lignes, un seul résultat. | Thousands of small lines, a single result. | Mistari midogo maelfu, matokeo moja.', groups: [
    g('Retours et garanties | Returns and warranties | Marejesho na dhamana', 'Mauvaise pièce ou pièce mauvaise ? Ce n’est pas pareil. | Wrong part or bad part? Not the same thing. | Kipuri kisicho sahihi au kibovu? Si sawa.', 'Motifs; Expertise; Réclamation fournisseur; Garanties par qualité | Reasons; Expert check; Supplier claim; Warranties by quality | Sababu; Uchunguzi; Madai kwa msambazaji; Dhamana kwa ubora'),
    g('Finance | Finance | Fedha', 'Le crédit des garages se surveille avec tact. | Garage credit is watched with tact. | Mkopo wa karakana hufuatiliwa kwa busara.', 'Caisse; Créances; Marge par référence; Dépenses | Till; Receivables; Margin by reference; Expenses | Kaunta; Madai; Faida kwa rejea; Matumizi'),
    g('Équipes et audit | Teams and audit | Timu na ukaguzi', 'La mémoire du plus ancien, partagée par tous. | The veteran’s memory, shared by everyone. | Kumbukumbu ya mzoefu, inayoshirikiwa na wote.', 'Rôles; Objectifs; Remises et corrections; Journal des références | Roles; Targets; Discounts and corrections; Reference log | Majukumu; Malengo; Punguzo na marekebisho; Kumbukumbu za rejea'),
  ] },
];

export const REFERENCING = [
  step('Nommer | Name | Taja', 'La fonction, simplement. | The function, simply. | Kazi yake, kwa urahisi.'),
  step('Classer | Classify | Panga', 'Famille, système, position. | Family, system, position. | Familia, mfumo, mahali.'),
  step('Relier les références | Link references | Unganisha rejea', 'Origine, fabricant, fournisseur. | Original, maker, supplier. | Asili, mtengenezaji, msambazaji.'),
  step('Dire la qualité | State the quality | Taja ubora', 'Sans mot flatteur. | No flattering words. | Bila maneno ya kupamba.'),
  step('Associer les véhicules | Link vehicles | Husisha magari', 'Avec les restrictions connues. | With known restrictions. | Pamoja na vikwazo vinavyojulikana.'),
  step('Photographier | Photograph | Piga picha', 'Deux faces, une échelle. | Two sides, a scale. | Pande mbili, na kipimo.'),
  step('Fixer unité et prix | Set unit and price | Weka kipimo na bei', 'Pièce, paire ou jeu. | Piece, pair or set. | Kimoja, jozi au seti.'),
  step('Contrôler | Check | Kagua', 'Un second regard, puis en rayon. | A second look, then on the shelf. | Mtazamo wa pili, kisha rafuni.'),
];
export const SUPPLY = [
  step('Écouter le comptoir | Listen to the counter | Sikiliza kaunta', 'Ce qu’on a demandé sans l’avoir. | What was asked for and not in stock. | Kilichoulizwa lakini hakikuwepo.'),
  step('Classer les besoins | Rank the needs | Panga mahitaji', 'Vital, courant, sur commande. | Vital, common, to order. | Muhimu, kawaida, kwa oda.'),
  step('Comparer les offres | Compare offers | Linganisha ofa', 'Marque, qualité, délai. | Brand, quality, lead time. | Chapa, ubora, muda.'),
  step('Commander | Order | Agiza', 'Avec les bonnes références. | With the right references. | Kwa rejea sahihi.'),
  step('Suivre l’arrivage | Track the arrival | Fuatilia mzigo', 'Le client en attente aussi. | And the waiting customer. | Na mteja anayesubiri.'),
  step('Contrôler | Check | Kagua', 'Référence, quantité, état. | Reference, quantity, condition. | Rejea, idadi, hali.'),
  step('Répartir les frais | Spread the costs | Gawa gharama', 'Selon le poids ou la valeur. | By weight or value. | Kwa uzito au thamani.'),
  step('Ranger | Store | Panga', 'Un casier, une étiquette. | One bin, one label. | Kisanduku kimoja, lebo moja.'),
];
export const COUNTER = [
  step('Accueillir | Welcome | Karibisha', 'Souvent une pièce cassée à la main. | Often a broken part in hand. | Mara nyingi na kipuri kilichovunjika mkononi.'),
  step('Identifier le véhicule | Identify the vehicle | Tambua gari', 'Marque, année, moteur. | Make, year, engine. | Chapa, mwaka, injini.'),
  step('Trouver la pièce | Find the part | Tafuta kipuri', 'Par véhicule ou référence. | By vehicle or reference. | Kwa gari au rejea.'),
  step('Lever le doute | Clear the doubt | Ondoa shaka', 'Un côté, une cote, un connecteur. | A side, a dimension, a connector. | Upande, kipimo, kiunganishi.'),
  step('Proposer les qualités | Offer quality levels | Pendekeza viwango', 'Et dire ce qui les sépare. | And say what separates them. | Na useme tofauti yake.'),
  step('Compléter | Complete | Kamilisha', 'Le joint, le collier, l’huile. | The gasket, the clip, the oil. | Gasketi, klipu, oili.'),
  step('Encaisser | Take payment | Pokea malipo', 'Prix et remise contrôlés. | Price and discount checked. | Bei na punguzo hukaguliwa.'),
  step('Sortir du casier | Take from the bin | Toa kwenye kisanduku', 'Scanner avant de remettre. | Scan before handing over. | Skani kabla ya kukabidhi.'),
  step('Garder la trace | Keep the trace | Hifadhi kumbukumbu', 'Pièce, véhicule, date. | Part, vehicle, date. | Kipuri, gari, tarehe.'),
];
export const PROFESSIONAL = [
  step('Recevoir la demande | Receive the request | Pokea ombi', 'Message, appel ou portail. | Message, call or portal. | Ujumbe, simu au lango.', 'Garage | Garage | Karakana'),
  step('Identifier | Identify | Tambua', 'Véhicule et symptôme. | Vehicle and symptom. | Gari na dalili.', 'Vendeur | Seller | Muuzaji'),
  step('Vérifier l’accord | Check the match | Kagua ulinganifu', 'Avant de promettre. | Before promising. | Kabla ya kuahidi.', 'Vendeur | Seller | Muuzaji'),
  step('Chercher partout | Search everywhere | Tafuta kila mahali', 'Rayon, autre magasin, fournisseur. | Shelf, other store, supplier. | Rafu, duka lingine, msambazaji.', 'Okapi | Okapi | Okapi'),
  step('Envoyer le devis | Send the quote | Tuma makadirio', 'Deux options, un délai. | Two options, one lead time. | Chaguo mbili, muda mmoja.', 'Vendeur | Seller | Muuzaji'),
  step('Accepter | Accept | Kubali', 'Prix négocié et crédit vérifiés. | Negotiated price and credit checked. | Bei na mkopo hukaguliwa.', 'Garage | Garage | Karakana'),
  step('Préparer | Prepare | Andaa', 'Chaque référence contrôlée. | Every reference checked. | Kila rejea hukaguliwa.', 'Magasin | Stores | Stoo'),
  step('Livrer | Deliver | Wasilisha', 'À l’atelier, signature prise. | To the workshop, signature taken. | Karakana, saini huchukuliwa.', 'Livreur | Courier | Mwasilishaji'),
  step('Facturer | Invoice | Toa ankara', 'À l’échéance convenue. | At the agreed due date. | Kwa tarehe iliyokubaliwa.', 'Finance | Finance | Fedha'),
];
export const RETURN = [
  step('Retrouver la vente | Find the sale | Tafuta mauzo', 'Pièce et véhicule d’alors. | Part and vehicle at the time. | Kipuri na gari la wakati huo.'),
  step('Comprendre | Understand | Elewa', 'Erreur, défaut ou changement d’avis. | Error, defect or change of mind. | Kosa, kasoro au kubadili nia.'),
  step('Examiner | Examine | Chunguza', 'Traces de montage, emballage. | Fitting marks, packaging. | Alama za kufungwa, kifungashio.'),
  step('Décider | Decide | Amua', 'Accepté, expertisé ou refusé. | Accepted, examined or refused. | Kukubaliwa, kuchunguzwa au kukataliwa.'),
  step('Expliquer | Explain | Eleza', 'Au client, avec le motif. | To the customer, with the reason. | Kwa mteja, na sababu.'),
  step('Orienter la pièce | Route the part | Peleka kipuri', 'Rayon, fournisseur ou rebut. | Shelf, supplier or scrap. | Rafu, msambazaji au taka.'),
  step('Corriger la source | Fix the source | Rekebisha chanzo', 'La fiche était peut-être fausse. | The record may have been wrong. | Huenda rekodi ilikuwa na kosa.'),
];
export const URGENT = [
  step('Confirmer la référence | Confirm the reference | Thibitisha rejea', 'Vite, mais sûrement. | Fast, but surely. | Haraka, lakini kwa uhakika.'),
  step('Interroger le réseau | Query the network | Uliza mtandao', 'Tous les magasins à la fois. | Every store at once. | Maduka yote kwa pamoja.'),
  step('Appeler les fournisseurs | Try suppliers | Uliza wasambazaji', 'Les plus proches d’abord. | Nearest first. | Walio karibu kwanza.'),
  step('Proposer l’équivalent | Offer the equivalent | Pendekeza mbadala', 'Si l’accord est vérifié. | If the match is checked. | Ulinganifu ukikaguliwa.'),
  step('Réserver | Reserve | Tenga', 'Plus personne ne peut la prendre. | Nobody else can take it. | Hakuna mwingine anayeweza kuichukua.'),
  step('Envoyer | Send | Tuma', 'En priorité, avec un nom. | First in line, with a name. | Kwa kipaumbele, na jina.'),
];
export const EXCEPTIONS = [
  row('Compatibilité incertaine | Uncertain fitment | Ulinganifu usio na uhakika', 'Une vérification de plus avant la vente, jamais après. | One more check before the sale, never after. | Ukaguzi mmoja zaidi kabla ya kuuza.'),
  row('Référence remplacée | Superseded reference | Rejea iliyobadilishwa', 'La nouvelle est affichée, l’ancienne reste cherchable. | The new one shows, the old stays searchable. | Mpya huonyeshwa, ya zamani hubaki.'),
  row('Pièce absente | Part unavailable | Kipuri hakipo', 'Autre magasin, fournisseur ou équivalent. | Another store, a supplier or an equivalent. | Duka lingine, msambazaji au mbadala.'),
  row('Écart à la réception | Receiving difference | Tofauti ya mapokezi', 'Enregistré, photographié, réclamé. | Recorded, photographed, claimed. | Huandikwa, hupigwa picha, hudaiwa.'),
  row('Pièce abîmée | Damaged part | Kipuri kimeharibika', 'Sortie du stock vendable aussitôt. | Out of sellable stock at once. | Huondolewa kwenye hifadhi ya kuuza.'),
  row('Retour sans preuve | Return without proof | Marejesho bila uthibitisho', 'On cherche la vente ; un responsable tranche. | The sale is searched for; a manager decides. | Mauzo hutafutwa; msimamizi huamua.'),
  row('Garage au-dessus du plafond | Garage over its limit | Karakana imezidi kikomo', 'La finance décide pendant la préparation. | Finance decides during preparation. | Fedha huamua wakati wa maandalizi.'),
  row('Pièce suspecte | Suspicious part | Kipuri cha kutiliwa shaka', 'Isolée, fournisseur interrogé, jamais vendue entre-temps. | Isolated, supplier questioned, never sold meanwhile. | Hutengwa, msambazaji huulizwa, hakiuzwi.'),
  row('Prix sous le seuil | Price below floor | Bei chini ya kikomo', 'Validation requise, motif conservé. | Approval required, reason kept. | Idhini inahitajika, sababu huhifadhiwa.'),
];
export const DASHBOARDS = [
  g('Direction | Management | Uongozi', 'L’argent sur les étagères, et celui qui rentre. | Money on the shelves, and money coming in. | Fedha rafuni, na zinazoingia.', 'Ventes; Marge; Valeur du stock; Créances | Sales; Margin; Stock value; Receivables | Mauzo; Faida; Thamani ya hifadhi; Madai'),
  g('Ventes | Sales | Mauzo', 'Particuliers le samedi, garages en semaine. | Individuals on Saturday, garages in the week. | Watu binafsi Jumamosi, karakana siku za kazi.', 'Par référence et qualité; Lignes par vente; Devis transformés; Vendeurs | By reference and quality; Lines per sale; Converted quotes; Sellers | Kwa rejea na ubora; Mistari kwa mauzo; Makadirio; Wauzaji'),
  g('Véhicules | Vehicles | Magari', 'Les voitures que vous servez, et celles que vous ratez. | The cars you serve, and those you miss. | Magari unayohudumia, na unayokosa.', 'Modèles demandés; Recherches sans résultat; Compatibilités incertaines; Moteurs | Requested models; Searches with no result; Uncertain fitments; Engines | Modeli zinazoulizwa; Utafutaji bila matokeo; Ulinganifu wa shaka; Injini'),
  g('Stock | Stock | Hifadhi', 'Le joint qui tourne, la culasse qui dort. | The gasket that sells, the cylinder head that sleeps. | Gasketi inayouzika, silinda iliyolala.', 'Rotation; Couverture; Dormant et obsolète; Écarts | Turnover; Coverage; Dead and obsolete; Differences | Mzunguko; Muda; Iliyolala; Tofauti'),
  g('Achats | Purchasing | Ununuzi', 'Le délai promis, le délai tenu. | The lead time promised, the lead time kept. | Muda ulioahidiwa, uliotimizwa.', 'Retards; Coûts; Écarts; Dépendance par marque | Delays; Costs; Differences; Brand dependency | Ucheleweshaji; Gharama; Tofauti; Utegemezi'),
  g('Garages | Garages | Karakana', 'Vos vingt meilleurs clients, nom par nom. | Your twenty best customers, name by name. | Wateja wako bora, jina kwa jina.', 'Fréquence; Panier; Retards de paiement; Rentabilité | Frequency; Basket; Late payments; Profitability | Mara; Kikapu; Ucheleweshaji wa malipo; Faida'),
  g('Retours et qualité | Returns and quality | Marejesho na ubora', 'La référence qui revient trop souvent. | The reference that comes back too often. | Rejea inayorudi mara nyingi.', 'Par motif; Par fournisseur; Défauts; Coût | By reason; By supplier; Defects; Cost | Kwa sababu; Kwa msambazaji; Kasoro; Gharama'),
];
export const KPIS = [
  KPI.revenue, KPI.margin, KPI.basket, KPI.turnover, KPI.coverage, KPI.shortage,
  row('Demande servie | Fill rate | Mahitaji yaliyotimizwa', 'Savoir combien de clients repartent avec leur pièce | Know how many customers leave with their part | Kujua wateja wangapi huondoka na kipuri'),
  row('Fiabilité des compatibilités | Fitment accuracy | Usahihi wa ulinganifu', 'Réduire les retours pour mauvaise pièce | Reduce returns for wrong parts | Kupunguza marejesho ya kipuri kisicho sahihi'),
  row('Valeur du stock dormant | Dead stock value | Thamani ya hifadhi iliyolala', 'Décider quoi solder ou transférer | Decide what to clear or transfer | Kuamua nini cha kupunguza bei au kuhamisha'),
  row('Délai fournisseur | Supplier lead time | Muda wa msambazaji', 'Promettre une date que l’on tient | Promise a date you keep | Kuahidi tarehe unayotimiza'),
  row('Devis transformés | Quote conversion | Makadirio yaliyokubaliwa', 'Comprendre pourquoi un garage hésite | Understand why a garage hesitates | Kuelewa kwa nini karakana inasita'),
  row('Taux de retour | Return rate | Kiwango cha marejesho', 'Séparer erreur, défaut et hésitation | Separate error, defect and hesitation | Kutenganisha kosa, kasoro na kusita'),
  row('Recherches sans résultat | Searches with no result | Utafutaji bila matokeo', 'Découvrir ce que votre rayon ne propose pas | Discover what your shelf lacks | Kugundua kinachokosekana'),
  row('Créances des garages | Garage receivables | Madai ya karakana', 'Garder la relation et la trésorerie | Keep both relationship and cash flow | Kulinda uhusiano na fedha'),
];
export const ROLES = [
  g('Direction | Management | Uongozi', 'Le magasin en sept chiffres. | The shop in seven figures. | Duka kwa takwimu saba.', 'Marge; Stock; Créances; Développement | Margin; Stock; Receivables; Growth | Faida; Hifadhi; Madai; Maendeleo'),
  g('Vendeur comptoir | Counter seller | Muuzaji wa kaunta', 'Sûr de soi, même le premier mois. | Confident, even in the first month. | Kujiamini, hata mwezi wa kwanza.', 'Recherche; Compatibilité; Équivalences; Devis | Search; Fitment; Equivalents; Quotes | Utafutaji; Ulinganifu; Mbadala; Makadirio'),
  g('Caissier | Cashier | Mhudumu wa kaunta', 'La file avance, les comptes tombent juste. | The queue moves, the accounts balance. | Foleni inasonga, hesabu ni sahihi.', 'Paiements; Acomptes; Avoirs; Clôture | Payments; Deposits; Credits; Closing | Malipo; Amana; Mikopo; Ufungaji'),
  g('Magasinier | Stock keeper | Mtunza stoo', 'Dix mille pièces, une adresse chacune. | Ten thousand parts, one address each. | Vipuri elfu kumi, kila kimoja na anwani.', 'Casiers; Réception; Préparation; Inventaires | Bins; Receiving; Picking; Counts | Visanduku; Mapokezi; Maandalizi; Hesabu'),
  g('Acheteur | Buyer | Mnunuzi', 'Choisir une qualité, pas seulement un prix. | Choose a quality, not just a price. | Chagua ubora, si bei tu.', 'Offres; Délais; Coût rendu; Défauts | Offers; Lead times; Landed cost; Defects | Ofa; Muda; Gharama kamili; Kasoro'),
  g('Commercial garages | Garage account manager | Msimamizi wa karakana', 'Connaître l’atelier autant que le compte. | Know the workshop as well as the account. | Kujua karakana na akaunti yake.', 'Tarifs; Visites; Commandes; Relances | Rates; Visits; Orders; Reminders | Bei; Ziara; Oda; Vikumbusho'),
  g('Livreur | Courier | Mwasilishaji', 'La bonne boîte, au bon atelier. | The right box, to the right workshop. | Boksi sahihi, karakana sahihi.', 'Tournée; Contrôle; Signature; Retours | Round; Check; Signature; Returns | Safari; Ukaguzi; Saini; Marejesho'),
  g('Contrôleur | Controller | Mkaguzi', 'Les écarts parlent, il les écoute. | Differences speak, and get heard. | Tofauti huzungumza, na husikika.', 'Remises; Corrections; Retours; Références modifiées | Discounts; Corrections; Returns; Changed references | Punguzo; Marekebisho; Marejesho; Rejea zilizobadilishwa'),
];
export const APPLICATIONS = [
  e('Espace central | Central workspace | Eneo kuu', same('Okapi Auto Parts Web'), 'Références, véhicules, achats et stock. | References, vehicles, purchasing and stock. | Rejea, magari, ununuzi na hifadhi.', 'Catalogue; Compatibilités; Fournisseurs; Prix; Rapports | Catalogue; Fitments; Suppliers; Prices; Reports | Orodha; Ulinganifu; Wasambazaji; Bei; Ripoti'),
  APP.pos('Le comptoir, avec la recherche par véhicule. | The counter, with search by vehicle. | Kaunta, na utafutaji kwa gari.', 'Recherche; Alternatives; Devis; Encaissement | Search; Alternatives; Quotes; Payment | Utafutaji; Mbadala; Makadirio; Malipo'),
  APP.operations('Réception, préparation, inventaire. | Receiving, picking, counting. | Mapokezi, maandalizi, hesabu.', 'Casiers; Transferts; Contrôles; Retours | Bins; Transfers; Checks; Returns | Visanduku; Uhamisho; Ukaguzi; Marejesho'),
  e('Vente en ligne | Online sales | Mauzo mtandaoni', same('Okapi Auto Parts Commerce'), 'Le client choisit sa voiture avant sa pièce. | The customer picks the car before the part. | Mteja huchagua gari kabla ya kipuri.', 'Recherche par véhicule; Disponibilité; Commandes; Retrait | Search by vehicle; Availability; Orders; Pick-up | Utafutaji kwa gari; Upatikanaji; Oda; Kuchukua'),
  e('Garages | Garages | Karakana', same('Okapi Garage & Professional Portal'), 'Votre comptoir, ouvert dans leur atelier. | Your counter, open in their workshop. | Kaunta yako, wazi katika karakana yao.', 'Tarifs négociés; Devis; Commandes; Factures; Réclamations | Negotiated rates; Quotes; Orders; Invoices; Claims | Bei zilizokubaliwa; Makadirio; Oda; Ankara; Malalamiko'),
  e('Analyse | Analysis | Uchambuzi', same('Okapi Intelligence'), 'Lire la route dans les ventes. | Read the road in your sales. | Kusoma barabara kwenye mauzo.', 'Demande; Compatibilité; Stock; Marges | Demand; Fitment; Stock; Margins | Mahitaji; Ulinganifu; Hifadhi; Faida'),
  APP.desktop('Pour les catalogues de cinquante mille lignes. | For fifty-thousand-line catalogues. | Kwa orodha za mistari elfu hamsini.', 'Import de catalogues; Correspondances; Documents; Inventaires | Catalogue import; Matches; Documents; Counts | Kuingiza orodha; Ulinganifu; Nyaraka; Hesabu'),
];
export const MOBILE = [
  g(same('Okapi Auto Parts Mobile'), 'Le catalogue entier, au fond de l’allée. | The whole catalogue, at the end of the aisle. | Orodha nzima, mwisho wa njia.', 'Références; Véhicules; Disponibilité; Alertes | References; Vehicles; Availability; Alerts | Rejea; Magari; Upatikanaji; Tahadhari'),
  g(same('Okapi Parts Scanner'), 'Viser, scanner, savoir. | Aim, scan, know. | Lenga, skani, jua.', 'Réception; Casiers; Inventaires; Retours | Receiving; Bins; Counts; Returns | Mapokezi; Visanduku; Hesabu; Marejesho'),
  g(same('Okapi Parts Sales'), 'Le devis rédigé chez le client. | The quote written at the customer’s. | Makadirio yaliyoandikwa kwa mteja.', 'Recherche; Équivalences; Devis; Comptes professionnels | Search; Equivalents; Quotes; Professional accounts | Utafutaji; Mbadala; Makadirio; Akaunti'),
  g(same('Okapi Garage Partner'), 'Le mécanicien commande sans quitter le pont. | The mechanic orders without leaving the lift. | Fundi huagiza bila kuondoka kwenye gari.', 'Véhicule; Tarifs négociés; Suivi; Réclamations | Vehicle; Negotiated rates; Tracking; Claims | Gari; Bei; Ufuatiliaji; Malalamiko'),
  APP.delivery,
  g(same('Okapi Management Mobile'), 'Un regard sur chaque magasin. | A look at every store. | Mtazamo wa kila duka.', 'Ventes; Ruptures; Créances; Alertes | Sales; Shortages; Receivables; Alerts | Mauzo; Upungufu; Madai; Tahadhari'),
  APP.consumer('L’automobiliste vérifie avant de se déplacer. | The driver checks before travelling. | Dereva hukagua kabla ya safari.'),
];
export const INTELLIGENCE = [
  g('Compatibilité | Fitment | Ulinganifu', 'Repérer la fiche qui ment. | Spot the record that lies. | Kutambua rekodi yenye kosa.', 'Pièces proches; Correspondances incomplètes; Incohérences; Recherches vaines | Similar parts; Incomplete matches; Inconsistencies; Fruitless searches | Vipuri vinavyofanana; Ulinganifu usio kamili; Migongano; Utafutaji bila matokeo'),
  g('Demande | Demand | Mahitaji', 'La saison des pluies use les balais. | Rainy season wears out wiper blades. | Msimu wa mvua humaliza waipa.', 'Par véhicule; Par région; Saison; Garages | By vehicle; By region; Season; Garages | Kwa gari; Kwa eneo; Msimu; Karakana'),
  g('Réassort | Replenishment | Kujaza', 'Le filtre d’abord, la culasse sur commande. | Filters first, cylinder heads to order. | Filta kwanza, silinda kwa oda.', 'Vitesse; Délais; Ruptures passées; Capital disponible | Speed; Lead times; Past shortages; Available capital | Kasi; Muda; Upungufu uliopita; Mtaji'),
  g('Stock | Inventory | Hifadhi', 'Le parc roulant change, l’étagère doit suivre. | Cars on the road change, the shelf must follow. | Magari barabarani hubadilika, rafu ifuate.', 'Dormant; Obsolète; Mal réparti; Souvent demandé | Dead; Obsolete; Badly spread; Often requested | Iliyolala; Ya zamani; Isiyogawanywa vizuri; Inayoulizwa sana'),
  g('Prix et marge | Pricing and margin | Bei na faida', 'Un vieux prix d’achat cache une perte. | An old purchase price hides a loss. | Bei ya zamani ya ununuzi huficha hasara.', 'Prix incohérents; Simulation; Marge par qualité; Recommandations | Inconsistent prices; Simulation; Margin by quality; Recommendations | Bei zisizolingana; Majaribio; Faida kwa ubora; Mapendekezo'),
  g('Fournisseurs | Suppliers | Wasambazaji', 'Compter ce qui revient, pas seulement ce qui arrive. | Count what comes back, not only what arrives. | Hesabu kinachorudi, si kinachofika tu.', 'Fiabilité; Défauts; Délais; Dépendance | Reliability; Defects; Lead times; Dependency | Uaminifu; Kasoro; Muda; Utegemezi'),
  g('Clients et garages | Customers and garages | Wateja na karakana', 'Un garage silencieux achète peut-être ailleurs. | A silent garage may be buying elsewhere. | Karakana iliyo kimya huenda inanunua kwingine.', 'Besoins récurrents; Inactivité; Paiements; Compléments | Recurring needs; Inactivity; Payments; Add-ons | Mahitaji ya kawaida; Ukimya; Malipo; Vya ziada'),
  g('Direction | Management | Uongozi', 'Une nouvelle marque à référencer ? Regardons. | A new brand to list? Let’s look. | Chapa mpya ya kuorodhesha? Tuangalie.', 'Priorités; Écarts; Scénarios; Rapports | Priorities; Gaps; Scenarios; Reports | Vipaumbele; Tofauti; Mazingira; Ripoti'),
];
export const COPILOT = [
  group('Au comptoir | At the counter | Kwenye kaunta', 'Quelle pièce équivalente avons-nous en stock ?; Cette référence a-t-elle été remplacée ?; Quel magasin possède la dernière ? | Which equivalent do we have in stock?; Has this reference been superseded?; Which store has the last one? | Mbadala gani tunao?; Je, rejea hii imebadilishwa?; Duka gani lina ya mwisho?'),
  group('À l’achat | When buying | Wakati wa kununua', 'Quelles références risquent la rupture ?; Quelles pièces nous a-t-on demandées en vain ?; Quel fournisseur a le moins de défauts ? | Which references risk running out?; Which parts were requested in vain?; Which supplier has the fewest defects? | Rejea zipi ziko hatarini kuisha?; Vipuri gani viliulizwa bila kupatikana?; Msambazaji gani ana kasoro chache?'),
  group('En fin de mois | At month end | Mwisho wa mwezi', 'Quelles pièces reviennent trop souvent ?; Quels garages n’achètent plus ?; Que faut-il solder ? | Which parts come back too often?; Which garages have stopped buying?; What should be cleared? | Vipuri vipi hurudi sana?; Karakana zipi hazinunui tena?; Nini kipunguzwe bei?'),
];
export const RULES = [
  row('Stock sous le minimum | Stock below minimum | Hifadhi chini ya kiwango', 'Un achat est suggéré | A purchase is suggested | Ununuzi hupendekezwa'),
  row('Référence remplacée | Reference superseded | Rejea imebadilishwa', 'Le lien vers la nouvelle est créé | A link to the new one is created | Kiungo cha mpya huundwa'),
  row('Recherche sans résultat | Search with no result | Utafutaji bila matokeo', 'La demande est gardée pour l’acheteur | The request is kept for the buyer | Ombi huhifadhiwa kwa mnunuzi'),
  row('Compatibilité douteuse | Doubtful fitment | Ulinganifu wenye shaka', 'Le vendeur est averti avant l’encaissement | The seller is warned before payment | Muuzaji huonywa kabla ya malipo'),
  row('Pièce attendue reçue | Awaited part received | Kipuri kilichosubiriwa kimefika', 'Le client est prévenu | The customer is told | Mteja hujulishwa'),
  row('Devis sans réponse | Unanswered quote | Makadirio bila jibu', 'Une relance est proposée | A reminder is suggested | Kikumbusho hupendekezwa'),
  row('Commande urgente | Urgent order | Oda ya dharura', 'Elle passe en tête de préparation | It goes to the front of picking | Hutangulia maandalizi'),
  row('Fournisseur en retard | Late supplier | Msambazaji amechelewa', 'Les clients concernés sont listés | Affected customers are listed | Wateja husika huorodheshwa'),
  row('Échéance d’un garage | Garage due date | Tarehe ya malipo ya karakana', 'Le relevé est préparé | The statement is prepared | Taarifa huandaliwa'),
  row('Retours répétés | Repeated returns | Marejesho ya kujirudia', 'La référence est mise en contrôle | The reference is put under review | Rejea huwekwa chini ya ukaguzi'),
  row('Pièce immobile | Part not moving | Kipuri hakiuziki', 'Transfert ou solde est étudié | A transfer or clearance is considered | Uhamisho au punguzo huangaliwa'),
  row('Remise trop forte | Discount too high | Punguzo kubwa mno', 'Un responsable valide | A manager approves | Msimamizi huidhinisha'),
];
export const OFFERS = [
  e('Petit magasin | Small shop | Duka dogo', same('Okapi Auto Parts Lite'), 'Vos références en ordre, votre comptoir rapide. | References in order, a fast counter. | Rejea kwa mpangilio, kaunta ya haraka.', 'Catalogue et références; Recherche; Stock et casiers; Ventes et caisse; Rapports essentiels | Catalogue and references; Search; Stock and bins; Sales and till; Essential reports | Orodha na rejea; Utafutaji; Hifadhi na visanduku; Mauzo na kaunta; Ripoti muhimu'),
  e('Magasin spécialisé | Specialist shop | Duka maalumu', same('Okapi Auto Parts Professional'), 'Le véhicule au centre, les garages à portée. | The vehicle at the centre, garages within reach. | Gari katikati, karakana karibu.', 'Véhicules et compatibilités; Équivalences; Garages et crédit; Devis et commandes; Retours et garanties | Vehicles and fitments; Equivalents; Garages and credit; Quotes and orders; Returns and warranties | Magari na ulinganifu; Mbadala; Karakana na mkopo; Makadirio na oda; Marejesho na dhamana'),
  e('Plusieurs comptoirs | Several counters | Kaunta kadhaa', same('Okapi Auto Parts Business / Advanced'), 'La pièce trouvée ailleurs, livrée ici. | The part found there, delivered here. | Kipuri kimepatikana kule, kinafika hapa.', 'Multi-magasins; Importation; Portail garages; Vente en ligne; Intelligence avancée | Multi-store; Imports; Garage portal; Online sales; Advanced intelligence | Maduka mengi; Uagizaji; Lango la karakana; Mauzo mtandaoni; Intelligence ya juu'),
  e('Réseaux et importateurs | Networks and importers | Mitandao na waagizaji', same('Okapi Auto Parts Enterprise'), 'Un référentiel commun pour tout un pays. | A common reference for a whole country. | Rejista moja kwa nchi nzima.', 'Référentiel central; Plateformes; Contrôles avancés; Intégrations; Accompagnement dédié | Central reference; Platforms; Advanced controls; Integrations; Dedicated support | Rejista kuu; Vituo; Udhibiti wa juu; Muunganisho; Msaada maalumu'),
];
export const ONBOARDING = [
  step('Visiter les allées | Walk the aisles | Tembelea njia', 'Vos familles, vos habitudes. | Your families, your habits. | Familia na mazoea yako.'),
  step('Nettoyer les références | Clean the references | Safisha rejea', 'Doublons, codes, unités. | Duplicates, codes, units. | Marudio, misimbo, vipimo.'),
  step('Relier les véhicules | Link the vehicles | Unganisha magari', 'Les plus demandés d’abord. | The most requested first. | Yanayoulizwa zaidi kwanza.'),
  step('Adresser les casiers | Address the bins | Weka anwani za visanduku', 'Une étiquette par place. | One label per place. | Lebo moja kwa kila mahali.'),
  step('Compter | Count | Hesabu', 'Allée par allée. | Aisle by aisle. | Njia kwa njia.'),
  step('Reprendre les garages | Bring in garages | Hamisha karakana', 'Tarifs, soldes, plafonds. | Rates, balances, limits. | Bei, madeni, vikomo.'),
  step('Former au comptoir | Train at the counter | Funza kaunta', 'Avec de vraies demandes. | With real requests. | Kwa maombi halisi.'),
  step('Démarrer | Start | Anza', 'Et corriger vite ce qui frotte. | And quickly fix what rubs. | Na kurekebisha haraka.'),
];
export const GROWTH = [
  e('Un comptoir | One counter | Kaunta moja', 'Magasin de quartier | Neighbourhood shop | Duka la mtaani', 'Vous reconnaissez les voitures au bruit. | You recognise cars by their sound. | Unatambua magari kwa sauti.', 'Références; Casiers; Caisse | References; Bins; Till | Rejea; Visanduku; Kaunta'),
  e('Des garages | Garages | Karakana', 'Fournisseur professionnel | Professional supplier | Msambazaji wa kitaalamu', 'Vos clients réparent, vous leur faites gagner du temps. | Your customers repair, you save them time. | Wateja wako hurekebisha, unawaokolea muda.', 'Comptes; Livraison; Portail | Accounts; Delivery; Portal | Akaunti; Uwasilishaji; Lango'),
  e('Des magasins | Several stores | Maduka kadhaa', 'Réseau régional | Regional network | Mtandao wa kanda', 'Les pièces lentes trouvent une autre ville. | Slow parts find another town. | Vipuri vinavyokaa hupata mji mwingine.', 'Transferts; Stock partagé; Achats communs | Transfers; Shared stock; Joint buying | Uhamisho; Hifadhi ya pamoja; Ununuzi wa pamoja'),
  e('Des arrivages | Import flows | Mizigo ya nje', 'Importateur et distributeur | Importer and distributor | Mwagizaji na msambazaji', 'Votre référentiel devient celui de vos revendeurs. | Your reference becomes your resellers’ own. | Rejista yako huwa ya wauzaji wako.', 'Importation; Plateforme; Revendeurs | Imports; Platform; Resellers | Uagizaji; Kituo; Wauzaji'),
];
export const GOVERNANCE = [
  row('Références et compatibilités | References and fitments | Rejea na ulinganifu', 'Une équipe catalogue, pour tous | A catalogue team, for everyone | Timu ya orodha, kwa wote'),
  row('Niveaux de qualité | Quality levels | Viwango vya ubora', 'Le siège | Head office | Makao makuu'),
  row('Prix comptoir | Counter prices | Bei za kaunta', 'Chaque magasin, dans une fourchette | Each store, within a range | Kila duka, ndani ya mipaka'),
  row('Crédit des garages | Garage credit | Mkopo wa karakana', 'La finance | Finance | Fedha'),
  row('Pièces suspectes | Suspicious parts | Vipuri vya kutiliwa shaka', 'Le contrôle, avec retrait immédiat | Control, with immediate withdrawal | Udhibiti, kwa kuondoa mara moja'),
];
