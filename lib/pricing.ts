// Starting prices for the budget calculator. ONLY figures the client has confirmed go in this file, and they are
// shown ONLY inside the calculator: never beside a product, a card or a menu item.
//
// Confirmed by the client on WhatsApp:
//   21 Nov 2026  cabinets (fitted wardrobes, walk-in closets) per square metre of cabinet front, by door type:
//                simple wood 700, wood-framed glass 900, aluminium-framed glass 1,100
//   30 Nov 2026  sofa and majlis from 600 per metre; dressing table from 1,800; bed from 1,700 king size, single 1,350;
//                wallpaper from 650 per wall; TV media wall from 2,900; dining table from 2,300; dining chair from 750;
//                coffee table from 1,400; curtains from 1,200 (blackout with sheer, standard size 3 m by 3 m)
// All figures are AED. Wall paneling and display shelving have no confirmed price, so they stay "quoted after a visit".
import { quoteFactors } from "./quote";

export interface Rate {
  id: string;
  label: string;
  blurb?: string;
  /** AED */
  rate: number;
}

interface Base {
  /** Lowest starting price, AED */
  from: number;
  /** What `from` is charged per, e.g. "per sq m". Empty for a price per piece. */
  per: string;
  /** One line under the total: what the figure covers and what can change it. */
  covers: string;
}

export type Priced =
  /** Width times height of the cabinet front, times the rate of the chosen door. */
  | (Base & { kind: "area"; rates: Rate[] })
  /** Length in metres times one rate. */
  | (Base & { kind: "length"; rate: number; label: string; hint: string; min: number; max: number; start: number })
  /** One piece, in the chosen size. */
  | (Base & { kind: "choice"; label: string; rates: Rate[] })
  /** A number of pieces times one rate, with an optional fixed piece added (a dining table with its chairs). */
  | (Base & { kind: "count"; rate: number; label: string; one: string; many: string; min: number; max: number; start: number; fixed?: { label: string; rate: number } })
  /** One piece at its starting price. */
  | (Base & { kind: "fixed"; piece: string });

export const cabinetRates: Rate[] = [
  { id: "wood", label: "Simple wood doors", blurb: "Plain wood or lacquered doors, flush or fluted.", rate: 700 },
  { id: "wood-glass", label: "Wood-framed glass doors", blurb: "Wooden frames with clear, tinted or fluted glass.", rate: 900 },
  { id: "aluminium-glass", label: "Aluminium-framed glass doors", blurb: "Slim aluminium frames with glass.", rate: 1100 },
];

const cabinets: Priced = {
  kind: "area",
  from: 700,
  per: "per sq m",
  rates: cabinetRates,
  covers: "A guide for the cabinets only. Lighting, islands and accessories are quoted after the free measurement.",
};

const SIZE_AND_FINISH = "The size, material and finish you choose can raise it.";

const priced: Record<string, Priced> = {
  "fitted-wardrobes": cabinets,
  "walk-in-closets": cabinets,
  sofas: {
    kind: "length", from: 600, per: "per metre", rate: 600,
    label: "Length of the sofa", hint: "For an L-shape or a majlis, add the lengths of all sides.",
    min: 1.5, max: 15, start: 3,
    covers: "A starting figure for the length you entered. The fabric, foam and design you choose can raise it.",
  },
  beds: {
    kind: "choice", from: 1350, per: "", label: "Choose the size",
    rates: [
      { id: "king", label: "King size bed", rate: 1700 },
      { id: "single", label: "Single bed", rate: 1350 },
    ],
    covers: "A starting price for one bed. " + SIZE_AND_FINISH,
  },
  "dressing-tables": { kind: "fixed", from: 1800, per: "", piece: "One dressing table", covers: "A starting price for one dressing table. " + SIZE_AND_FINISH },
  "tv-units": { kind: "fixed", from: 2900, per: "", piece: "One TV media wall", covers: "A starting price for one TV media wall. " + SIZE_AND_FINISH },
  "coffee-tables": { kind: "fixed", from: 1400, per: "", piece: "One coffee table", covers: "A starting price for one coffee table. " + SIZE_AND_FINISH },
  "dining-tables": {
    kind: "count", from: 2300, per: "", rate: 750,
    label: "Number of chairs", one: "chair", many: "chairs", min: 0, max: 12, start: 6,
    fixed: { label: "Dining table", rate: 2300 },
    covers: "Starting prices for one dining table and the chairs you chose. " + SIZE_AND_FINISH,
  },
  curtains: {
    kind: "count", from: 1200, per: "per window", rate: 1200,
    label: "Number of windows", one: "window", many: "windows", min: 1, max: 12, start: 1,
    covers: "Blackout with sheer, for a standard window of 3 m by 3 m. Other sizes are quoted after the free measurement.",
  },
  wallpaper: {
    kind: "count", from: 650, per: "per wall", rate: 650,
    label: "Number of walls", one: "wall", many: "walls", min: 1, max: 12, start: 1,
    covers: "A starting price per wall. The wallpaper you choose and the size of the wall can raise it.",
  },
};

/** Priced in the calculator but without a collection of its own on the site. */
export const calculatorOnly = [{ slug: "wallpaper", title: "Wallpaper" }];

export const aed = (n: number) => "AED " + Math.round(n).toLocaleString("en-US");
export const priceOf = (slug: string): Priced | null => priced[slug] ?? null;
export const pricedSlugs = Object.keys(priced);
export const factorsOf = (slug: string) => quoteFactors.find((f) => f.slug === slug);

export interface Choice {
  /** metres, cabinets */
  w?: number;
  h?: number;
  /** metres, sofas */
  length?: number;
  /** door type or bed size */
  rateId?: string;
  /** chairs, windows or walls */
  count?: number;
}

export interface Budget {
  /** AED, a whole number */
  total: number;
  /** How the total was reached, shown above it. */
  working: string;
  /** The same in a sentence, for the quote request and the WhatsApp message. */
  note: string;
}

/** One decimal, without a trailing ".0". */
export const m = (n: number) => n.toFixed(1).replace(/\.0$/, "");
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
/** Tenths of a unit as a whole number, so no total ever carries a floating-point error. */
const tenths = (n: number) => Math.round(n * 10);

/** The one place a budget is worked out. Every figure on the calculator comes from here. */
export function budget(title: string, p: Priced, c: Choice = {}): Budget {
  const end = (total: number) => " Website starting budget " + aed(total) + ".";
  switch (p.kind) {
    case "area": {
      const rate = p.rates.find((r) => r.id === c.rateId) ?? p.rates[0];
      const w = tenths(clamp(c.w ?? 3, 1, 8));
      const h = tenths(clamp(c.h ?? 2.6, 2, 3.6));
      // Area to one decimal place, exactly as it is shown, then times the rate.
      const sqm10 = Math.round((w * h) / 10);
      const total = Math.round((sqm10 * rate.rate) / 10);
      return {
        total,
        working: m(sqm10 / 10) + " sq m of cabinet front × " + aed(rate.rate),
        note: title + ": about " + m(w / 10) + " m wide by " + m(h / 10) + " m high (" + m(sqm10 / 10) + " sq m), " + rate.label.toLowerCase() + "." + end(total),
      };
    }
    case "length": {
      const len = tenths(clamp(c.length ?? p.start, p.min, p.max));
      const total = Math.round((len * p.rate) / 10);
      return { total, working: m(len / 10) + " m × " + aed(p.rate), note: title + ": about " + m(len / 10) + " m long." + end(total) };
    }
    case "choice": {
      const rate = p.rates.find((r) => r.id === c.rateId) ?? p.rates[0];
      return { total: rate.rate, working: rate.label, note: title + ": " + rate.label.toLowerCase() + "." + end(rate.rate) };
    }
    case "count": {
      const n = Math.round(clamp(c.count ?? p.start, p.min, p.max));
      const unit = n === 1 ? p.one : p.many;
      const total = (p.fixed?.rate ?? 0) + n * p.rate;
      const parts = n + " " + unit + " × " + aed(p.rate);
      return {
        total,
        working: p.fixed ? p.fixed.label + " " + aed(p.fixed.rate) + (n ? " + " + parts : "") : parts,
        note: title + ": " + (p.fixed ? "one " + p.fixed.label.toLowerCase() + (n ? " with " + n + " " + unit : "") : n + " " + unit) + "." + end(total),
      };
    }
    case "fixed":
      return { total: p.from, working: p.piece, note: title + "." + end(p.from) };
  }
}
