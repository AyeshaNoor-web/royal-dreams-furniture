import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header, { type MenuGroup } from "@/components/site/Header";
import SiteFooter from "@/components/site/SiteFooter";
import MobileTabBar from "@/components/site/MobileTabBar";
import { categoriesInGroup, groups } from "@/lib/gallery";
import ChatWidget from "@/components/chat/ChatWidget";
import { SITE, areas } from "@/lib/site";
import { OG_IMAGE, ld } from "@/lib/seo";

// Fonts are bundled in app/fonts: fetching Google Fonts at build time has stalled builds on the development machine.
const display = localFont({
  src: [
    { path: "./fonts/playfair.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/playfair-italic.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
});
const body = localFont({ src: "./fonts/jost.woff2", weight: "400 600", variable: "--font-body", display: "swap" });

const title = "Made-to-Measure Furniture in Dubai, Sharjah & the UAE | " + SITE.name;
const description =
  "Made-to-measure sofas, majlis, beds, wardrobes, walk-in closets, media walls, dining tables and curtains. Built in our own workshop, with a free home visit across Dubai, Sharjah, Abu Dhabi and all Emirates.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: "%s | " + SITE.name },
  description,
  keywords: [
    "custom furniture UAE", "wall paneling Dubai", "walk-in closet Dubai", "fitted wardrobes UAE", "TV unit Dubai",
    "media wall UAE", "dressing table Dubai", "custom joinery Abu Dhabi", "made to measure wardrobes Sharjah", SITE.name,
  ],
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  publisher: SITE.name,
  openGraph: {
    type: "website",
    locale: "en_AE",
    url: SITE.url,
    siteName: SITE.name,
    title,
    description,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.jpg"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 } },
  // The business serves the UAE only: tell search engines where it is.
  alternates: { canonical: SITE.url },
  other: { "geo.region": "AE", "geo.placename": SITE.showroom.city + ", United Arab Emirates", "distribution": "United Arab Emirates" },
};

// Tells Google where the business is and which Emirates it serves, so the site is shown to people searching there.
const businessLd = {
  "@context": "https://schema.org",
  "@type": "FurnitureStore",
  "@id": SITE.url + "/#business",
  name: SITE.name,
  url: SITE.url,
  image: SITE.url + "/og-image.jpg",
  telephone: "+" + SITE.phones[0].intl,
  currenciesAccepted: "AED",
  address: { "@type": "PostalAddress", addressLocality: SITE.showroom.city, addressRegion: SITE.showroom.city, addressCountry: "AE" },
  areaServed: [{ "@type": "Country", name: "United Arab Emirates" }, ...[...areas.near.places, ...areas.far.places].map((name) => ({ "@type": "City", name }))],
  sameAs: SITE.instagramAccounts.map((a) => a.url),
};
// The name Google should show for the site.
const siteLd = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE.url + "/#website", name: SITE.name, alternateName: SITE.shortName, url: SITE.url, inLanguage: "en-AE", publisher: { "@id": SITE.url + "/#business" } };

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#6B5344" };

const menu: MenuGroup[] = groups.map((g) => ({
  title: g.title,
  items: categoriesInGroup(g.slug).map((c) => ({ title: c.title, href: "/collections/" + c.slug })),
}));

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AE" className={display.variable + " " + body.variable}>
      <body className="bg-beige font-dm text-charcoal antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={ld([businessLd, siteLd])} />
        <a href="#main" className="skip-link">Skip to content</a>
        <Header menu={menu} />
        <main id="main">{children}</main>
        <SiteFooter />
        <MobileTabBar />
        <ChatWidget />
      </body>
    </html>
  );
}
