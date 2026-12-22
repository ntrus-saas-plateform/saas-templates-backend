import {
  DomainError,
  ErrorCode,
} from '../../../../core/domain/errors/domain-error.js';
import type { CatalogFacts } from './vertical-workspace.js';

export type Estimate =
  | {
      status: 'PRICED';
      currency: string;
      billingFrequency: string | null;
      lines: { code: string; name: string; amount: string }[];
      total: string;
    }
  | { status: 'QUOTE'; lines: { code: string; name: string }[] };

const MICRO = 1_000_000n;
const toMicro = (amount: string) => {
  const [whole, decimals = ''] = amount.split('.');
  return BigInt(whole!) * MICRO + BigInt(decimals.padEnd(6, '0').slice(0, 6));
};
const fromMicro = (n: bigint) => {
  const decimals = (n % MICRO).toString().padStart(6, '0').replace(/0+$/, '');
  return `${n / MICRO}${decimals ? `.${decimals.padEnd(2, '0')}` : ''}`;
};

/**
 * Price of a configuration from the published price books only. As soon as one line has no
 * official price in the same currency and period, the answer is a quotation, never a partial sum.
 */
export function estimate(
  facts: CatalogFacts,
  input: {
    planCode: string;
    addonCodes: string[];
    currency?: string | null;
    billingFrequency?: string | null;
  },
): Estimate {
  const refuse = (message: string): never => {
    throw new DomainError(ErrorCode.VALIDATION_ERROR, message);
  };
  const plan = facts.plans.find((p) => p.code === input.planCode);
  if (!plan) return refuse('Cette formule n’est pas disponible');
  const chosen = [...new Set(input.addonCodes)].map((code) => {
    const addon = facts.addons.find((a) => a.code === code);
    if (
      !addon ||
      !addon.plans.some(
        (p) => p.code === plan.code && p.compatibility !== 'INCOMPATIBLE',
      )
    ) {
      return refuse(
        `L’option « ${addon?.name ?? code} » n’est pas compatible avec cette formule`,
      );
    }
    return addon;
  });
  const required = facts.addons.filter(
    (a) =>
      !chosen.includes(a) &&
      a.plans.some(
        (p) => p.code === plan.code && p.compatibility === 'REQUIRED',
      ),
  );
  const items = [plan, ...required, ...chosen];
  const quote: Estimate = {
    status: 'QUOTE',
    lines: items.map(({ code, name }) => ({ code, name })),
  };
  if (plan.priceMode !== 'AUTHORITATIVE') return quote;
  const base = plan.prices.find(
    (p) =>
      (!input.currency || p.currency === input.currency) &&
      (!input.billingFrequency ||
        p.billingFrequency === input.billingFrequency),
  );
  if (!base) return quote;
  const lines: { code: string; name: string; amount: string }[] = [];
  for (const item of items) {
    const price = item.prices.find(
      (p) =>
        p.currency === base.currency &&
        p.billingFrequency === base.billingFrequency,
    );
    if (!price) return quote;
    lines.push({ code: item.code, name: item.name, amount: price.amount });
  }
  return {
    status: 'PRICED',
    currency: base.currency,
    billingFrequency: base.billingFrequency,
    lines,
    total: fromMicro(lines.reduce((sum, l) => sum + toMicro(l.amount), 0n)),
  };
}

/** What the platform really knows about a request. Nothing here is computed from the calendar. */
export type RequestFacts = {
  applicationStatus: string;
  submittedAt: Date | null;
  decidedAt: Date | null;
  decisionReason: string | null;
  subscription: { number: string; status: string; startAt: Date | null } | null;
  provisioning: {
    status: string;
    completedAt: Date | null;
    done: number;
    total: number;
  } | null;
  access: {
    hostname: string;
    applications: { name: string; kind: string }[];
  } | null;
};

const INFO = new Set(['INFORMATION_REQUIRED', 'DOCUMENTS_PENDING']);
const REVIEW = new Set([
  'IN_REVIEW',
  'UNDER_REVIEW',
  'INFORMATION_RECEIVED',
  'QUALIFICATION_PENDING',
]);
const CLOSED = new Set(['REJECTED', 'DISQUALIFIED', 'WITHDRAWN', 'EXPIRED']);
const ACCEPTED = new Set([
  'APPROVED',
  'QUALIFIED',
  'ACCEPTED',
  'CHECKOUT_READY',
  'CHECKOUT_PENDING',
  'COMPLETED',
  'CONVERTED',
]);
const LIVE_SUBSCRIPTION = new Set(['ACTIVE', 'TRIAL', 'TRIALING']);

export type StepState = 'DONE' | 'CURRENT' | 'PENDING' | 'FAILED';
export type RequestView = {
  state:
    | 'RECEIVED'
    | 'REVIEW'
    | 'INFORMATION'
    | 'QUOTE'
    | 'ACCEPTED'
    | 'CLOSED'
    | 'PREPARING'
    | 'DELAYED'
    | 'READY';
  steps: {
    key: 'RECEIVED' | 'REVIEW' | 'SUBSCRIPTION' | 'PREPARATION' | 'ACCESS';
    state: StepState;
    at: Date | null;
  }[];
};

export function requestView(f: RequestFacts): RequestView {
  const status = f.applicationStatus;
  const subscribed =
    !!f.subscription && LIVE_SUBSCRIPTION.has(f.subscription.status);
  const run = f.provisioning;
  // Ready needs both proofs: the run succeeded and an address really answers for the tenant.
  const ready = run?.status === 'SUCCEEDED' && !!f.access;
  const failed = run?.status === 'FAILED';
  const closed = CLOSED.has(status);
  const accepted = ACCEPTED.has(status) || !!f.subscription;
  const state: RequestView['state'] = ready
    ? 'READY'
    : failed
      ? 'DELAYED'
      : run
        ? 'PREPARING'
        : closed
          ? 'CLOSED'
          : accepted
            ? 'ACCEPTED'
            : INFO.has(status)
              ? 'INFORMATION'
              : status.startsWith('QUOTATION')
                ? 'QUOTE'
                : REVIEW.has(status)
                  ? 'REVIEW'
                  : 'RECEIVED';
  const step = (
    done: boolean,
    current: boolean,
    isFailed = false,
  ): StepState =>
    isFailed ? 'FAILED' : done ? 'DONE' : current ? 'CURRENT' : 'PENDING';
  return {
    state,
    steps: [
      { key: 'RECEIVED', state: 'DONE', at: f.submittedAt },
      { key: 'REVIEW', state: step(accepted, true, closed), at: f.decidedAt },
      {
        key: 'SUBSCRIPTION',
        state: step(subscribed || !!run, accepted && !closed),
        at: f.subscription?.startAt ?? null,
      },
      {
        key: 'PREPARATION',
        state: step(run?.status === 'SUCCEEDED', !!run, failed),
        at: run?.completedAt ?? null,
      },
      {
        key: 'ACCESS',
        state: step(ready, run?.status === 'SUCCEEDED'),
        at: null,
      },
    ],
  };
}
