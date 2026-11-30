"use client";

import { useState } from "react";
import { PricedPanel, VisitPanel, type EstimatorItem } from "./EstimatorPanels";

export type { EstimatorItem };

const panel = (item: EstimatorItem) =>
  item.priced ? <PricedPanel key={item.slug} item={{ ...item, priced: item.priced }} /> : <VisitPanel key={item.slug} item={item} />;

/** Pick what you need on the left; see its starting budget, or how its price is worked out, on the right. */
export default function Estimator({ items, initial }: { items: EstimatorItem[]; initial?: string }) {
  const [slug, setSlug] = useState(initial && items.some((i) => i.slug === initial) ? initial : items[0].slug);
  const item = items.find((i) => i.slug === slug) ?? items[0];

  // A single item (a collection page) needs no list: just its panel.
  if (items.length === 1) return <div className="rounded-lg border border-border bg-white p-5 sm:p-8">{panel(item)}</div>;

  return (
    <div className="rounded-lg border border-border bg-white p-3 sm:p-5 lg:p-7">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-9">
        <div className="lg:col-span-4">
          <label htmlFor="est-item" className="field-label lg:hidden">What do you need?</label>
          <select id="est-item" className="field lg:hidden" value={slug} onChange={(e) => setSlug(e.target.value)}>
            {items.map((i) => (
              <option key={i.slug} value={i.slug}>{i.title}</option>
            ))}
          </select>
          <ul className="hidden flex-col gap-1 lg:flex" role="tablist" aria-label="What do you need?">
            {items.map((i) => {
              const on = i.slug === slug;
              return (
                <li key={i.slug}>
                  <button type="button" role="tab" aria-selected={on} onClick={() => setSlug(i.slug)} className={"flex w-full items-center justify-between gap-3 rounded-md px-4 py-3 text-left font-dm text-[14.5px] transition-colors " + (on ? "bg-charcoal font-semibold text-white" : "text-charcoal hover:bg-sand")}>
                    <span>{i.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="p-2 sm:p-3 lg:col-span-8 lg:p-0" role="tabpanel">{panel(item)}</div>
      </div>
    </div>
  );
}
