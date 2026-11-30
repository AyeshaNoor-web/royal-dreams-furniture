import type { EstimatorItem } from "@/components/site/Estimator";
import { categories } from "./gallery";
import { calculatorOnly, factorsOf, priceOf } from "./pricing";

const FALLBACK_SEND = "A photo of the room and rough sizes.";

/** The estimator's list: priced collections first, then the rest in catalogue order. */
export const estimatorItems: EstimatorItem[] = [
  ...categories.map((c) => {
    const f = factorsOf(c.slug);
    return { slug: c.slug, title: c.title, priced: priceOf(c.slug), depends: f?.depends ?? [], send: f?.send ?? FALLBACK_SEND };
  }),
  ...calculatorOnly.map((c) => ({ slug: c.slug, title: c.title, priced: priceOf(c.slug), depends: [], send: FALLBACK_SEND })),
].sort((a, b) => Number(!!b.priced) - Number(!!a.priced));
