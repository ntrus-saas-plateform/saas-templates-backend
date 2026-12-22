/** The nine kinds of company served, and the size segments (dossier §2). */
import { points, t } from '../dsl.mjs';

const profile = (code, page, name, text, who, stakes) => ({
  code,
  page,
  name: t(name),
  text: t(text),
  who: who ? points(who) : null,
  stakes: points(stakes),
});

export const PROFILES = [
  profile(
    'PHARMACY_RETAIL',
    'pharmacies',
    'Pharmacies de détail | Retail pharmacies | Maduka ya dawa ya rejareja',
    'Vous délivrez directement des médicaments et des produits de santé à vos clients et patients. | You dispense medicines and health products directly to your customers and patients. | Unatoa dawa na bidhaa za afya moja kwa moja kwa wateja na wagonjwa wako.',
    'Pharmacies indépendantes; Pharmacies de quartier; Pharmacies urbaines et périurbaines; Pharmacies de centres commerciaux; Pharmacies spécialisées; Pharmacies à plusieurs points de vente | Independent pharmacies; Neighbourhood pharmacies; Urban and suburban pharmacies; Shopping-centre pharmacies; Specialised pharmacies; Pharmacies with several points of sale | Maduka huru ya dawa; Maduka ya dawa ya mtaani; Maduka ya mjini na pembezoni; Maduka ya dawa katika vituo vya biashara; Maduka maalumu ya dawa; Maduka yenye vituo kadhaa vya mauzo',
    'Disponibilité des médicaments; Maîtrise des péremptions; Rapidité de délivrance; Gestion des prescriptions; Contrôle des ventes; Suivi des assurances et rentabilité | Medicine availability; Expiry control; Fast dispensing; Prescription management; Sales control; Insurance follow-up and profitability | Upatikanaji wa dawa; Udhibiti wa tarehe za kuisha; Utoaji wa haraka; Usimamizi wa maagizo ya daktari; Udhibiti wa mauzo; Ufuatiliaji wa bima na faida',
  ),
  profile(
    'PHARMACY_GROUPS',
    'pharmacies',
    'Groupes et réseaux de pharmacies | Pharmacy groups and networks | Vikundi na mitandao ya maduka ya dawa',
    'Vous exploitez plusieurs pharmacies et coordonnez leurs activités depuis un siège. | You run several pharmacies and coordinate their activity from a head office. | Unaendesha maduka kadhaa ya dawa na kuratibu shughuli zao kutoka makao makuu.',
    'Groupes pharmaceutiques; Chaînes de pharmacies; Réseaux de points de vente; Organisations avec siège et établissements; Groupements de pharmacies | Pharmaceutical groups; Pharmacy chains; Networks of points of sale; Organisations with a head office and branches; Pharmacy associations | Vikundi vya dawa; Minyororo ya maduka ya dawa; Mitandao ya vituo vya mauzo; Mashirika yenye makao makuu na matawi; Miungano ya maduka ya dawa',
    'Coordination des établissements; Achats centralisés; Transferts; Politiques commerciales communes; Consolidation financière; Comparaison des performances | Branch coordination; Central purchasing; Transfers; Shared commercial policies; Financial consolidation; Performance comparison | Uratibu wa matawi; Ununuzi wa pamoja; Uhamisho; Sera za pamoja za biashara; Ujumuishaji wa fedha; Ulinganisho wa utendaji',
  ),
  profile(
    'PHARMACY_WHOLESALE',
    'wholesale-distribution',
    'Grossistes pharmaceutiques | Pharmaceutical wholesalers | Wauzaji wa jumla wa dawa',
    'Vous achetez en volume des médicaments et produits de santé pour les revendre à des professionnels. | You buy medicines and health products in volume and resell them to professionals. | Unanunua dawa na bidhaa za afya kwa wingi na kuwauzia wataalamu.',
    'Grossistes pharmaceutiques; Grossistes-répartiteurs; Grossistes spécialisés; Grossistes en dispositifs médicaux; Commerce en gros de produits de santé | Pharmaceutical wholesalers; Full-line wholesalers; Specialised wholesalers; Medical device wholesalers; Wholesale trade of health products | Wauzaji wa jumla wa dawa; Wauzaji wa jumla wa bidhaa zote; Wauzaji wa jumla maalumu; Wauzaji wa jumla wa vifaa tiba; Biashara ya jumla ya bidhaa za afya',
    'Achats en gros et fournisseurs; Stockage et lots; Prix professionnels; Commandes B2B, préparation et livraison; Crédit client; Rentabilité | Bulk purchasing and suppliers; Storage and batches; Professional prices; B2B orders, preparation and delivery; Customer credit; Profitability | Ununuzi wa jumla na wasambazaji; Uhifadhi na bechi; Bei za kitaalamu; Oda za B2B, maandalizi na uwasilishaji; Mikopo ya wateja; Faida',
  ),
  profile(
    'PHARMACY_DISTRIBUTION',
    'wholesale-distribution',
    'Distributeurs pharmaceutiques | Pharmaceutical distributors | Wasambazaji wa dawa',
    'Vous organisez la distribution auprès d’un réseau de clients et d’établissements. | You organise distribution to a network of customers and establishments. | Unapanga usambazaji kwa mtandao wa wateja na taasisi.',
    'Distributeurs régionaux; Distributeurs nationaux; Réseaux de distribution pharmaceutique; Distribution de produits médicaux; Distributeurs spécialisés par gamme ou territoire | Regional distributors; National distributors; Pharmaceutical distribution networks; Medical product distribution; Distributors specialised by range or territory | Wasambazaji wa kanda; Wasambazaji wa kitaifa; Mitandao ya usambazaji wa dawa; Usambazaji wa bidhaa za tiba; Wasambazaji maalumu kwa aina au eneo',
    'Couverture commerciale; Clients professionnels et commandes; Dépôts et stocks; Tournées et livraisons; Représentants; Suivi des créances | Market coverage; Professional customers and orders; Depots and stock; Routes and deliveries; Representatives; Receivables follow-up | Ufikiaji wa soko; Wateja wa kitaalamu na oda; Maghala na hifadhi; Ziara na uwasilishaji; Wawakilishi; Ufuatiliaji wa madeni',
  ),
  profile(
    'PHARMACY_IMPORT',
    'wholesale-distribution',
    'Importateurs pharmaceutiques | Pharmaceutical importers | Waagizaji wa dawa kutoka nje',
    'Vous achetez à des fournisseurs internationaux et introduisez les produits sur vos marchés. | You buy from international suppliers and bring the products to your markets. | Unanunua kwa wasambazaji wa kimataifa na kuleta bidhaa kwenye masoko yako.',
    null,
    'Commandes internationales et devises; Transport et documentation; Coûts d’importation; Formalités; Réception et traçabilité; Commercialisation | International orders and currencies; Transport and documentation; Import costs; Formalities; Receiving and traceability; Marketing | Oda za kimataifa na sarafu; Usafirishaji na nyaraka; Gharama za uagizaji; Taratibu rasmi; Upokeaji na ufuatiliaji; Uuzaji sokoni',
  ),
  profile(
    'PHARMACY_PURCHASING_GROUPS',
    'wholesale-distribution',
    'Centrales d’achat et groupements | Purchasing groups | Vyama vya ununuzi wa pamoja',
    'Vous mutualisez les besoins de plusieurs pharmacies ou établissements. | You pool the needs of several pharmacies or establishments. | Unaunganisha mahitaji ya maduka ya dawa au taasisi kadhaa.',
    null,
    'Consolidation des demandes; Négociation des prix; Regroupement des commandes; Allocation des marchandises; Contrôle des approvisionnements | Demand consolidation; Price negotiation; Order grouping; Goods allocation; Supply control | Ujumuishaji wa mahitaji; Majadiliano ya bei; Kuunganisha oda; Ugawaji wa bidhaa; Udhibiti wa ugavi',
  ),
  profile(
    'PHARMACY_DEPOSITARIES',
    'wholesale-distribution',
    'Dépositaires pharmaceutiques | Pharmaceutical depositaries | Watunza ghala la dawa',
    'Vous stockez et conservez des marchandises pour le compte de propriétaires ou de partenaires. | You store and keep goods on behalf of owners or partners. | Unahifadhi bidhaa kwa niaba ya wamiliki au washirika.',
    null,
    'Identification des propriétaires; Séparation des stocks; Mouvements autorisés; Inventaires; Conservation; Justification des opérations | Owner identification; Stock separation; Authorised movements; Stock counts; Storage conditions; Justified operations | Utambulisho wa wamiliki; Utenganisho wa hifadhi; Mienendo iliyoidhinishwa; Hesabu ya hifadhi; Hali za uhifadhi; Uthibitisho wa shughuli',
  ),
  profile(
    'PHARMACY_HOSPITAL',
    'pharmacies',
    'Pharmacies hospitalières et institutionnelles | Hospital and institutional pharmacies | Famasia za hospitali na taasisi',
    'Vous organisez l’approvisionnement et les stocks pharmaceutiques d’un établissement de santé. | You organise the pharmaceutical supply and stock of a health establishment. | Unapanga ugavi na hifadhi ya dawa ya taasisi ya afya.',
    null,
    'Distribution interne; Suivi des consommations; Approvisionnement des services; Lots et péremptions; Contrôle des stocks | Internal distribution; Consumption follow-up; Supply of departments; Batches and expiry dates; Stock control | Usambazaji wa ndani; Ufuatiliaji wa matumizi; Ugavi wa idara; Bechi na tarehe za kuisha; Udhibiti wa hifadhi',
  ),
  profile(
    'PHARMACY_THERMOSENSITIVE',
    'wholesale-distribution',
    'Distributeurs de produits thermosensibles | Temperature-sensitive product distributors | Wasambazaji wa bidhaa zinazohitaji ubaridi',
    'Vous distribuez des produits dont la conservation dépend de conditions particulières. | You distribute products whose storage depends on specific conditions. | Unasambaza bidhaa ambazo uhifadhi wake unategemea hali maalumu.',
    null,
    'Surveillance des températures; Conditions de transport et de stockage; Incidents de conservation; Traçabilité; Traitement des excursions de température | Temperature monitoring; Transport and storage conditions; Storage incidents; Traceability; Handling of temperature excursions | Ufuatiliaji wa joto; Hali za usafirishaji na uhifadhi; Matukio ya uhifadhi; Ufuatiliaji wa bidhaa; Kushughulikia mabadiliko ya joto',
  ),
];

export const SIZES = [
  ['Small | Small | Ndogo', 'Pharmacie indépendante, petit distributeur | Independent pharmacy, small distributor | Duka huru la dawa, msambazaji mdogo', 'Gestion quotidienne, ventes, achats, stocks | Daily management, sales, purchasing, stock | Usimamizi wa kila siku, mauzo, ununuzi, hifadhi'],
  ['Growing | Growing | Inayokua', 'Pharmacie structurée, grossiste en développement | Structured pharmacy, developing wholesaler | Duka lililopangika, muuzaji wa jumla anayekua', 'Contrôle, automatisation, rentabilité | Control, automation, profitability | Udhibiti, otomatiki, faida'],
  ['Multi-site | Multi-site | Matawi mengi', 'Réseau, groupe, distributeur régional | Network, group, regional distributor | Mtandao, kikundi, msambazaji wa kanda', 'Coordination, consolidation, centralisation | Coordination, consolidation, centralisation | Uratibu, ujumuishaji, usimamizi wa kati'],
  ['Large | Large | Kubwa', 'Grossiste national, importateur important | National wholesaler, major importer | Muuzaji wa jumla wa kitaifa, mwagizaji mkubwa', 'Volumes, logistique, crédit, gouvernance | Volumes, logistics, credit, governance | Wingi, ugavi, mikopo, utawala'],
  ['Enterprise | Enterprise | Enterprise', 'Grande organisation pharmaceutique | Large pharmaceutical organisation | Shirika kubwa la dawa', 'Opérations complexes, intégrations, gouvernance étendue | Complex operations, integrations, extended governance | Shughuli tata, miunganisho, utawala mpana'],
];
