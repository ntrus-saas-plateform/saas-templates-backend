/**
 * The controlled library of page sections. It is the single source for the server validation
 * and for the editing forms of the console; the public site owns one renderer per type.
 * No field accepts HTML, scripts or styles.
 */
export type SectionField = {
  key: string;
  label: string;
  /** `text`/`textarea` are localized, `code` is not. */
  type: 'text' | 'textarea' | 'code' | 'media' | 'link' | 'list';
  required?: boolean;
  max?: number;
  help?: string;
  /** Kept in the console: never sent to the public site. */
  internal?: boolean;
  item?: readonly SectionField[];
  minItems?: number;
  maxItems?: number;
};

export type SectionType = {
  type: string;
  label: string;
  group:
    | 'Ouverture'
    | 'Récit'
    | 'Verticale'
    | 'Commercial'
    | 'Preuves'
    | 'Information';
  description: string;
  layouts: readonly { id: string; label: string }[];
  fields: readonly SectionField[];
  /** Data the section reads from the official catalogue; never typed by an editor. */
  source?: 'APPLICATIONS' | 'PLANS';
};

export const SECTION_TONES = ['CANVAS', 'SURFACE', 'BRAND', 'INVERSE'] as const;
export const SECTION_SPACINGS = ['COMPACT', 'NORMAL', 'SPACIOUS'] as const;

const eyebrow: SectionField = {
  key: 'eyebrow',
  label: 'Surtitre',
  type: 'text',
  max: 60,
};
const title: SectionField = {
  key: 'title',
  label: 'Titre',
  type: 'text',
  required: true,
  max: 120,
};
const lead: SectionField = {
  key: 'lead',
  label: 'Introduction',
  type: 'textarea',
  max: 400,
};
const media: SectionField = { key: 'media', label: 'Visuel', type: 'media' };
const mustMedia: SectionField = { ...media, required: true };
const primary: SectionField = {
  key: 'primaryLink',
  label: 'Action principale',
  type: 'link',
};
const secondary: SectionField = {
  key: 'secondaryLink',
  label: 'Action secondaire',
  type: 'link',
};
const link: SectionField = { key: 'link', label: 'Lien', type: 'link' };
const head = [eyebrow, title, lead];
const itemTitle: SectionField = { ...title, max: 80 };
const itemText: SectionField = {
  key: 'text',
  label: 'Texte',
  type: 'textarea',
  required: true,
  max: 320,
};
const body = (max: number): SectionField => ({
  key: 'body',
  label: 'Texte',
  type: 'textarea',
  required: true,
  max,
});
const evidence: SectionField = {
  key: 'evidenceRef',
  label: 'Référence de la preuve ou de l’accord écrit',
  type: 'code',
  required: true,
  max: 200,
  internal: true,
  help: 'Obligatoire pour publier ; jamais affichée au public.',
};
const list = (
  key: string,
  label: string,
  item: SectionField[],
  minItems: number,
  maxItems: number,
): SectionField => ({
  key,
  label,
  type: 'list',
  required: minItems > 0,
  item,
  minItems,
  maxItems,
});

const one = [{ id: 'DEFAULT', label: 'Standard' }];
const sides = [
  { id: 'MEDIA_RIGHT', label: 'Visuel à droite' },
  { id: 'MEDIA_LEFT', label: 'Visuel à gauche' },
];

export const SECTION_TYPES: readonly SectionType[] = [
  {
    type: 'IMMERSIVE_HERO',
    label: 'Hero immersif',
    group: 'Ouverture',
    description: 'Visuel plein cadre et promesse de la verticale.',
    layouts: [
      { id: 'LEFT', label: 'Texte à gauche' },
      { id: 'BOTTOM', label: 'Texte en bas' },
    ],
    fields: [...head, mustMedia, primary, secondary],
  },
  {
    type: 'SPLIT_HERO',
    label: 'Hero partagé',
    group: 'Ouverture',
    description: 'Texte d’un côté, visuel de l’autre.',
    layouts: sides,
    fields: [...head, mustMedia, primary, secondary],
  },
  {
    type: 'EDITORIAL_HERO',
    label: 'Hero éditorial',
    group: 'Ouverture',
    description: 'Grande accroche typographique, sans visuel.',
    layouts: one,
    fields: [...head, primary, secondary],
  },
  {
    type: 'VIDEO_HERO',
    label: 'Hero vidéo',
    group: 'Ouverture',
    description: 'Film de la verticale avec image de remplacement.',
    layouts: one,
    fields: [
      ...head,
      { ...mustMedia, key: 'video', label: 'Vidéo' },
      { ...mustMedia, key: 'poster', label: 'Image de remplacement' },
      primary,
      secondary,
    ],
  },
  {
    type: 'VERTICAL_OVERVIEW',
    label: 'Présentation de la verticale',
    group: 'Récit',
    description: 'Ce que fait la verticale, avec ses points clés.',
    layouts: [
      { id: 'COLUMNS', label: 'Deux colonnes' },
      { id: 'STACKED', label: 'Empilé' },
    ],
    fields: [
      ...head,
      { ...body(1200), required: false },
      list('points', 'Points clés', [itemTitle, itemText], 0, 6),
      media,
    ],
  },
  {
    type: 'INDUSTRY_CHALLENGES',
    label: 'Défis du métier',
    group: 'Récit',
    description: 'Problème rencontré et réponse de la verticale.',
    layouts: [
      { id: 'PAIRS', label: 'Défi / réponse' },
      { id: 'CARDS', label: 'Cartes' },
    ],
    fields: [
      ...head,
      list(
        'items',
        'Défis',
        [
          {
            key: 'challenge',
            label: 'Défi',
            type: 'text',
            required: true,
            max: 140,
          },
          {
            key: 'answer',
            label: 'Réponse',
            type: 'textarea',
            required: true,
            max: 320,
          },
        ],
        2,
        8,
      ),
    ],
  },
  {
    type: 'VERTICAL_BENEFITS',
    label: 'Bénéfices',
    group: 'Récit',
    description: 'Résultats attendus, sans chiffre non démontré.',
    layouts: [
      { id: 'GRID', label: 'Grille' },
      { id: 'LIST', label: 'Liste' },
    ],
    fields: [...head, list('items', 'Bénéfices', [itemTitle, itemText], 2, 9)],
  },
  {
    type: 'AUDIENCES',
    label: 'Métiers et profils servis',
    group: 'Récit',
    description: 'Un bloc par type d’établissement ou d’activité.',
    layouts: [
      { id: 'CARDS', label: 'Cartes' },
      { id: 'ROWS', label: 'Lignes' },
    ],
    fields: [
      ...head,
      list('items', 'Profils', [itemTitle, itemText, media, link], 2, 12),
    ],
  },
  {
    type: 'FEATURE_SHOWCASE',
    label: 'Fonctionnalités illustrées',
    group: 'Verticale',
    description: 'Fonctionnalités avec un visuel chacune.',
    layouts: [
      { id: 'ALTERNATING', label: 'Alterné' },
      { id: 'GRID', label: 'Grille' },
    ],
    fields: [
      ...head,
      list(
        'items',
        'Fonctionnalités',
        [eyebrow, itemTitle, itemText, media],
        1,
        8,
      ),
    ],
  },
  {
    type: 'CAPABILITY_GRID',
    label: 'Domaines fonctionnels',
    group: 'Verticale',
    description: 'Couverture fonctionnelle par domaine.',
    layouts: [
      { id: 'GRID', label: 'Grille' },
      { id: 'INDEX', label: 'Index numéroté' },
    ],
    fields: [
      ...head,
      list('items', 'Domaines', [itemTitle, itemText, link], 2, 16),
    ],
  },
  {
    type: 'APPLICATION_SHOWCASE',
    label: 'Applications',
    group: 'Verticale',
    description: 'Applications publiées dans le registre de la verticale.',
    layouts: one,
    fields: head,
    source: 'APPLICATIONS',
  },
  {
    type: 'DASHBOARD_GALLERY',
    label: 'Galerie d’écrans',
    group: 'Verticale',
    description: 'Captures ; les prototypes sont signalés au visiteur.',
    layouts: [
      { id: 'GRID', label: 'Grille' },
      { id: 'FILMSTRIP', label: 'Bande défilante' },
    ],
    fields: [
      ...head,
      list(
        'items',
        'Écrans',
        [itemTitle, { ...itemText, required: false }, mustMedia],
        1,
        12,
      ),
    ],
  },
  {
    type: 'MOBILE_EXPERIENCE',
    label: 'Expérience mobile',
    group: 'Verticale',
    description: 'Usage sur téléphone ou tablette.',
    layouts: sides,
    fields: [
      ...head,
      mustMedia,
      list('points', 'Points clés', [itemTitle, itemText], 0, 5),
    ],
  },
  {
    type: 'WORKFLOW_SHOWCASE',
    label: 'Parcours métier',
    group: 'Verticale',
    description: 'Étapes d’un processus réel du métier.',
    layouts: [
      { id: 'TIMELINE', label: 'Frise' },
      { id: 'STEPS', label: 'Étapes' },
    ],
    fields: [
      ...head,
      list(
        'steps',
        'Étapes',
        [
          itemTitle,
          itemText,
          { key: 'actor', label: 'Acteur', type: 'text', max: 60 },
        ],
        2,
        14,
      ),
    ],
  },
  {
    type: 'DETAIL_LISTS',
    label: 'Listes détaillées par thème',
    group: 'Verticale',
    description:
      'Contenu complet d’un domaine : un bloc par thème, un point par ligne.',
    layouts: [
      { id: 'ACCORDION', label: 'Blocs à déplier' },
      { id: 'CARDS', label: 'Cartes' },
      { id: 'COLUMNS', label: 'Colonnes' },
    ],
    fields: [
      ...head,
      list(
        'groups',
        'Thèmes',
        [
          eyebrow,
          itemTitle,
          { ...itemText, required: false },
          {
            key: 'lines',
            label: 'Points',
            type: 'textarea',
            required: true,
            max: 2000,
            help: 'Un point par ligne.',
          },
          link,
        ],
        1,
        20,
      ),
    ],
  },
  {
    type: 'REFERENCE_TABLE',
    label: 'Tableau de référence',
    group: 'Information',
    description:
      'Deux ou trois colonnes : événement et action, indicateur et définition…',
    layouts: one,
    fields: [
      ...head,
      {
        key: 'columnA',
        label: 'Titre de la colonne 1',
        type: 'text',
        required: true,
        max: 60,
      },
      {
        key: 'columnB',
        label: 'Titre de la colonne 2',
        type: 'text',
        required: true,
        max: 60,
      },
      {
        key: 'columnC',
        label: 'Titre de la colonne 3',
        type: 'text',
        max: 60,
        help: 'Vide : le tableau garde deux colonnes.',
      },
      list(
        'rows',
        'Lignes',
        [
          {
            key: 'a',
            label: 'Colonne 1',
            type: 'text',
            required: true,
            max: 120,
          },
          {
            key: 'b',
            label: 'Colonne 2',
            type: 'text',
            required: true,
            max: 240,
          },
          { key: 'c', label: 'Colonne 3', type: 'text', max: 240 },
        ],
        1,
        30,
      ),
    ],
  },
  {
    type: 'PRICING_TABLE',
    label: 'Formules et prix',
    group: 'Commercial',
    description:
      'Formules publiées du catalogue commercial ; aucun prix n’est saisi ici.',
    layouts: one,
    fields: [
      ...head,
      {
        key: 'emptyText',
        label: 'Texte sans formule publiée',
        type: 'textarea',
        max: 240,
      },
      primary,
    ],
    source: 'PLANS',
  },
  {
    type: 'VERTICAL_COMPARISON',
    label: 'Comparaison des formules',
    group: 'Commercial',
    description:
      'Compare les formules publiées du catalogue ; absente sans formule.',
    layouts: one,
    fields: head,
    source: 'PLANS',
  },
  {
    type: 'FINAL_CTA',
    label: 'Appel à l’action',
    group: 'Commercial',
    description: 'Dernière invitation de la page.',
    layouts: [
      { id: 'CENTERED', label: 'Centré' },
      { id: 'SPLIT', label: 'Partagé' },
    ],
    fields: [...head, { ...primary, required: true }, secondary],
  },
  {
    type: 'TESTIMONIAL',
    label: 'Témoignage',
    group: 'Preuves',
    description: 'Citation d’un client réel, avec accord écrit.',
    layouts: one,
    fields: [
      {
        key: 'quote',
        label: 'Citation',
        type: 'textarea',
        required: true,
        max: 500,
      },
      {
        key: 'author',
        label: 'Auteur',
        type: 'code',
        required: true,
        max: 120,
      },
      {
        key: 'role',
        label: 'Fonction et établissement',
        type: 'text',
        required: true,
        max: 160,
      },
      evidence,
    ],
  },
  {
    type: 'CASE_STUDY',
    label: 'Étude de cas',
    group: 'Preuves',
    description: 'Contexte, mise en place et résultat vérifiable.',
    layouts: one,
    fields: [
      ...head,
      { ...body(600), key: 'context', label: 'Contexte' },
      { ...body(600), key: 'solution', label: 'Mise en place' },
      { ...body(600), key: 'result', label: 'Résultat' },
      media,
      evidence,
    ],
  },
  {
    type: 'FAQ',
    label: 'Questions fréquentes',
    group: 'Information',
    description: 'Questions propres à la verticale.',
    layouts: one,
    fields: [
      ...head,
      list(
        'items',
        'Questions',
        [
          {
            key: 'question',
            label: 'Question',
            type: 'text',
            required: true,
            max: 180,
          },
          {
            key: 'answer',
            label: 'Réponse',
            type: 'textarea',
            required: true,
            max: 900,
          },
        ],
        1,
        20,
      ),
    ],
  },
  {
    type: 'RESOURCES',
    label: 'Ressources',
    group: 'Information',
    description: 'Guides et documents de la verticale.',
    layouts: one,
    fields: [
      ...head,
      list(
        'items',
        'Ressources',
        [itemTitle, itemText, { ...link, required: true }],
        1,
        12,
      ),
    ],
  },
  {
    type: 'EDITORIAL_TEXT',
    label: 'Texte',
    group: 'Information',
    description: 'Paragraphes simples, séparés par une ligne vide.',
    layouts: one,
    fields: [{ ...title, required: false }, body(6000)],
  },
  {
    type: 'LEGAL_NOTICE',
    label: 'Mention légale de la verticale',
    group: 'Information',
    description: 'Limites d’usage et obligations propres au métier.',
    layouts: one,
    fields: [title, body(6000)],
  },
];

export const SECTION_TYPE_BY_ID = new Map(
  SECTION_TYPES.map((s) => [s.type, s]),
);
