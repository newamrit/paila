/* Per-page SEO: title, meta description, canonical URL and Open Graph tags.
   Search engines execute JS, so these are picked up at index time. */
import { useEffect } from "react";

const SITE_NAME = "Paila Nepal";
const BASE_URL = "https://pailanepal.com";

const DEFAULT_DESCRIPTION =
  "Government-licensed trekking & tour agency in Chabahil, Kathmandu. Everest Base Camp, Annapurna, Langtang, Upper Mustang treks, jungle safaris, school & corporate programs.";

const DEFAULT_IMAGE = `${BASE_URL}/og-cover.jpg`;

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

interface PageMeta {
  /** Short page title — the site name is appended automatically. */
  title?: string;
  /** 1–2 sentence summary for search results. */
  description?: string;
  /** Hash path like "packages/everest-base-camp-trek" (no leading #/). */
  path?: string;
  /** Optional share image URL. */
  image?: string;
  /** "website" for pages, "article" for blog posts. */
  type?: "website" | "article";
}

export function usePageMeta({ title, description, path = "", image, type = "website" }: PageMeta) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} - Where your Nepal Story Begins`;
    const desc = description || DEFAULT_DESCRIPTION;
    const url = path ? `${BASE_URL}/#/${path}` : `${BASE_URL}/`;

    document.title = fullTitle;
    upsertMeta("name", "description", desc);
    upsertCanonical(url);

    // Open Graph
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:image", image || DEFAULT_IMAGE);

    // Twitter card
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", desc);
    upsertMeta("name", "twitter:image", image || DEFAULT_IMAGE);
  }, [title, description, path, image, type]);
}

/** Static Organization / TravelAgency structured data (injected once). */
export const ORG_JSONLD = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "Paila Nepal",
  alternateName: "Paila Nepal Treks & Tours",
  url: BASE_URL,
  logo: DEFAULT_IMAGE,
  description: DEFAULT_DESCRIPTION,
  telephone: "+977-1-4481762",
  email: "namaste@pailanepal.com",
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Paila House, Chabahil Marg, Chabahil",
    addressLocality: "Kathmandu",
    postalCode: "44600",
    addressCountry: "NP",
  },
  geo: { "@type": "GeoCoordinates", latitude: 27.7172, longitude: 85.347 },
  openingHours: "Su-Fr 09:00-18:00",
  sameAs: [
    "https://facebook.com/pailanepal",
    "https://instagram.com/pailanepal",
    "https://youtube.com/@pailanepal",
  ],
  areaServed: "Nepal",
  knowsAbout: [
    "Everest Base Camp Trek",
    "Annapurna Circuit",
    "Langtang Valley Trek",
    "Upper Mustang Trek",
    "Chitwan Jungle Safari",
    "Pokhara Paragliding",
    "School Trekking Programs",
    "Corporate Team Retreats",
  ],
};
