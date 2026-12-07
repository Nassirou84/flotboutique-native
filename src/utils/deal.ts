import type { ActualVariant, Product } from '@/types/product';

export interface DisplayedPrice {
  /** What the customer pays: the deal price while a deal is live, else the normal price. */
  price: number;
  /** Struck-through price: the normal price during a deal, else the previous price. 0 when none. */
  wasPrice: number;
  /** The live deal's percentage, null without a deal. */
  dealPercent: number | null;
}

/**
 * The prices to show for a product or one of its variants. During a deal actualPrice stays the normal price (the API
 * sends dealPrice next to it): the deal price is shown, the normal price struck through.
 */
export const displayedPrice = (
  product: Pick<Product, 'actualPrice' | 'lastPrice' | 'previousPrice' | 'dealPrice' | 'deal'>,
  variant?: Pick<ActualVariant, 'actualPrice' | 'previousPrice' | 'dealPrice'> | null,
): DisplayedPrice => {
  const normal = (variant ? variant.actualPrice : product.actualPrice) ?? product.actualPrice ?? 0;
  const dealPrice = product.deal ? (variant ? variant.dealPrice : product.dealPrice) : null;
  if (dealPrice != null && dealPrice < normal) {
    return { price: dealPrice, wasPrice: normal, dealPercent: product.deal?.percent ?? null };
  }
  const was = (variant ? variant.previousPrice : (product.lastPrice ?? product.previousPrice)) ?? 0;
  return { price: normal, wasPrice: was > normal ? was : 0, dealPercent: null };
};

export type TimeLeft = { days: number; hours: number; minutes: number };

/** Time left until `endsAt`, null once it has passed (or without a date). */
export const timeLeft = (endsAt: string | null | undefined, now: number = Date.now()): TimeLeft | null => {
  if (!endsAt) return null;
  const ms = new Date(endsAt).getTime() - now;
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const minutes = Math.floor(ms / 60000);
  return { days: Math.floor(minutes / 1440), hours: Math.floor((minutes % 1440) / 60), minutes: minutes % 60 };
};

const DAY_MS = 86_400_000;

export type DealClock = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Share of the deal's window still to run, 1 at the start, 0 at the end. */
  left: number;
  /** In its last 24 hours. */
  lastHours: boolean;
  ended: boolean;
};

/** Full ticking clock for a deal, down to the second, with the fuse share and "last hours" state — like the storefront's. */
export const dealClock = (startsAt: string, endsAt: string, now: number = Date.now()): DealClock => {
  const start = new Date(startsAt).getTime();
  const end = new Date(endsAt).getTime();
  const ms = Math.max(0, end - now);
  const total = end - start;
  return {
    days: Math.floor(ms / DAY_MS),
    hours: Math.floor((ms % DAY_MS) / 3_600_000),
    minutes: Math.floor((ms % 3_600_000) / 60_000),
    seconds: Math.floor((ms % 60_000) / 1000),
    left: total > 0 ? Math.min(1, ms / total) : 0,
    lastHours: ms > 0 && ms < DAY_MS,
    ended: ms === 0,
  };
};
