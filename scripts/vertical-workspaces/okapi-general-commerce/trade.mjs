/** What sets the product apart: packaging units, trade terms, credit, import costs and distribution (file §2.3 to §2.5, §5.1, §5.4, §5.6 to §5.9, §6.3, §7.3). */
import { group, row, step, t } from '../dsl.mjs';

const g = (title, text, lines) => group(title, lines, { text: t(text) });

export const UNITS = [
  row('Unité | Unit | Kipande', 'La plus petite quantité vendue. | The smallest quantity sold. | Kiasi kidogo zaidi kinachouzwa.', 'Vente au détail, au comptoir | Retail sale, at the counter | Mauzo ya rejareja, kaunta'),
  row('Paquet | Pack | Pakiti', '10 unités | 10 units | Vipande 10', 'Détail et demi-gros | Retail and semi-wholesale | Rejareja na nusu jumla'),
  row('Carton | Carton | Katoni', '24 paquets, soit 240 unités | 24 packs, or 240 units | Pakiti 24, yaani vipande 240', 'Vente en gros, commande de revendeur | Wholesale, reseller order | Jumla, oda ya muuzaji'),
  row('Palette | Pallet | Paleti', '40 cartons, soit 9 600 unités | 40 cartons, or 9,600 units | Katoni 40, yaani vipande 9,600', 'Achat fournisseur, transfert, distribution | Supplier purchase, transfer, distribution | Ununuzi kwa msambazaji, uhamisho, usambazaji'),
];
export const TRADE_DOMAINS = [
  g('Tarifs par client et par volume | Prices by customer and volume | Bei kwa mteja na kiasi', 'Le bon prix s’applique sans chercher dans un cahier. | The right price applies without searching a notebook. | Bei sahihi hutumika bila kutafuta kwenye daftari.',
    'Prix standard, demi-gros et gros; Prix revendeur, professionnel et contractuel; Prix par quantité, établissement et canal; Remises fixes ou en pourcentage; Offres groupées et tarifs par période; Règle de marge minimale; Changements de prix suivis et validés | Standard, semi-wholesale and wholesale prices; Reseller, professional and contract prices; Prices by quantity, location and channel; Fixed or percentage discounts; Bundles and period prices; Minimum margin rule; Price changes tracked and approved | Bei ya kawaida, nusu jumla na jumla; Bei ya wauzaji, wataalamu na ya mkataba; Bei kwa kiasi, tawi na njia; Punguzo la kiasi au asilimia; Vifurushi na bei za kipindi; Kanuni ya faida ya chini; Mabadiliko ya bei hufuatiliwa na kuidhinishwa'),
  g('Clients professionnels | Business customers | Wateja wa biashara', 'Chaque compte a ses conditions, connues de toute l’équipe. | Each account has its terms, known to the whole team. | Kila akaunti ina masharti yake, yanayojulikana na timu nzima.',
    'Contacts, adresses et établissements; Identifiants fiscaux ou commerciaux; Tarifs et remises négociés; Conditions et échéances de paiement; Commandes récurrentes; Historique et solde; Commercial responsable du portefeuille | Contacts, addresses and locations; Tax or business identifiers; Negotiated prices and discounts; Payment terms and due dates; Recurring orders; History and balance; Sales representative in charge | Mawasiliano, anwani na matawi; Vitambulisho vya kodi au biashara; Bei na punguzo zilizojadiliwa; Masharti na tarehe za malipo; Oda za kujirudia; Historia na salio; Afisa mauzo anayehusika'),
  g('Crédit commercial | Trade credit | Mkopo wa biashara', 'Vendre à crédit en sachant jusqu’où aller. | Sell on credit knowing how far to go. | Uza kwa mkopo ukijua kikomo.',
    'Plafond par client; Acomptes et règlements partiels; Factures impayées et retards; Relances et promesses de paiement; Historique des incidents; Exposition par client; Autorisation au-delà des limites | Limit per customer; Deposits and partial payments; Unpaid and late invoices; Reminders and promises to pay; Incident history; Exposure per customer; Authorisation beyond the limits | Kikomo kwa mteja; Malipo ya awali na ya sehemu; Ankara zisizolipwa na zilizochelewa; Vikumbusho na ahadi za kulipa; Historia ya matukio; Hatari kwa mteja; Idhini zaidi ya kikomo'),
  g('Préparation des commandes | Order preparation | Maandalizi ya oda', 'Une commande de cent lignes se contrôle ligne par ligne. | A hundred-line order is checked line by line. | Oda ya mistari mia hukaguliwa mstari kwa mstari.',
    'Allocation et réservation des marchandises; Prélèvement et contrôle; Emballage et étiquetage; Remise au client ou expédition; Reliquats suivis; Preuve de livraison | Allocation and reservation of goods; Picking and checking; Packing and labelling; Handover or shipping; Back orders followed; Proof of delivery | Kugawa na kuhifadhi bidhaa; Kukusanya na kukagua; Kufunga na kuweka lebo; Kukabidhi au kusafirisha; Mabaki ya oda hufuatiliwa; Uthibitisho wa uwasilishaji'),
  g('Distribution et tournées | Distribution and rounds | Usambazaji na safari', 'Du dépôt au revendeur, chaque arrêt a un statut. | From depot to reseller, every stop has a status. | Kutoka ghala hadi muuzaji, kila kituo kina hali.',
    'Zones de livraison et tournées; Chauffeurs et véhicules affectés; Livraisons partielles et échecs; Retours de livraison; Paiement à la livraison; Rapprochement avec la facturation | Delivery areas and rounds; Drivers and vehicles assigned; Partial and failed deliveries; Delivery returns; Payment on delivery; Comparison with invoicing | Maeneo na safari za uwasilishaji; Madereva na magari yaliyogawiwa; Uwasilishaji wa sehemu na ulioshindikana; Marejesho; Malipo wakati wa kupokea; Ulinganisho na ankara'),
  g('Force de vente et réseau | Sales force and network | Timu ya mauzo na mtandao', 'Des commerciaux sur le terrain, des résultats par territoire. | Representatives in the field, results by territory. | Maafisa mauzo uwanjani, matokeo kwa eneo.',
    'Portefeuilles clients et visites; Prise de commandes et devis; Objectifs commerciaux; Commandes des revendeurs; Suivi des encaissements; Performances territoriales | Customer portfolios and visits; Orders and quotes; Sales targets; Reseller orders; Collections followed; Performance by territory | Wateja na ziara; Oda na nukuu; Malengo ya mauzo; Oda za wauzaji; Ufuatiliaji wa makusanyo; Utendaji kwa eneo'),
];
export const LANDED_COST = [
  row('Prix fournisseur | Supplier price | Bei ya msambazaji', 'La commande d’importation, dans la devise du fournisseur. | The import order, in the supplier’s currency. | Oda ya kuagiza, kwa sarafu ya msambazaji.'),
  row('Change | Exchange rate | Ubadilishaji fedha', 'Le cours retenu pour convertir l’achat. | The rate used to convert the purchase. | Kiwango kinachotumika kubadilisha ununuzi.'),
  row('Transport et assurance | Freight and insurance | Usafirishaji na bima', 'Les frais de l’expédition, répartis sur les marchandises. | Shipment costs, spread over the goods. | Gharama za shehena, hugawanywa kwa bidhaa.'),
  row('Douane et frais annexes | Customs and related costs | Forodha na gharama nyingine', 'Les montants réellement supportés, ajoutés au coût. | The amounts actually paid, added to the cost. | Kiasi kilicholipwa, huongezwa kwenye gharama.'),
  row('Écarts de réception | Receiving differences | Tofauti za mapokezi', 'Manquants et marchandises endommagées, constatés à l’arrivée. | Missing and damaged goods, noted on arrival. | Bidhaa zilizopungua au kuharibika, huandikwa zinapofika.'),
  row('Coût réel d’acquisition | Actual acquisition cost | Gharama halisi ya upatikanaji', 'La base de la valeur du stock, du prix de vente et de la marge. | The basis for stock value, selling price and margin. | Msingi wa thamani ya hifadhi, bei ya kuuza na faida.'),
];
export const WHOLESALE = [
  step('Reconnaître le client | Recognise the customer | Tambua mteja', 'Le compte professionnel est ouvert. | The business account is opened. | Akaunti ya biashara hufunguliwa.'),
  step('Lire ses conditions | Read the terms | Soma masharti', 'Remises, échéances, plafond. | Discounts, due dates, limit. | Punguzo, tarehe, kikomo.'),
  step('Appliquer son tarif | Apply the price list | Tumia bei yake', 'Le prix suit le client et la quantité. | The price follows customer and quantity. | Bei hufuata mteja na kiasi.'),
  step('Saisir la commande | Enter the order | Ingiza oda', 'En cartons, paquets ou unités. | In cartons, packs or units. | Kwa katoni, pakiti au vipande.'),
  step('Vérifier le stock | Check stock | Kagua hifadhi', 'Disponible, réservé, en transit. | Available, reserved, in transit. | Iliyopo, iliyohifadhiwa, njiani.'),
  step('Contrôler le crédit | Check credit | Kagua mkopo', 'Le dépassement demande un accord. | Going over the limit needs approval. | Kuzidi kikomo huhitaji idhini.'),
  step('Valider | Approve | Idhinisha', 'L’accord commercial est donné. | Commercial approval is given. | Idhini ya kibiashara hutolewa.'),
  step('Réserver | Reserve | Hifadhi', 'Les marchandises ne sont plus promises à d’autres. | The goods are no longer promised to others. | Bidhaa hazitolewi kwa wengine.'),
  step('Préparer | Pick | Andaa', 'Prélèvement par emplacement. | Picking by location. | Kukusanya kwa eneo.'),
  step('Contrôler | Check | Hakiki', 'Quantités et conditionnements. | Quantities and packaging. | Kiasi na vifungashio.'),
  step('Facturer | Invoice | Toa ankara', 'La facture reprend la commande. | The invoice follows the order. | Ankara hufuata oda.'),
  step('Livrer ou remettre | Deliver or hand over | Wasilisha au kabidhi', 'Avec bon de livraison. | With a delivery note. | Kwa hati ya uwasilishaji.'),
  step('Encaisser | Collect | Pokea malipo', 'Tout de suite ou à l’échéance. | Now or on the due date. | Sasa au tarehe iliyopangwa.'),
  step('Suivre le solde | Follow the balance | Fuatilia salio', 'Le compte client reste juste. | The customer account stays accurate. | Akaunti ya mteja hubaki sahihi.'),
];
export const ON_ORDER = [
  step('Demande | Request | Ombi', 'Le client décrit son besoin. | The customer describes the need. | Mteja hueleza hitaji.'),
  step('Disponibilité | Availability | Upatikanaji', 'Stock, transfert ou achat. | Stock, transfer or purchase. | Hifadhi, uhamisho au ununuzi.'),
  step('Proposition | Proposal | Pendekezo', 'Prix et délai sont annoncés. | Price and lead time are given. | Bei na muda hutajwa.'),
  step('Confirmation | Confirmation | Uthibitisho', 'Acompte possible. | Deposit possible. | Malipo ya awali yanawezekana.'),
  step('Réservation | Reservation | Kuhifadhi', 'La marchandise est mise de côté. | The goods are set aside. | Bidhaa hutengwa.'),
  step('Préparation | Preparation | Maandalizi', 'La commande est constituée. | The order is assembled. | Oda hukusanywa.'),
  step('Livraison ou retrait | Delivery or pick-up | Uwasilishaji au kuchukua', 'Le client est prévenu. | The customer is notified. | Mteja huarifiwa.'),
  step('Facturation | Invoicing | Ankara', 'L’acompte est déduit. | The deposit is deducted. | Malipo ya awali hupunguzwa.'),
  step('Encaissement | Payment | Malipo', 'La commande est soldée. | The order is settled. | Oda hukamilika.'),
];
