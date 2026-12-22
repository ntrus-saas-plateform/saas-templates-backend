/** Workflows (file §6), management (§7, §8) and the experience of each role (§16). */
import { group, row, step, t } from '../dsl.mjs';

const g = (title, text, lines) => group(title, lines, { text: t(text) });

export const SUPPLY = [
  step('Repérer le besoin | Spot the need | Tambua hitaji', 'Un seuil atteint, une demande, une saison. | A threshold reached, a request, a season. | Kiwango kimefikiwa, ombi au msimu.'),
  step('Analyser | Analyse | Chambua', 'Stocks et ventes sont relus. | Stock and sales are reviewed. | Hifadhi na mauzo hupitiwa.'),
  step('Demander | Request | Omba', 'La demande d’achat est préparée. | The purchase request is prepared. | Ombi la ununuzi huandaliwa.'),
  step('Consulter | Consult | Wasiliana', 'Les fournisseurs sont sollicités. | Suppliers are contacted. | Wasambazaji huulizwa.'),
  step('Comparer | Compare | Linganisha', 'Prix, délais, conditions. | Prices, lead times, terms. | Bei, muda, masharti.'),
  step('Valider | Approve | Idhinisha', 'La commande reçoit son accord. | The order is approved. | Oda huidhinishwa.'),
  step('Transmettre | Send | Tuma', 'Le fournisseur reçoit le bon. | The supplier receives the order. | Msambazaji hupokea oda.'),
  step('Suivre | Track | Fuatilia', 'Le retard se voit tôt. | A delay shows early. | Ucheleweshaji huonekana mapema.'),
  step('Réceptionner | Receive | Pokea', 'En une ou plusieurs fois. | In one or several deliveries. | Mara moja au zaidi.'),
  step('Contrôler | Check | Kagua', 'Quantités et qualité. | Quantities and quality. | Kiasi na ubora.'),
  step('Valider la réception | Approve the receipt | Idhinisha mapokezi', 'Manquants, substitutions et écarts de prix sont notés. | Missing items, substitutions and price differences are recorded. | Upungufu, mbadala na tofauti za bei huandikwa.'),
  step('Mettre en stock | Put in stock | Weka hifadhini', 'Les quantités sont à jour. | Quantities are up to date. | Kiasi husasishwa.'),
  step('Rapprocher la facture | Match the invoice | Linganisha ankara', 'Commandé, reçu, facturé. | Ordered, received, invoiced. | Kilichoagizwa, kupokelewa na kudaiwa.'),
  step('Programmer le règlement | Schedule payment | Panga malipo', 'L’échéance est inscrite. | The due date is recorded. | Tarehe ya malipo huandikwa.'),
];
export const RETAIL_SALE = [
  step('Accueillir | Welcome | Karibisha', 'Le client arrive en caisse. | The customer reaches the till. | Mteja hufika kaunta.'),
  step('Identifier | Identify | Tambua', 'Code-barres ou recherche. | Barcode or search. | Msimbopau au utafutaji.'),
  step('Vérifier le prix | Check the price | Kagua bei', 'Celui du jour, celui du magasin. | Today’s price, in this store. | Bei ya leo, ya duka hili.'),
  step('Remplir le panier | Fill the basket | Jaza kikapu', 'Quantités et conditionnements. | Quantities and packaging. | Kiasi na vifungashio.'),
  step('Appliquer la remise | Apply the discount | Weka punguzo', 'Dans la limite autorisée. | Within the allowed limit. | Ndani ya kikomo.'),
  step('Valider | Confirm | Thibitisha', 'Le total est annoncé. | The total is announced. | Jumla hutajwa.'),
  step('Encaisser | Take payment | Pokea malipo', 'Un ou plusieurs moyens. | One or several methods. | Njia moja au zaidi.'),
  step('Remettre le reçu | Give the receipt | Toa risiti', 'Reçu ou facture. | Receipt or invoice. | Risiti au ankara.'),
  step('Déduire le stock | Deduct stock | Punguza hifadhi', 'Sans ressaisie. | No re-entry. | Bila kuingiza tena.'),
  step('Enregistrer | Record | Sajili', 'La vente rejoint les résultats. | The sale joins the results. | Mauzo huingia kwenye matokeo.'),
];
export const TRANSFER = [
  step('Demander | Request | Omba', 'Un site a besoin de marchandises. | A site needs goods. | Tawi linahitaji bidhaa.'),
  step('Choisir l’expéditeur | Choose the sender | Chagua mtumaji', 'Le site qui peut donner. | The site that can supply. | Tawi linaloweza kutoa.'),
  step('Désigner le destinataire | Set the recipient | Weka mpokeaji', 'Magasin ou dépôt. | Store or depot. | Duka au depo.'),
  step('Vérifier | Check | Hakiki', 'La disponibilité est confirmée. | Availability is confirmed. | Upatikanaji huthibitishwa.'),
  step('Valider | Approve | Idhinisha', 'Un responsable donne son accord. | A manager agrees. | Msimamizi hukubali.'),
  step('Préparer | Prepare | Andaa', 'Les quantités sont réunies. | Quantities are gathered. | Kiasi hukusanywa.'),
  step('Expédier | Ship | Safirisha', 'Le stock passe en transit. | Stock moves to in transit. | Hifadhi huwa njiani.'),
  step('Recevoir | Receive | Pokea', 'Le site destinataire confirme. | The recipient site confirms. | Tawi lengwa huthibitisha.'),
  step('Compter | Count | Hesabu', 'Envoyé et reçu sont comparés. | Sent and received are compared. | Kilichotumwa na kupokelewa hulinganishwa.'),
  step('Traiter l’écart | Handle the difference | Shughulikia tofauti', 'Il a une cause et un responsable. | It has a cause and an owner. | Ina sababu na mhusika.'),
  step('Mettre à jour | Update | Sasisha', 'Les deux stocks sont justes. | Both stocks are right. | Hifadhi zote mbili ni sahihi.'),
];
export const DELIVERY = [
  step('Confirmer | Confirm | Thibitisha', 'La commande peut partir. | The order can leave. | Oda inaweza kuondoka.'),
  step('Préparer | Prepare | Andaa', 'Les produits sont réunis. | Products are gathered. | Bidhaa hukusanywa.'),
  step('Vérifier les colis | Check the parcels | Kagua vifurushi', 'Contenu et nombre. | Contents and number. | Yaliyomo na idadi.'),
  step('Créer la livraison | Create the delivery | Unda uwasilishaji', 'Adresse et instructions. | Address and instructions. | Anwani na maelekezo.'),
  step('Affecter le chauffeur | Assign the driver | Mpangie dereva', 'Avec son véhicule. | With a vehicle. | Pamoja na gari.'),
  step('Organiser la tournée | Plan the round | Panga safari', 'L’ordre des arrêts. | The order of stops. | Mpangilio wa vituo.'),
  step('Partir | Leave | Ondoka', 'Le départ est enregistré. | Departure is recorded. | Kuondoka husajiliwa.'),
  step('Livrer | Deliver | Wasilisha', 'En totalité ou en partie. | In full or in part. | Yote au sehemu.'),
  step('Faire confirmer | Get confirmation | Pata uthibitisho', 'La preuve est conservée. | Proof is kept. | Uthibitisho huhifadhiwa.'),
  step('Encaisser si besoin | Collect if needed | Pokea malipo ikihitajika', 'Paiement à la livraison. | Payment on delivery. | Malipo wakati wa kupokea.'),
  step('Rapporter le reste | Bring back the rest | Rudisha kilichobaki', 'Le non-livré revient en stock. | Undelivered goods return to stock. | Kisichowasilishwa hurudi hifadhini.'),
  step('Clôturer | Close | Funga', 'Tournée et factures concordent. | Round and invoices agree. | Safari na ankara hulingana.'),
];
export const RETURNS = [
  step('Retrouver la vente | Find the sale | Tafuta mauzo', 'Détail, gros ou livraison. | Retail, wholesale or delivery. | Rejareja, jumla au uwasilishaji.'),
  step('Noter le motif | Record the reason | Andika sababu', 'Il est choisi, puis précisé. | It is chosen, then detailed. | Huchaguliwa, kisha huelezwa.'),
  step('Examiner | Inspect | Kagua', 'L’état du produit est constaté. | The product’s condition is noted. | Hali ya bidhaa huandikwa.'),
  step('Décider | Decide | Amua', 'Remise en stock, quarantaine ou déclassement. | Restock, quarantine or downgrade. | Kurudisha hifadhini, karantini au kushusha daraja.'),
  step('Régler | Settle | Lipa', 'Avoir ou remboursement. | Credit note or refund. | Hati ya mkopo au kurejesha fedha.'),
  step('Mettre à jour | Update | Sasisha', 'Les quantités suivent la décision. | Quantities follow the decision. | Kiasi hufuata uamuzi.'),
  step('Garder la trace | Keep the trace | Hifadhi kumbukumbu', 'L’opération reste consultable. | The operation stays available. | Shughuli hubaki kuonekana.'),
];
export const EXCEPTIONS = [
  row('Stock insuffisant | Insufficient stock | Hifadhi haitoshi', 'Transfert, achat ou livraison partielle proposés. | Transfer, purchase or partial delivery proposed. | Uhamisho, ununuzi au uwasilishaji wa sehemu hupendekezwa.'),
  row('Prix non défini | Missing price | Bei haijawekwa', 'La ligne attend un prix validé. | The line waits for an approved price. | Mstari husubiri bei iliyoidhinishwa.'),
  row('Remise au-delà du seuil | Discount above the limit | Punguzo zaidi ya kikomo', 'Un responsable accepte ou refuse. | A manager accepts or refuses. | Msimamizi hukubali au hukataa.'),
  row('Crédit non autorisé ou plafond dépassé | Credit not allowed or limit exceeded | Mkopo usioruhusiwa au kikomo kimezidi', 'La vente demande un accord, ou un acompte. | The sale needs approval, or a deposit. | Mauzo huhitaji idhini au malipo ya awali.'),
  row('Écart de réception | Receiving difference | Tofauti ya mapokezi', 'Quantité justifiée, réclamation fournisseur possible. | Quantity justified, supplier claim possible. | Kiasi huelezwa, malalamiko kwa msambazaji yanawezekana.'),
  row('Produit endommagé | Damaged product | Bidhaa iliyoharibika', 'Isolé, évalué, puis déclassé ou retourné. | Isolated, assessed, then downgraded or returned. | Hutengwa, hutathminiwa, kisha hushushwa au hurudishwa.'),
  row('Transfert non confirmé | Unconfirmed transfer | Uhamisho usiothibitishwa', 'Le stock reste en transit et le site est relancé. | Stock stays in transit and the site is reminded. | Hifadhi hubaki njiani na tawi hukumbushwa.'),
  row('Livraison échouée | Failed delivery | Uwasilishaji ulioshindikana', 'Motif enregistré, nouvelle date ou retour. | Reason recorded, new date or return. | Sababu huandikwa, tarehe mpya au kurudisha.'),
  row('Différence de caisse | Till difference | Tofauti ya kaunta', 'Justifiée avant la validation de la clôture. | Justified before the closing is approved. | Huelezwa kabla ya kuidhinisha ufungaji.'),
  row('Retour hors délai | Late return | Rejesho lililochelewa', 'Refus ou accord exceptionnel. | Refusal or exceptional approval. | Kukataa au idhini maalumu.'),
  row('Facture fournisseur non conforme | Non-matching supplier invoice | Ankara isiyolingana', 'Le règlement attend la correction. | Payment waits for the correction. | Malipo husubiri marekebisho.'),
];

export const DASHBOARDS = [
  g('Direction | Management | Uongozi', 'Où en est l’entreprise ce matin. | Where the business stands this morning. | Biashara iko wapi asubuhi hii.', 'Chiffre d’affaires; Ventes du jour et du mois; Marge brute; Valeur des stocks; Créances et dettes; Achats et dépenses; Trésorerie | Revenue; Daily and monthly sales; Gross margin; Stock value; Receivables and payables; Purchases and expenses; Cash position | Mapato; Mauzo ya siku na mwezi; Faida ghafi; Thamani ya hifadhi; Madai na madeni; Ununuzi na matumizi; Hali ya fedha'),
  g('Ventes | Sales | Mauzo', 'Ce qui se vend, où, et par qui. | What sells, where, and by whom. | Kinachouzwa, wapi, na nani.', 'Transactions et panier moyen; Unités vendues; Ventes par produit et catégorie; Ventes par vendeur, site et canal; Taux de remise et de retour | Transactions and average basket; Units sold; Sales by product and category; Sales by seller, site and channel; Discount and return rates | Miamala na wastani wa kikapu; Vipande vilivyouzwa; Mauzo kwa bidhaa na kundi; Mauzo kwa muuzaji, tawi na njia; Viwango vya punguzo na marejesho'),
  g('Gros et distribution | Wholesale and distribution | Jumla na usambazaji', 'Le réseau, commande après commande. | The network, order after order. | Mtandao, oda baada ya oda.', 'Volumes et valeur des commandes; Ventes par revendeur et commercial; Commandes en attente ou non livrées; Créances et retards; Territoires; Rentabilité par client | Volume and value of orders; Sales by reseller and representative; Pending or undelivered orders; Receivables and delays; Territories; Profitability per customer | Kiasi na thamani ya oda; Mauzo kwa muuzaji na afisa; Oda zinazosubiri au zisizowasilishwa; Madai na ucheleweshaji; Maeneo; Faida kwa mteja'),
  g('Stocks | Stock | Hifadhi', 'Ce qui tourne et ce qui dort. | What moves and what sleeps. | Kinachotoka na kilicholala.', 'Valeur et références actives; Ruptures et seuils; Surstocks et stock dormant; Rotation et couverture; Meilleures et moins bonnes ventes; Pertes et écarts | Value and active references; Shortages and thresholds; Overstock and dormant stock; Turnover and coverage; Best and worst sellers; Losses and differences | Thamani na bidhaa hai; Upungufu na viwango; Hifadhi iliyozidi na iliyolala; Mzunguko na muda; Zinazouzwa zaidi na kidogo; Upotevu na tofauti'),
  g('Achats | Purchasing | Ununuzi', 'Les fournisseurs jugés sur les faits. | Suppliers judged on facts. | Wasambazaji hupimwa kwa ukweli.', 'Achats par période et fournisseur; Évolution des prix; Commandes en attente et retards; Réceptions partielles; Factures non réglées; Délais moyens | Purchases by period and supplier; Price changes; Pending orders and delays; Partial receipts; Unpaid invoices; Average lead times | Ununuzi kwa kipindi na msambazaji; Mabadiliko ya bei; Oda zinazosubiri na ucheleweshaji; Mapokezi ya sehemu; Ankara zisizolipwa; Muda wa wastani'),
  g('Finance | Finance | Fedha', 'Les entrées, les sorties et ce qu’elles laissent. | Money in, money out and what remains. | Kinachoingia, kinachotoka na kinachobaki.', 'Marge brute; Créances et dettes; Règlements reçus et effectués; Trésorerie et dépenses; Rentabilité par site et catégorie | Gross margin; Receivables and payables; Payments received and made; Cash and expenses; Profitability by site and category | Faida ghafi; Madai na madeni; Malipo yaliyopokelewa na kufanywa; Fedha na matumizi; Faida kwa tawi na kundi'),
  g('Clients | Customers | Wateja', 'Ceux qui reviennent, ceux qui s’éloignent. | Those who return, those drifting away. | Wanaorudi na wanaoondoka.', 'Nouveaux, actifs, récurrents et inactifs; Fréquence et valeur moyenne; Chiffre d’affaires par client; Soldes et retards; Évolution du portefeuille | New, active, returning and inactive; Frequency and average value; Revenue per customer; Balances and delays; Portfolio changes | Wapya, hai, wanaorudi na wasio hai; Mara na thamani ya wastani; Mapato kwa mteja; Salio na ucheleweshaji; Mabadiliko ya orodha'),
];
export const KPIS = [
  row('Chiffre d’affaires | Revenue | Mapato', 'Mesurer les ventes | Measure sales | Kupima mauzo'),
  row('Marge brute | Gross margin | Faida ghafi', 'Évaluer la rentabilité commerciale | Assess commercial profitability | Kutathmini faida ya biashara'),
  row('Taux de marge | Margin rate | Kiwango cha faida', 'Comparer les produits | Compare products | Kulinganisha bidhaa'),
  row('Rotation des stocks | Stock turnover | Mzunguko wa hifadhi', 'Mesurer la vitesse d’écoulement | Measure how fast goods move | Kupima kasi ya kutoka'),
  row('Couverture de stock | Stock coverage | Muda wa hifadhi', 'Anticiper les ruptures | Anticipate shortages | Kutabiri upungufu'),
  row('Taux de rupture | Out-of-stock rate | Kiwango cha upungufu', 'Mesurer les indisponibilités | Measure unavailability | Kupima ukosefu wa bidhaa'),
  row('Stock dormant | Dormant stock | Hifadhi iliyolala', 'Identifier le capital immobilisé | Identify tied-up capital | Kutambua mtaji uliofungwa'),
  row('Panier moyen | Average basket | Wastani wa kikapu', 'Comprendre la valeur des transactions | Understand transaction value | Kuelewa thamani ya miamala'),
  row('Délai d’approvisionnement | Supply lead time | Muda wa ugavi', 'Mesurer la performance des fournisseurs | Measure supplier performance | Kupima utendaji wa wasambazaji'),
  row('Délai de recouvrement | Collection period | Muda wa makusanyo', 'Contrôler les créances | Control receivables | Kudhibiti madai'),
  row('Livraisons réussies | Successful deliveries | Uwasilishaji uliofanikiwa', 'Mesurer l’efficacité logistique | Measure logistics efficiency | Kupima ufanisi wa usafirishaji'),
  row('Taux de retour | Return rate | Kiwango cha marejesho', 'Identifier les problèmes commerciaux | Identify commercial issues | Kutambua matatizo ya biashara'),
  row('Rentabilité par établissement | Profitability per location | Faida kwa tawi', 'Comparer les sites | Compare sites | Kulinganisha matawi'),
  row('Rentabilité par client | Profitability per customer | Faida kwa mteja', 'Évaluer les relations commerciales | Assess business relationships | Kutathmini mahusiano ya biashara'),
];
export const REPORTS = [
  group('Ventes et marges | Sales and margins | Mauzo na faida', 'Ventes quotidiennes et mensuelles; Marges; Performances commerciales; Retours | Daily and monthly sales; Margins; Sales performance; Returns | Mauzo ya siku na mwezi; Faida; Utendaji wa mauzo; Marejesho'),
  group('Stocks et achats | Stock and purchasing | Hifadhi na ununuzi', 'Stocks, inventaires et mouvements; Ruptures et produits dormants; Achats et fournisseurs | Stock, counts and movements; Shortages and dormant products; Purchases and suppliers | Hifadhi, hesabu na mienendo; Upungufu na bidhaa zilizolala; Ununuzi na wasambazaji'),
  group('Finance et réseau | Finance and network | Fedha na mtandao', 'Créances et dettes; Livraisons; Consolidation multisite | Receivables and payables; Deliveries; Multi-site consolidation | Madai na madeni; Uwasilishaji; Muunganisho wa matawi'),
];
export const CONTROLS = [
  g('Marchandises | Goods | Bidhaa', 'Leur valeur, leur volume, leur contribution. | Their value, volume and contribution. | Thamani, kiasi na mchango wake.', 'Quantités, unités et emplacements; Valorisation et rotation; Pertes, écarts et retours; Produits bloqués | Quantities, units and locations; Valuation and turnover; Losses, differences and returns; Blocked products | Kiasi, vizio na maeneo; Uthamini na mzunguko; Upotevu, tofauti na marejesho; Bidhaa zilizozuiwa'),
  g('Équipes | Teams | Timu', 'Des objectifs clairs et des résultats lisibles. | Clear targets and readable results. | Malengo wazi na matokeo yanayosomeka.', 'Présences et affectations; Objectifs et résultats individuels; Activité des caissiers; Productivité des préparateurs; Performance des livreurs | Attendance and assignments; Individual targets and results; Cashier activity; Picker productivity; Courier performance | Mahudhurio na ugawaji; Malengo na matokeo binafsi; Shughuli za kaunta; Tija ya waandaaji; Utendaji wa wasambazaji'),
  g('Contrôle interne | Internal control | Udhibiti wa ndani', 'Ce qui est sensible demande un accord et laisse une trace. | What is sensitive needs approval and leaves a trace. | Shughuli nyeti huhitaji idhini na huacha kumbukumbu.', 'Séparation des responsabilités; Remises et annulations; Clôtures de caisse; Ajustements de stock; Autorisations | Separation of duties; Discounts and cancellations; Till closings; Stock adjustments; Authorisations | Kutenganisha majukumu; Punguzo na ughairi; Ufungaji wa kaunta; Marekebisho ya hifadhi; Idhini'),
  g('Documents et taxes | Documents and taxes | Nyaraka na kodi', 'Les obligations varient selon le pays et l’activité. | Obligations vary by country and activity. | Wajibu hutofautiana kwa nchi na shughuli.', 'Facturation et taxes applicables; Justificatifs; Traçabilité des transactions; Conservation des documents commerciaux | Invoicing and applicable taxes; Supporting documents; Transaction traceability; Retention of commercial documents | Ankara na kodi husika; Nyaraka za uthibitisho; Ufuatiliaji wa miamala; Uhifadhi wa nyaraka za biashara'),
];
export const ROLES = [
  g('Direction | Management | Uongozi', 'Ce qui marche, ce qui se dégrade, ce qui attend une décision. | What works, what is slipping, what awaits a decision. | Kinachofanya kazi, kinachoshuka, kinachosubiri uamuzi.', 'Résultats et marges; Trésorerie et créances; Stocks; Performances par site; Alertes et opportunités | Results and margins; Cash and receivables; Stock; Performance per site; Alerts and opportunities | Matokeo na faida; Fedha na madai; Hifadhi; Utendaji kwa tawi; Tahadhari na fursa'),
  g('Commercial | Sales | Mauzo', 'Son portefeuille et ses objectifs sur un écran. | Portfolio and targets on one screen. | Wateja na malengo kwenye skrini moja.', 'Clients et commandes; Devis et factures; Tarifs et remises; Paiements; Objectifs | Customers and orders; Quotes and invoices; Prices and discounts; Payments; Targets | Wateja na oda; Nukuu na ankara; Bei na punguzo; Malipo; Malengo'),
  g('Acheteur | Buyer | Mnunuzi', 'Les offres côte à côte avant de signer. | Offers side by side before signing. | Ofa bega kwa bega kabla ya kusaini.', 'Fournisseurs; Prix comparés; Demandes et commandes; Réceptions; Factures et échéances | Suppliers; Compared prices; Requests and orders; Receipts; Invoices and due dates | Wasambazaji; Bei zilizolinganishwa; Maombi na oda; Mapokezi; Ankara na tarehe'),
  g('Entrepôt | Warehouse | Ghala', 'Scanner, ranger, prélever. Peu de saisie. | Scan, store, pick. Little typing. | Skani, panga, chukua. Uandishi mdogo.', 'Réception et emplacement; Inventaire; Prélèvement et emballage; Transferts; Contrôles et anomalies | Receiving and location; Stock count; Picking and packing; Transfers; Checks and anomalies | Mapokezi na eneo; Hesabu; Kukusanya na kufunga; Uhamisho; Ukaguzi na kasoro'),
  g('Caisse | Till | Kaunta', 'Vite, et sans se tromper. | Fast, and without mistakes. | Haraka, bila makosa.', 'Recherche instantanée; Codes-barres; Panier et prix lisibles; Remise contrôlée; Paiements simples; Sessions et clôture | Instant search; Barcodes; Readable basket and prices; Controlled discount; Simple payments; Sessions and closing | Utafutaji wa papo hapo; Misimbopau; Kikapu na bei zinazosomeka; Punguzo linalodhibitiwa; Malipo rahisi; Vipindi na ufungaji'),
  g('Grossiste et distributeur | Wholesaler and distributor | Jumla na usambazaji', 'De longues commandes, saisies en peu de gestes. | Long orders, entered in few gestures. | Oda ndefu, kwa hatua chache.', 'Sélection rapide de plusieurs produits; Conditionnements et tarifs professionnels; Disponibilité par dépôt; Commandes récurrentes; Validation du crédit; Expédition et livraison | Quick multi-product selection; Packaging and business prices; Availability per depot; Recurring orders; Credit approval; Shipping and delivery | Uchaguzi wa haraka wa bidhaa nyingi; Vifungashio na bei za biashara; Upatikanaji kwa depo; Oda za kujirudia; Idhini ya mkopo; Usafirishaji na uwasilishaji'),
  g('Finance | Finance | Fedha', 'Chaque solde s’ouvre sur ses pièces. | Every balance opens onto its documents. | Kila salio hufungua nyaraka zake.', 'Factures; Encaissements et décaissements; Créances, dettes et échéances; Rapprochements; Marges | Invoices; Money in and out; Receivables, payables and due dates; Reconciliations; Margins | Ankara; Fedha zinazoingia na kutoka; Madai, madeni na tarehe; Ulinganisho; Faida'),
];
