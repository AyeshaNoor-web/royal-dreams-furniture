// Search and sharing metadata, built in one place so every page carries its own address, title and picture.
// The business works in the UAE only, so titles and descriptions name the Emirates people search from.
import type { Metadata } from "next";
import { SITE } from "./site";

export const OG_IMAGE = { url: "/og-image.jpg", width: 1200, height: 630, alt: SITE.name + " showroom" };

interface PageMeta {
  /** Without the site name: the layout template adds it. */
  title: string;
  description: string;
  /** Path from the root, "/about". */
  path: string;
  image?: { url: string; alt: string };
}

export function pageMeta({ title, description, path, image }: PageMeta): Metadata {
  const full = title + " | " + SITE.name;
  const images = [image ?? OG_IMAGE];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_AE", siteName: SITE.name, url: path, title: full, description, images },
    twitter: { card: "summary_large_image", title: full, description, images: images.map((i) => i.url) },
  };
}

/** What people type into Google for each collection, with where the team works. */
const collectionTitles: Record<string, string> = {
  sofas: "Custom Sofas & Majlis in Dubai, Sharjah & the UAE",
  "coffee-tables": "Marble Coffee Tables Made to Order in the UAE",
  "tv-units": "TV Units & Media Walls in Dubai, Sharjah & the UAE",
  "wall-paneling": "Wall Paneling in Dubai, Sharjah & the UAE",
  "display-shelving": "Custom Display Shelving & Wall Units in the UAE",
  beds: "Custom Beds & Kids Beds Made to Measure in the UAE",
  "walk-in-closets": "Walk-in Closets in Dubai, Sharjah & the UAE",
  "fitted-wardrobes": "Fitted Wardrobes in Dubai, Sharjah & the UAE",
  "dressing-tables": "Custom Dressing Tables in Dubai & the UAE",
  "dining-tables": "Marble Dining Tables & Chairs in Dubai & the UAE",
  curtains: "Curtains & Blackout Curtains in Dubai, Sharjah & the UAE",
};

export const collectionTitle = (slug: string, fallback: string) => collectionTitles[slug] ?? fallback + " in the UAE";
/** Short enough to show in full on a results page. */
export const collectionDescription = (short: string) =>
  short + " Made to measure in our own workshop, with a free home visit across Dubai, Sharjah, Abu Dhabi and all Emirates.";

/** JSON-LD for a script tag, with "<" escaped so text can never close the tag. */
export const ld = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

/** Home / Products / Sofas, as search engines read it. */
export const breadcrumbLd = (items: { label: string; href?: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ label: "Home", href: "/" }, ...items].map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.label,
    ...(c.href ? { item: SITE.url + (c.href === "/" ? "" : c.href) } : {}),
  })),
});
