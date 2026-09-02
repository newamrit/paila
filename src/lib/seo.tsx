/* =====================================================================
   SEO engine — per-route titles, meta, canonical, Open Graph, Twitter
   cards and JSON-LD structured data (schema.org).
   ===================================================================== */
import { useEffect } from "react";
import type { Settings, Package, Blog, Faq } from "./data";
import { pkgRegion } from "./data";

type JsonLd = Record<string, unknown>;

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

interface PageMetaProps {
  title: string;
  description: string;
  /** Hash path, e.g. "/packages/everest-base-camp-trek" */
  path?: string;
  image?: string;
  type?: "website" | "article";
  jsonLd?: JsonLd | JsonLd[];
  noindex?: boolean;
}

export function PageMeta({ title, description, path = "/", image, type = "website", jsonLd, noindex = false }: PageMetaProps) {
  const ldKey = JSON.stringify(jsonLd ?? null);
  useEffect(() => {
    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");

    const origin = window.location.origin + window.location.pathname.replace(/index\.html$/, "");
    const url = origin + "#" + path;
    upsertLink("canonical", url);

    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:type", type);
    if (image) upsertMeta("property", "og:image", image);

    upsertMeta("name", "twitter:card", image ? "summary_large_image" : "summary");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    if (image) upsertMeta("name", "twitter:image", image);

    let script = document.getElementById("paila-jsonld") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "paila-jsonld";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd ?? []);
  }, [title, description, path, image, type, noindex, ldKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/* ---------------- JSON-LD builders ---------------- */

const strip = (s: string) => (s || "").replace(/::/g, "").replace(/\s+/g, " ").trim();

export function travelAgencyLd(s: Settings): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: s.siteName || "Paila Nepal",
    description: strip(s.heroSub) || "Government-licensed trekking and tour agency in Chabahil, Kathmandu, Nepal.",
    url: window.location.origin,
    telephone: (s.phone || "").replace(/\s/g, ""),
    email: s.email,
    priceRange: "$$",
    image: s.logoUrl || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: s.address || "Paila House, Chabahil Marg, Chabahil",
      addressLocality: "Kathmandu",
      addressRegion: "Bagmati",
      postalCode: "44600",
      addressCountry: "NP",
    },
    geo: { "@type": "GeoCoordinates", latitude: 27.7172, longitude: 85.3470 },
    openingHours: "Su-Fr 09:00-18:00",
    sameAs: [s.facebook, s.instagram, s.youtube].filter((u) => u && u !== "#"),
    areaServed: "Nepal",
    knowsAbout: ["Everest Base Camp Trek", "Annapurna Circuit", "Langtang Valley", "Upper Mustang", "Chitwan Safari", "Paragliding"],
  };
}

export function faqLd(faqs: Faq[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs
      .filter((f) => f.q && f.a)
      .map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
  };
}

export function tourLd(p: Package, s: Settings): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: p.title,
    description: strip(p.short) || strip(p.description),
    image: p.image && !p.image.startsWith("data:") ? p.image : undefined,
    touristType: p.category,
    itinerary: {
      "@type": "ItemList",
      numberOfItems: p.itinerary.length,
      itemListElement: p.itinerary.map((d, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: { "@type": "TouristAttraction", name: `Day ${d.day}: ${d.title}`, description: d.desc },
      })),
    },
    ...(p.onRequest
      ? {}
      : {
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: "USD",
            availability: p.active ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url: window.location.origin + window.location.pathname + "#/packages/" + p.slug,
            seller: { "@type": "TravelAgency", name: s.siteName || "Paila Nepal" },
          },
        }),
  };
}

export function tourListLd(pkgs: Package[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Paila Nepal tour packages",
    itemListElement: pkgs.slice(0, 20).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "TouristTrip",
        name: p.title,
        description: strip(p.short),
        url: window.location.origin + window.location.pathname + "#/packages/" + p.slug,
      },
    })),
  };
}

export function articleLd(b: Blog, s: Settings): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: b.title,
    description: strip(b.excerpt),
    image: b.image && !b.image.startsWith("data:") ? b.image : undefined,
    datePublished: b.createdAt,
    dateModified: b.createdAt,
    author: { "@type": "Person", name: b.author },
    publisher: { "@type": "Organization", name: s.siteName || "Paila Nepal" },
    mainEntityOfPage: window.location.origin + window.location.pathname + "#/blogs/" + b.slug,
    wordCount: (b.content || "").split(/\s+/).length,
    articleSection: b.category,
  };
}

export function blogLd(blogs: Blog[], s: Settings): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${s.siteName || "Paila Nepal"} — Trail Journal`,
    description: "Guides' notebooks from the trails of Nepal: gear truths, permit maths and sunrise confessions.",
    publisher: { "@type": "Organization", name: s.siteName || "Paila Nepal" },
    blogPost: blogs.slice(0, 10).map((b) => ({
      "@type": "BlogPosting",
      headline: b.title,
      url: window.location.origin + window.location.pathname + "#/blogs/" + b.slug,
      datePublished: b.createdAt,
      author: { "@type": "Person", name: b.author },
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]): JsonLd {
  const base = window.location.origin + window.location.pathname;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: base + "#" + it.path,
    })),
  };
}

/** Region label helper reused in meta copy */
export const regionLabel = (p: Package) => (pkgRegion(p) === "International" ? "outbound tour" : "Nepal trek");
