/* =====================================================================
   Paila Nepal — SEO engine
   Manages per-route document.title, meta description, canonical URL,
   Open Graph / Twitter cards, and JSON-LD structured data.
   ===================================================================== */

import { useEffect } from "react";

/** Deployed origin — override at build time with VITE_SITE_URL, else use the live origin. */
export const SITE_URL: string =
  ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SITE_URL || "").replace(/\/$/, "") ||
  (typeof window !== "undefined" ? window.location.origin : "");

export const BRAND = "Paila Nepal";
export const BRAND_TAGLINE = "Where your Nepal story begins";
export const DEFAULT_DESCRIPTION =
  "Paila Nepal — government-licensed trekking & tour agency in Chabahil, Kathmandu. Everest, Annapurna, Langtang and Mustang treks, jungle safaris, school and corporate programs, led by Sherpa and Tamang guides.";

/** Remote hero image used for social cards when a page has none of its own. */
export const OG_DEFAULT_IMAGE = "https://image.qwenlm.ai/generated-images/94634b9e-2466-446a-b65e-1ee192f4706c/_result.png";

const JSONLD_ID = "paila-jsonld";

/* ---------------- low-level helpers ---------------- */

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) { el?.remove(); return; }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

function setJsonLd(obj: unknown) {
  let el = document.getElementById(JSONLD_ID) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = JSONLD_ID;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(obj);
}

/** Drop the runtime JSON-LD so only the static TravelAgency in index.html remains. */
function removeJsonLd() {
  document.getElementById(JSONLD_ID)?.remove();
}

/* ---------------- public hook ---------------- */

export interface PageMetaInput {
  /** Route path like "packages/everest" — used to build the canonical URL. */
  path?: string;
  title?: string;
  description?: string;
  image?: string;
  type?: "website" | "article" | "product";
  jsonLd?: unknown | unknown[];
}

/** Alias kept for clarity — both names refer to the same engine. */
export function usePageMeta(input: PageMetaInput) {
  useEffect(() => {
    const title = input.title ? `${input.title} | ${BRAND}` : `${BRAND} - ${BRAND_TAGLINE}`;
    const description = input.description || DEFAULT_DESCRIPTION;
    const image = input.image || OG_DEFAULT_IMAGE;
    const canonical = input.path ? `${SITE_URL}/#/${input.path}` : `${SITE_URL}/`;

    document.title = title;
    setMeta("name", "description", description);
    setCanonical(canonical);

    setMeta("property", "og:site_name", BRAND);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:image", image);
    setMeta("property", "og:type", input.type || "website");
    setMeta("property", "og:url", canonical);

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", image);

    // Page-specific graphs (tour/article/FAQ/breadcrumb). The organization is
    // already covered by the static TravelAgency block in index.html.
    if (input.jsonLd) setJsonLd(input.jsonLd);
    else removeJsonLd();
  }, [input.title, input.description, input.image, input.type, input.path]);
}

/* ---------------- JSON-LD builders ---------------- */

const GEO = { latitude: 27.7172, longitude: 85.347 };

/** Organization / local travel agency — emitted on every page. */
export function travelAgencyLd() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: BRAND,
    url: SITE_URL || undefined,
    telephone: "+977-1-4481762",
    email: "namaste@pailanepal.com",
    priceRange: "$$",
    image: OG_DEFAULT_IMAGE,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Paila House, Chabahil Marg, Chabahil",
      addressLocality: "Kathmandu",
      postalCode: "44600",
      addressCountry: "NP",
    },
    geo: { "@type": "GeoCoordinates", ...GEO },
    openingHours: "Su-Fr 09:00-18:00",
    sameAs: [
      "https://facebook.com/pailanepal",
      "https://instagram.com/pailanepal",
      "https://youtube.com/@pailanepal",
    ],
  };
}

/** A single tour package as a TouristTrip. */
export function tourLd(p: {
  title: string; slug: string; price: number; onRequest?: boolean;
  description: string; image: string; durationDays: number; maxAltitude: number;
  rating: number; reviews: number;
}) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: p.title,
      description: p.description,
      image: p.image,
      url: `${SITE_URL}/#/packages/${p.slug}`,
      itinerary: `https://schema.org/ItemList`,
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        price: p.onRequest ? undefined : String(p.price),
        availability: "https://schema.org/InStock",
        url: `${SITE_URL}/#/packages/${p.slug}`,
      },
      ...(p.rating > 0
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: String(p.rating),
              reviewCount: String(Math.max(1, p.reviews)),
              bestRating: "5",
            },
          }
        : {}),
      additionalProperty: [
        { "@type": "PropertyValue", name: "Duration", value: `${p.durationDays} days` },
        { "@type": "PropertyValue", name: "Max altitude", value: `${p.maxAltitude} metres` },
      ],
    },
  ];
}

/** A blog article. */
export function articleLd(b: {
  title: string; slug: string; excerpt: string; content: string;
  image: string; author: string; createdAt: string; readMins: number;
}) {
  return [
    travelAgencyLd(),
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: b.title,
      description: b.excerpt,
      image: b.image,
      url: `${SITE_URL}/#/blogs/${b.slug}`,
      datePublished: b.createdAt,
      dateModified: b.createdAt,
      wordCount: String(b.content.split(/\s+/).filter(Boolean).length),
      inLanguage: "en",
      author: { "@type": "Person", name: b.author },
      publisher: { "@type": "Organization", name: BRAND, logo: { "@type": "ImageObject", url: OG_DEFAULT_IMAGE } },
      mainEntityOfPage: `${SITE_URL}/#/blogs/${b.slug}`,
    },
  ];
}

/** Breadcrumb trail. */
export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}/#${it.path}`,
    })),
  };
}

/** FAQ section. */
export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
