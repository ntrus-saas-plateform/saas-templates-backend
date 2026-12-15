/**
 * First drafts of the other Okapi products, submitted for review. Never approved nor published.
 *
 *   node scripts/product-workspaces/other-products.mjs [--site ../adge-site] [CODE…]
 *
 * Restaurant, Retail, Education and Logistics reuse the copy already validated on the public
 * site. Hospitality, Manufacturing and Equipment rental follow its published editorial of the
 * same trades. No price, figure, customer or certification is added.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { bootContext } from '../p7-lab/context.mjs';
import { CONTACT, cta, DEMO, item, L, link, section, seedWorkspace, workspaceService } from './seed.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--site');
const SITE = resolve(at >= 0 ? args.splice(at, 2)[1] : '../adge-site');
const { PRODUCT_COPY } = await import(pathToFileURL(resolve(SITE, 'content/product-copy.ts')).href);

const UNSPLASH = 'Licence Unsplash (photographie d’ambiance, voir content/media/free-atmosphere.ts du site)';
const photo = (url, fr, en) => ['ouverture', url, 'image/jpeg', 'PHOTO', UNSPLASH, fr, en];
const palette = (surface, ink, primary, accent) => ({
  canvas: '#ffffff',
  surface,
  ink,
  primary,
  onPrimary: '#ffffff',
  accent,
});
// Same index in every language: the copy files keep the same order.
const all = (pick) => L(...['fr', 'en', 'sw'].map(pick));

const PRICING = section('tarifs', 'PRICING_TABLE', {
  title: L('Une offre établie sur votre activité', 'An offer built on your activity'),
  emptyText: L(
    'Votre offre et votre tarif sont confirmés dans une proposition établie selon votre activité, vos sites et vos équipes.',
    'Your offer and price are confirmed in a proposal based on your activity, your sites and your teams.',
  ),
  primaryLink: CONTACT,
});
const APPLICATIONS = section('applications', 'APPLICATION_SHOWCASE', {
  title: L('Les applications du produit', 'The applications of the product'),
});

/** Home page from the validated copy; `answers` names the capability that answers each problem. */
function fromCopy(p) {
  const copy = PRODUCT_COPY[p.copy];
  // A shorter Swahili list does not match line by line: left out, the console shows it as missing.
  const list = (k, pick) =>
    all((l) => (copy[l][k].length === copy.fr[k].length ? pick(copy[l][k]) : undefined));
  if (['problems', 'capabilities', 'faq'].some((k) => copy.en[k].length !== copy.fr[k].length))
    throw new Error(`${p.copy}: French and English lists differ`);
  return (m) => [
    section(
      'ouverture',
      'SPLIT_HERO',
      {
        eyebrow: p.eyebrow,
        title: p.title,
        lead: all((l) => copy[l].heroLead),
        media: m.ouverture,
        primaryLink: DEMO,
        secondaryLink: CONTACT,
      },
      { layout: p.layout, spacing: 'SPACIOUS' },
    ),
    section(
      'defis',
      'INDUSTRY_CHALLENGES',
      {
        title: L('Ce qui freine le quotidien', 'What slows the day down', 'Kinachochelewesha kazi ya kila siku'),
        items: p.answers.map((capability, i) => ({
          challenge: list('problems', (v) => v[i]),
          answer: list('capabilities', (v) => v[capability].description),
        })),
      },
      { layout: 'PAIRS', tone: 'SURFACE' },
    ),
    section('presentation', 'PRODUCT_OVERVIEW', {
      title: L('À qui s’adresse le produit', 'Who the product is for', 'Bidhaa hii ni ya nani'),
      lead: all((l) => copy[l].positioning),
      body: all((l) => copy[l].audiences.join('\n\n')),
    }),
    section(
      'domaines',
      'CAPABILITY_GRID',
      {
        title: L('Ce que vous pilotez', 'What you run', 'Unachosimamia'),
        items: copy.fr.capabilities.map((_, i) => ({
          title: list('capabilities', (v) => v[i].name),
          text: list('capabilities', (v) => v[i].description),
        })),
      },
      { layout: p.grid ?? 'GRID', tone: 'SURFACE' },
    ),
    APPLICATIONS,
    PRICING,
    section(
      'faq',
      'FAQ',
      {
        title: L('Questions fréquentes', 'Frequently asked questions', 'Maswali ya mara kwa mara'),
        items: copy.fr.faq.map((_, i) => ({
          question: list('faq', (v) => v[i].question),
          answer: list('faq', (v) => v[i].answer),
        })),
      },
      { tone: 'SURFACE' },
    ),
    p.cta,
  ];
}

const pair = (frC, enC, frA, enA) => ({ challenge: L(frC, enC), answer: L(frA, enA) });
/** Trades without a checked photograph: a typographic opening rather than an unrelated image. */
const written = (p) => () => [
  section(
    'ouverture',
    'EDITORIAL_HERO',
    { eyebrow: p.eyebrow, title: p.title, lead: p.lead, primaryLink: DEMO, secondaryLink: CONTACT },
    { spacing: 'SPACIOUS' },
  ),
  section(
    'parcours',
    'WORKFLOW_SHOWCASE',
    { title: p.workflowTitle, steps: p.steps },
    { layout: 'TIMELINE', tone: 'SURFACE' },
  ),
  section(
    'defis',
    'INDUSTRY_CHALLENGES',
    { title: L('Ce qui freine le quotidien', 'What slows the day down'), items: p.challenges },
    { layout: 'PAIRS' },
  ),
  section(
    'equipes',
    'AUDIENCES',
    { title: L('Chacun voit ce dont il a besoin', 'Everyone sees what they need'), items: p.people },
    { layout: 'ROWS', tone: 'SURFACE' },
  ),
  APPLICATIONS,
  PRICING,
  p.cta,
];

const PRODUCTS = [
  {
    code: 'RESTAURANT',
    slug: 'okapi-restaurant',
    name: 'Okapi Restaurant',
    copy: 'restaurant',
    tagline: L('La salle, la cuisine et la direction au même rythme', 'Floor, kitchen and management in step'),
    eyebrow: L('Restaurants, bars et cafés', 'Restaurants, bars and cafés', 'Migahawa, baa na mikahawa'),
    title: L('Une commande, la même information partout', 'One order, the same information everywhere'),
    look: { palette: palette('#fbf1ea', '#2b1410', '#a8321c', '#f0a53a'), typography: 'EDITORIAL', corners: 'ROUND', pattern: 'WAVES' },
    layout: 'MEDIA_LEFT',
    media: [photo('/media/home/industry-restaurant.jpg', 'Salle de restaurant prête pour le service', 'Restaurant dining room ready for service')],
    answers: [0, 1, 3, 5],
    cta: cta('Voyez Okapi Restaurant sur votre service', 'See Okapi Restaurant on your own service'),
  },
  {
    code: 'RETAIL',
    slug: 'okapi-commerce',
    name: 'Okapi Commerce',
    copy: 'okapi-pos',
    tagline: L('Vendre vite, garder un stock juste', 'Sell fast, keep stock right'),
    eyebrow: L('Boutiques, supérettes et réseaux', 'Shops, stores and networks', 'Maduka na mitandao ya maduka'),
    title: L('Chaque vente met votre magasin à jour', 'Every sale updates your store'),
    look: { palette: palette('#eef3fb', '#101d38', '#1d4fc4', '#ffb020'), typography: 'MODERN', corners: 'SOFT', pattern: 'DOTS' },
    layout: 'MEDIA_RIGHT',
    media: [photo('/media/home/industry-retail.jpg', 'Surface de vente et présentation des produits', 'Retail floor with merchandise displays')],
    answers: [0, 5, 3, 7],
    cta: cta('Voyez Okapi Commerce sur votre magasin', 'See Okapi Commerce on your own store'),
  },
  {
    code: 'EDUCATION',
    slug: 'okapi-edu',
    name: 'Okapi Edu',
    copy: 'okapi-edu',
    tagline: L('Moins d’administratif, plus d’enseignement', 'Less paperwork, more teaching'),
    eyebrow: L('Écoles et établissements', 'Schools and institutions', 'Shule na taasisi'),
    title: L('Toute l’école sur les mêmes informations', 'The whole school on the same information'),
    look: { palette: palette('#f3f0fb', '#1f1740', '#5a3bb5', '#ffc24b'), typography: 'MODERN', corners: 'ROUND', pattern: 'DOTS' },
    layout: 'MEDIA_RIGHT',
    media: [photo('/media/products/okapi-edu/atmosphere.jpg', 'Livres, pomme et cubes alphabet sur un bureau de classe', 'Books, an apple and alphabet blocks on a classroom desk')],
    answers: [1, 4, 6, 2],
    cta: cta('Voyez Okapi Edu sur votre établissement', 'See Okapi Edu on your own institution'),
  },
  {
    code: 'LOGISTICS',
    slug: 'okapi-logistics',
    name: 'Okapi Logistics',
    copy: 'okapi-logistics',
    tagline: L('Chaque expédition a un lieu, un responsable et un coût', 'Every shipment has a place, an owner and a cost'),
    eyebrow: L('Transport, fret et distribution', 'Transport, freight and distribution', 'Usafiri, mizigo na usambazaji'),
    title: L('Sachez où en est chaque expédition', 'Know where every shipment stands'),
    look: { palette: palette('#eef4f6', '#0d2530', '#0b6580', '#ff7a2f'), typography: 'TECHNICAL', corners: 'SHARP', pattern: 'DIAGONAL' },
    layout: 'MEDIA_LEFT',
    grid: 'INDEX',
    media: [photo('/media/atmosphere/logistics.jpg', 'Rayonnages d’entrepôt garnis pour la distribution', 'Warehouse shelves stocked with goods for distribution')],
    answers: [2, 1, 3, 6],
    cta: cta('Voyez Okapi Logistics sur vos trajets', 'See Okapi Logistics on your own routes'),
  },
  {
    code: 'HOSPITALITY',
    slug: 'okapi-hospitality',
    name: 'Okapi Hospitality',
    tagline: L('Une chambre annoncée prête est vraiment prête', 'A room announced as ready really is'),
    summary: L(
      'La réception, les étages et la maintenance partagent le même état des chambres, de l’arrivée au départ.',
      'Front desk, housekeeping and maintenance share the same room status, from arrival to departure.',
    ),
    eyebrow: L('Hôtels et hébergement', 'Hotels and lodging'),
    title: L('La réception et les étages voient la même chambre', 'Front desk and housekeeping see the same room'),
    lead: L(
      'Arrivées, état des chambres, linge et interventions suivis sur tout le séjour, pour que personne n’attende devant une porte.',
      'Arrivals, room status, linen and repairs followed across the stay, so that nobody waits in front of a door.',
    ),
    look: { palette: palette('#f4f1ea', '#1e2420', '#2f5d50', '#c99a4b'), typography: 'EDITORIAL', corners: 'SOFT', pattern: 'WAVES' },
    workflowTitle: L('Le séjour, étape par étape', 'The stay, step by step'),
    steps: [
      item('Arrivées du jour', 'Arrivals of the day', 'Les chambres sont attribuées selon leur état réel et les préférences du client.', 'Rooms are assigned from their real status and the guest’s preferences.', { actor: L('Réception', 'Front desk') }),
      item('Préparation des chambres', 'Room preparation', 'Chaque chambre passe de « à faire » à « propre », puis « contrôlée ».', 'Each room goes from “to do” to “clean”, then “checked”.', { actor: L('Étages', 'Housekeeping') }),
      item('Pendant le séjour', 'During the stay', 'Demandes, interventions et réassort sont suivis jusqu’à leur fin.', 'Requests, repairs and restocking are followed until they are done.', { actor: L('Toutes les équipes', 'All teams') }),
      item('Départ', 'Departure', 'La note est soldée et la chambre rejoint la préparation suivante.', 'The bill is settled and the room joins the next preparation.', { actor: L('Réception', 'Front desk') }),
    ],
    challenges: [
      pair('Des départs tardifs bloquent les arrivées', 'Late departures block arrivals', 'La réception voit les chambres encore en préparation avant de les attribuer.', 'Front desk sees the rooms still being prepared before assigning them.'),
      pair('Des chambres hors service sans responsable', 'Rooms out of service without an owner', 'Chaque intervention a un responsable et une date attendue.', 'Every repair has an owner and an expected date.'),
      pair('Linge et produits d’accueil en rupture', 'Linen and amenities running out', 'Les stocks d’étage sont suivis et réapprovisionnés avant les jours de forte occupation.', 'Floor stocks are followed and refilled before busy days.'),
      pair('Réception et étages ne voient pas la même chose', 'Front desk and floors see different things', 'L’état d’une chambre est unique et change pour tout le monde au même moment.', 'A room has one status, and it changes for everyone at the same time.'),
    ],
    people: [
      item('Direction', 'Management', 'Occupation, effectifs et chambres hors service sur chaque site.', 'Occupancy, staffing and rooms out of service on each site.'),
      item('Réception', 'Front desk', 'Arrivées, attributions et départs.', 'Arrivals, assignments and departures.'),
      item('Gouvernante et étages', 'Housekeeping', 'Préparation des chambres, contrôles et réassort.', 'Room preparation, checks and restocking.'),
    ],
    cta: cta('Voyez Okapi Hospitality sur votre établissement', 'See Okapi Hospitality on your own property'),
  },
  {
    code: 'MANUFACTURING',
    slug: 'okapi-manufacturing',
    name: 'Okapi Manufacturing',
    tagline: L('Lancer quand les matières sont prêtes', 'Launch when materials are ready'),
    summary: L(
      'Ordres de fabrication, matières, encours et produits finis suivis au même endroit, poste par poste.',
      'Production orders, materials, work in progress and finished goods followed in one place, station by station.',
    ),
    eyebrow: L('Ateliers et usines', 'Workshops and plants'),
    title: L('Lancez un ordre quand tout est prêt, pas seulement quand le planning le dit', 'Launch an order when all is ready, not only when the plan says so'),
    lead: L(
      'Matières, postes, rebuts et produits finis racontent la même journée de production.',
      'Materials, stations, scrap and finished goods tell the same production day.',
    ),
    look: { palette: palette('#f1f2f4', '#171a20', '#33475b', '#f2b705'), typography: 'TECHNICAL', corners: 'SHARP', pattern: 'GRID' },
    workflowTitle: L('De la matière au produit fini', 'From material to finished product'),
    steps: [
      item('Vérification', 'Check', 'Matières et capacité sont confirmées avant le lancement.', 'Materials and capacity are confirmed before launch.', { actor: L('Matières', 'Materials') }),
      item('Lancement', 'Launch', 'Les composants sortent vers la ligne, l’ordre avance poste par poste.', 'Components go to the line, the order moves station by station.', { actor: L('Production', 'Production') }),
      item('Suivi en ligne', 'On the line', 'Rebuts, retouches et arrêts sont notés avec leur motif.', 'Scrap, rework and stops are recorded with their reason.', { actor: L('Chef d’équipe', 'Line lead') }),
      item('Entrée en stock', 'Into stock', 'Les produits finis sont emballés, enregistrés et prêts à partir.', 'Finished goods are packed, recorded and ready to go.', { actor: L('Magasin', 'Store') }),
    ],
    challenges: [
      pair('Des ordres lancés avec des composants manquants', 'Orders launched with missing components', 'La disponibilité des composants se vérifie avant le lancement.', 'Component availability is checked before launch.'),
      pair('Des encours qui vieillissent entre deux postes', 'Work in progress ageing between stations', 'Chaque ordre montre le poste où il attend et depuis quand.', 'Each order shows the station where it waits, and since when.'),
      pair('Des rebuts sans cause connue', 'Scrap without a known cause', 'Le motif est saisi avec la quantité, pour agir sur la cause.', 'The reason is recorded with the quantity, to act on the cause.'),
      pair('Des produits finis qui ne peuvent pas partir', 'Finished goods that cannot leave', 'La sortie de ligne et l’emballage sont deux étapes visibles.', 'Leaving the line and packing are two visible steps.'),
    ],
    people: [
      item('Responsable de production', 'Production manager', 'Lancements, capacité et tenue du planning.', 'Launches, capacity and plan attainment.'),
      item('Chef d’équipe', 'Line lead', 'Avancement des ordres, rebuts et arrêts.', 'Order progress, scrap and stops.'),
      item('Responsable matières', 'Materials lead', 'Préparation des composants et écarts de consommation.', 'Component preparation and consumption gaps.'),
    ],
    cta: cta('Voyez Okapi Manufacturing sur votre atelier', 'See Okapi Manufacturing on your own workshop'),
  },
  {
    code: 'EQUIPMENT_RENTAL',
    slug: 'okapi-rental',
    name: 'Okapi Rental',
    tagline: L('Chaque machine a un statut sûr', 'Every machine has a status you can trust'),
    summary: L(
      'Disponibilité, contrats, retours et atelier d’un parc de location, suivis machine par machine.',
      'Availability, contracts, returns and workshop of a rental fleet, followed machine by machine.',
    ),
    eyebrow: L('Parcs de location de matériel', 'Equipment rental fleets'),
    title: L('En location, en atelier ou en retard : sachez-le tout de suite', 'Out, in the workshop or overdue: know it at once'),
    lead: L(
      'Vous vendez du temps machine. Chaque réservation part d’un statut à jour et d’un état constaté.',
      'You sell machine time. Every booking starts from an up-to-date status and a recorded condition.',
    ),
    look: { palette: palette('#f6f3ec', '#221c12', '#8a4b08', '#1f8a70'), typography: 'TECHNICAL', corners: 'SOFT', pattern: 'DIAGONAL' },
    workflowTitle: L('La vie d’une location', 'The life of a rental'),
    steps: [
      item('Réservation', 'Booking', 'La disponibilité est vérifiée pour toute la durée du contrat.', 'Availability is checked for the whole contract.', { actor: L('Comptoir', 'Counter') }),
      item('Départ', 'Departure', 'L’état de la machine est constaté, photos à l’appui.', 'The condition of the machine is recorded, with photos.', { actor: L('Parc', 'Yard') }),
      item('En location', 'On rent', 'Prolongations et retards sont suivis jusqu’au retour.', 'Extensions and delays are followed until the return.', { actor: L('Comptoir', 'Counter') }),
      item('Retour et atelier', 'Return and workshop', 'La machine est inspectée, réparée si besoin, puis remise en location.', 'The machine is inspected, repaired if needed, then rentable again.', { actor: L('Atelier', 'Workshop') }),
    ],
    challenges: [
      pair('Des doubles réservations', 'Double bookings', 'Une machine louée ou en atelier n’est plus proposée sur la même période.', 'A machine on rent or in the workshop is no longer offered for the same period.'),
      pair('Des retours en retard sans relance', 'Late returns without a follow-up', 'Les retards se voient avant de toucher la location suivante.', 'Delays are visible before they affect the next rental.'),
      pair('Des litiges sur les dommages', 'Disputes about damage', 'L’état au départ et l’état au retour se comparent.', 'The condition at departure and at return can be compared.'),
      pair('Un atelier qui retient le parc', 'A workshop holding the fleet', 'Les réparations sont ordonnées selon les machines les plus demandées.', 'Repairs are ordered by the machines most in demand.'),
    ],
    people: [
      item('Responsable de location', 'Rental manager', 'Utilisation du parc et priorités de l’atelier.', 'Fleet use and workshop priorities.'),
      item('Comptoir', 'Counter', 'Réservations, livraisons et relances.', 'Bookings, deliveries and follow-ups.'),
      item('Parc et atelier', 'Yard and workshop', 'Inspections, réparations et statut des machines.', 'Inspections, repairs and machine status.'),
    ],
    cta: cta('Voyez Okapi Rental sur votre parc', 'See Okapi Rental on your own fleet'),
  },
];

const app = await bootContext();
try {
  const service = await workspaceService(app);
  for (const p of PRODUCTS.filter((x) => !args.length || args.includes(x.code))) {
    console.log(`\n${p.name}`);
    const copy = p.copy && PRODUCT_COPY[p.copy];
    const sections = p.copy ? fromCopy(p) : written(p);
    const summary = p.summary ?? all((l) => copy[l].shortDescription);
    await seedWorkspace(service, {
      verticalCode: p.code,
      slug: p.slug,
      media: p.media,
      content: (m) => ({
        identity: {
          displayName: p.name,
          tagline: p.tagline,
          summary,
          ...p.look,
          logoMediaId: null,
          coverMediaId: m.ouverture ?? null,
        },
        // Markets stay empty: where a product is sold is a commercial decision.
        settings: {
          defaultLocale: 'fr',
          locales: p.copy ? ['fr', 'en', 'sw'] : ['fr', 'en'],
          markets: [],
          salesModes: ['QUOTE'],
        },
        pages: {
          home: {
            title: L(p.name, p.name, p.name),
            showInNav: true,
            navOrder: 0,
            seo: {
              title: L(`${p.name} — ${p.eyebrow.fr}`, `${p.name} — ${p.eyebrow.en}`),
              description: summary,
              noindex: false,
              imageMediaId: m.ouverture ?? null,
            },
            sections: sections(m),
          },
        },
      }),
    });
  }
} finally {
  await app.close();
}
