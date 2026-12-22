/** Mails of a customer request, in the language of the request. Plain words, no promise. */
type Locale = 'fr' | 'en' | 'sw';
export type CustomerMailKind =
  | 'RECEIVED'
  | 'INFORMATION_REQUIRED'
  | 'QUOTATION_PENDING'
  | 'APPROVED'
  | 'REJECTED';

const FOLLOW: Record<Locale, string> = {
  fr: 'Ouvrez votre lien de suivi pour voir l’avancement. Ce lien est personnel : ne le partagez pas.',
  en: 'Open your tracking link to see the progress. This link is personal: do not share it.',
  sw: 'Fungua kiungo chako cha ufuatiliaji kuona maendeleo. Kiungo hiki ni chako binafsi: usikishiriki.',
};
const REFERENCE: Record<Locale, string> = {
  fr: 'Référence',
  en: 'Reference',
  sw: 'Kumbukumbu',
};
const TEXTS: Record<CustomerMailKind, Record<Locale, [string, string]>> = {
  RECEIVED: {
    fr: [
      'Votre demande est enregistrée',
      'Nous avons bien reçu votre demande. Notre équipe va l’examiner.',
    ],
    en: [
      'Your request is registered',
      'We have received your request. Our team will review it.',
    ],
    sw: [
      'Ombi lako limesajiliwa',
      'Tumepokea ombi lako. Timu yetu italikagua.',
    ],
  },
  INFORMATION_REQUIRED: {
    fr: [
      'Une précision est nécessaire',
      'Nous avons besoin d’une précision pour poursuivre votre demande :',
    ],
    en: [
      'We need more information',
      'We need more information to continue with your request:',
    ],
    sw: [
      'Tunahitaji maelezo zaidi',
      'Tunahitaji maelezo zaidi ili kuendelea na ombi lako:',
    ],
  },
  QUOTATION_PENDING: {
    fr: [
      'Nous préparons votre proposition',
      'Notre équipe prépare une proposition commerciale pour votre demande.',
    ],
    en: [
      'We are preparing your proposal',
      'Our team is preparing a commercial proposal for your request.',
    ],
    sw: [
      'Tunaandaa pendekezo lako',
      'Timu yetu inaandaa pendekezo la kibiashara kwa ombi lako.',
    ],
  },
  APPROVED: {
    fr: [
      'Votre demande est acceptée',
      'Votre demande est acceptée. Les étapes suivantes apparaîtront sur votre page de suivi.',
    ],
    en: [
      'Your request is accepted',
      'Your request is accepted. The next steps will appear on your tracking page.',
    ],
    sw: [
      'Ombi lako limekubaliwa',
      'Ombi lako limekubaliwa. Hatua zinazofuata zitaonekana kwenye ukurasa wako wa ufuatiliaji.',
    ],
  },
  REJECTED: {
    fr: [
      'Votre demande est close',
      'Nous ne pouvons pas donner suite à votre demande. Notre équipe reste joignable depuis notre site.',
    ],
    en: [
      'Your request is closed',
      'We cannot proceed with your request. You can still reach our team from our website.',
    ],
    sw: [
      'Ombi lako limefungwa',
      'Hatuwezi kuendelea na ombi lako. Bado unaweza kuwasiliana na timu yetu kupitia tovuti yetu.',
    ],
  },
};

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

export const isCustomerMail = (kind: string): kind is CustomerMailKind =>
  kind in TEXTS;

export function customerMail(
  kind: CustomerMailKind,
  locale: Locale,
  input: {
    vertical: string;
    reference: string;
    /** Only known when the link has just been created: the platform keeps its hash only. */
    link?: string | null;
    message?: string | null;
  },
) {
  const [title, body] = TEXTS[kind][locale];
  const lines = [
    body,
    // The reason of a refusal is internal: it is never sent.
    kind === 'INFORMATION_REQUIRED' ? (input.message ?? '') : '',
    `${REFERENCE[locale]} : ${input.reference}`,
    kind === 'REJECTED' ? '' : FOLLOW[locale],
    input.link ?? '',
  ].filter(Boolean);
  return {
    subject: `${input.vertical} — ${title}`.replace(/[\r\n]+/g, ' '),
    text: lines.join('\n\n'),
    html: lines
      .map((line) =>
        line === input.link
          ? `<p><a href="${escape(line)}">${escape(line)}</a></p>`
          : `<p>${escape(line).replace(/\n/g, '<br>')}</p>`,
      )
      .join(''),
  };
}
