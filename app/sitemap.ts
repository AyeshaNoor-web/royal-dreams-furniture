import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { categories } from "@/lib/gallery";
import { products } from "@/lib/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/collections", "/pricing", "/quote", "/gallery", "/about", "/contact"].map((p) => ({
    url: SITE.url + p,
    lastModified: now,
  }));
  // Photos are listed with their page so they can be found in image search.
  const cats = categories.map((c) => ({ url: SITE.url + "/collections/" + c.slug, lastModified: now, images: [SITE.url + c.cover.src] }));
  const items = products.map((p) => ({ url: SITE.url + p.href, lastModified: now, images: p.photos.map((i) => SITE.url + i.src) }));
  return [...pages, ...cats, ...items];
}
