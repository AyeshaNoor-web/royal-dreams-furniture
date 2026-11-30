"use client";

import Link from "next/link";
import { useState } from "react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { aed, budget, m, type Choice, type Priced, type Rate } from "@/lib/pricing";
import { quoteHref, quoteItems } from "@/lib/quote-link";
import { whatsappLink } from "@/lib/site";

export interface EstimatorItem {
  slug: string;
  title: string;
  priced: Priced | null;
  depends: string[];
  send: string;
}

const heading = "font-serif text-2xl font-medium leading-tight text-charcoal sm:text-[1.9rem]";
const fieldLabel = "font-dm text-sm font-semibold text-charcoal";
/** The quote form only knows the collections; anything else goes in as "Something else" with the note. */
const quoteItem = (slug: string) => (quoteItems.some((q) => q.id === slug) ? slug : "other");

function Slider({ id, label, value, min, max, step = 0.1, onChange }: { id: string; label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className={fieldLabel}>{label}</label>
        <output htmlFor={id} className="font-serif text-xl font-medium text-charcoal">{m(value)} m</output>
      </div>
      <input id={id} type="range" className="range mt-3" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function Counter({ id, label, value, min, max, onChange }: { id: string; label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const btn = "flex h-12 w-12 items-center justify-center rounded-md border border-border bg-white font-dm text-xl text-charcoal transition-colors hover:border-charcoal disabled:text-taupe-light disabled:hover:border-border";
  return (
    <div className="flex items-center justify-between gap-4">
      <span id={id} className={fieldLabel}>{label}</span>
      <div className="flex items-center gap-3" role="group" aria-labelledby={id}>
        <button type="button" className={btn} aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)}>&minus;</button>
        <output className="w-8 text-center font-serif text-2xl font-medium text-charcoal">{value}</output>
        <button type="button" className={btn} aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

function Options({ id, label, rates, per, value, onChange }: { id: string; label: string; rates: Rate[]; per: string; value: string; onChange: (id: string) => void }) {
  return (
    <>
      <p id={id} className={"mt-6 " + fieldLabel}>{label}</p>
      <div role="radiogroup" aria-labelledby={id} className={"mt-2.5 grid grid-cols-1 gap-2 " + (rates.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
        {rates.map((r) => {
          const on = r.id === value;
          return (
            <button key={r.id} type="button" role="radio" aria-checked={on} onClick={() => onChange(r.id)} className={"rounded-md border p-3.5 text-left transition-colors " + (on ? "border-charcoal bg-charcoal text-white" : "border-border bg-white text-charcoal hover:border-charcoal/50")}>
              <span className="block font-dm text-[14px] font-semibold leading-tight">{r.label}</span>
              <span className={"mt-1 block font-dm text-[13px] " + (on ? "text-white/75" : "text-taupe")}>{aed(r.rate)}{per ? " " + per : ""}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** A collection with a confirmed starting price: its inputs, the working and the total. */
export function PricedPanel({ item }: { item: EstimatorItem & { priced: Priced } }) {
  const p = item.priced;
  const [c, setC] = useState<Choice>({});
  const set = (patch: Choice) => setC((old) => ({ ...old, ...patch }));
  const b = budget(item.title, p, c);
  const rateId = c.rateId ?? (p.kind === "area" || p.kind === "choice" ? p.rates[0].id : "");

  return (
    <div>
      <h3 className={heading}>{item.title}</h3>
      <p className="mt-2 font-dm text-sm text-taupe">Starting from</p>
      <p className="font-serif text-2xl font-medium text-gold-dark">{aed(p.from)}{p.per ? " " + p.per : ""}</p>

      {p.kind === "area" && <Options id={"opt-" + item.slug} label="Choose the doors" rates={p.rates} per={p.per} value={rateId} onChange={(id) => set({ rateId: id })} />}
      {p.kind === "choice" && <Options id={"opt-" + item.slug} label={p.label} rates={p.rates} per="" value={rateId} onChange={(id) => set({ rateId: id })} />}

      <div className="mt-5 rounded-lg bg-sand p-5 sm:p-6">
        {p.kind === "area" && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Slider id={"w-" + item.slug} label="Width of the wall" value={c.w ?? 3} min={1} max={8} onChange={(w) => set({ w })} />
            <Slider id={"h-" + item.slug} label="Height" value={c.h ?? 2.6} min={2} max={3.6} onChange={(h) => set({ h })} />
          </div>
        )}
        {p.kind === "length" && (
          <>
            <Slider id={"l-" + item.slug} label={p.label} value={c.length ?? p.start} min={p.min} max={p.max} step={0.5} onChange={(length) => set({ length })} />
            <p className="mt-3 font-dm text-[13px] text-taupe">{p.hint}</p>
          </>
        )}
        {p.kind === "count" && <Counter id={"n-" + item.slug} label={p.label} value={c.count ?? p.start} min={p.min} max={p.max} onChange={(count) => set({ count })} />}

        <div className={p.kind === "choice" || p.kind === "fixed" ? "" : "mt-6 border-t border-charcoal/10 pt-5"} aria-live="polite">
          <p className="font-dm text-[13px] text-taupe">{b.working}</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
            <span className="font-dm text-sm text-taupe">Starting budget</span>
            <span className="font-serif text-[2rem] font-medium leading-none text-charcoal sm:text-[2.5rem]">{aed(b.total)}</span>
          </p>
          <p className="mt-2.5 font-dm text-[12.5px] leading-relaxed text-taupe">{p.covers} Your exact quotation follows the free home visit.</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <Link href={quoteHref({ item: quoteItem(item.slug), note: b.note })} className="btn-accent">Request a quote for this</Link>
        <a href={whatsappLink("Hello, I used the budget calculator on your website. " + b.note + " Could you send me an exact quotation?")} target="_blank" rel="noopener noreferrer" className="btn-line"><WhatsAppIcon className="h-4 w-4 text-[#128C4B]" /> Ask on WhatsApp</a>
      </div>
    </div>
  );
}

/** A collection without a confirmed price: what the price depends on and how to get a figure. */
export function VisitPanel({ item }: { item: EstimatorItem }) {
  return (
    <div>
      <h3 className={heading}>{item.title}</h3>
      <p className="mt-2 font-serif text-xl font-medium text-gold-dark sm:text-2xl">Quoted after a free visit</p>
      <p className="mt-3 max-w-xl font-dm text-[15px] leading-relaxed text-taupe">
        This is made to the size of your room, so the price follows the measurement. We measure for free and give you a written quotation before you decide anything.
      </p>
      <div className="mt-5 grid grid-cols-1 gap-4 rounded-lg bg-sand p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <p className={fieldLabel}>The price depends on</p>
          <ul className="mt-2.5 flex flex-col gap-2">
            {item.depends.map((d) => (
              <li key={d} className="flex gap-2.5 font-dm text-[14px] leading-snug text-charcoal">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" aria-hidden="true" />{d}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={fieldLabel}>For a first rough figure, send us</p>
          <p className="mt-2.5 font-dm text-[14px] leading-relaxed text-charcoal">{item.send}</p>
          <p className="mt-3 font-dm text-[13px] leading-relaxed text-taupe">We reply on WhatsApp within a working day.</p>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <Link href={quoteHref({ item: quoteItem(item.slug) })} className="btn-accent">Request a quote for this</Link>
        <a href={whatsappLink("Hello, I would like a quotation for " + item.title.toLowerCase() + ". I can send photos and sizes of the room.")} target="_blank" rel="noopener noreferrer" className="btn-line"><WhatsAppIcon className="h-4 w-4 text-[#128C4B]" /> Ask on WhatsApp</a>
      </div>
    </div>
  );
}
