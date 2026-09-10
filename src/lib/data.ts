/* =====================================================================
   Paila Nepal — data layer
   Dual-mode API: talks to the PHP REST API at /api when reachable
   (live cPanel deployment) and transparently falls back to an
   in-browser demo store (localStorage) for static preview.
   ===================================================================== */

export type Mode = "live" | "demo";

export interface ItineraryDay { day: number; title: string; desc: string }
export interface Departure { date: string; seats: number }
export interface PermitItem { name: string; note: string }
/** Site-wide maintenance gate, toggled from the CMS. */
export interface MaintenanceConfig {
  enabled: boolean;
  /** Supports the :: accent convention. */
  title: string;
  message: string;
  /** Show the phone / email / WhatsApp row on the gate screen. */
  showContact: boolean;
}

export const DEFAULT_MAINTENANCE: MaintenanceConfig = {
  enabled: false,
  title: "The trail is ::temporarily closed.",
  message:
    "We're re-pegging the route and reinforcing the ropes — the site is down for scheduled maintenance. Bookings and enquiries are safe and will be answered the moment we're back.",
  showContact: true,
};

export function resolveMaintenance(m?: Partial<MaintenanceConfig>): MaintenanceConfig {
  return { ...DEFAULT_MAINTENANCE, ...(m || {}) };
}

export interface WhyPoint { icon: string; title: string; desc: string }
export interface Faq { q: string; a: string }
export interface Testimonial { q: string; n: string; c: string; r: number }
export interface PageIntro { kicker: string; title: string; sub: string }
export interface ValueItem { icon: string; title: string; desc: string }
export interface Milestone { y: string; t: string; d: string }
/** An altitude band in the “Discover Nepal Differently” section. */
export interface Zone { range: string; title: string; desc: string; icon: string; tags: string[] }
export interface MemberSocial { icon: string; url: string }
/** Icons allowed for crew social links (rendered from the site icon set). */
export const SOCIAL_ICONS = ["facebook", "instagram", "youtube", "whatsapp", "globe", "mail"];
export interface TeamMember {
  n: string;
  r: string;
  b: string;
  c: string;
  /** Portrait photo URL — falls back to the coloured initials mark. */
  photo?: string;
  /** Crew social links (facebook, instagram, youtube, whatsapp, globe, mail). */
  socials?: MemberSocial[];
}

export interface Package {
  id: number;
  slug: string;
  title: string;
  category: string;
  region?: "Domestic" | "International";
  custom?: boolean;
  durationDays: number;
  groupSize: number;
  price: number;
  onRequest?: boolean;
  difficulty: "Easy" | "Moderate" | "Challenging" | "Hard";
  maxAltitude: number;
  rating: number;
  reviews: number;
  short: string;
  description: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  includes: string[];
  excludes: string[];
  departures?: Departure[];
  /** Required permits & paperwork shown as passport stamps on the detail page. */
  permits?: PermitItem[];
  /** Field photos for the detail-page gallery. */
  gallery?: string[];
  image: string;
  featured: boolean;
  active: boolean;
  createdAt: string;
}

export interface Blog {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  published: boolean;
  readMins: number;
  createdAt: string;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled";

/** A photo on the public Gallery page, managed from the CMS. */
export interface GalleryPhoto {
  id: number;
  src: string;
  caption: string;
  tag: string;
  createdAt: string;
}

export interface Booking {
  id: number;
  ref: string;
  packageId: number | null;
  packageTitle: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  travelDate: string;
  travelers: number;
  total: number;
  notes: string;
  type: "booking" | "inquiry";
  status: BookingStatus;
  createdAt: string;
}

/** Whole-website visibility flags, toggled from the CMS. */
export interface VisibilityFlags {
  ticker: boolean;
  bookingCta: boolean;
  pagePackages: boolean;
  pageBlogs: boolean;
  pageAbout: boolean;
  pageContact: boolean;
  pageGallery: boolean;
  searchWidget: boolean;
  marquee: boolean;
  featured: boolean;
  programs: boolean;
  whyUs: boolean;
  testimonials: boolean;
  faq: boolean;
  homeBlogs: boolean;
  cta: boolean;
  flags: boolean;
  skyline: boolean;
  footerSocials: boolean;
  whatsapp: boolean;
}

export const DEFAULT_SECTIONS: VisibilityFlags = {
  ticker: true, bookingCta: true,
  pagePackages: true, pageBlogs: true, pageAbout: true, pageContact: true, pageGallery: true,
  searchWidget: true, marquee: true, featured: true, programs: true,
  whyUs: true, testimonials: true, faq: true, homeBlogs: true, cta: true,
  flags: true, skyline: true, footerSocials: true, whatsapp: true,
};

/* ---------------- editable content blocks ---------------- */

export interface AboutContent {
  hero: PageIntro;
  storyKicker?: string;
  storyImage: string;
  storyTitle: string;
  storyParagraphs: string[];
  mvKicker?: string;
  missionTitle?: string;
  missionText?: string;
  visionTitle?: string;
  visionText?: string;
  philosophyTitle?: string;
  philosophyText?: string;
  valuesKicker?: string;
  valuesTitle: string;
  values: ValueItem[];
  timelineKicker?: string;
  timelineTitle: string;
  timeline: Milestone[];
  zonesKicker?: string;
  zonesTitle?: string;
  zones?: Zone[];
  teamKicker?: string;
  teamTitle: string;
  team: TeamMember[];
}

export interface ContactContent { hero: PageIntro; mapNote: string; formTitle: string; mapEmbed?: string }
export interface PageIntros { packages: PageIntro; blogs: PageIntro; gallery: PageIntro }

export interface HomeHeadings {
  featured: PageIntro;
  programs: PageIntro;
  whyUs: PageIntro;
  testimonials: PageIntro;
  faq: PageIntro;
  homeBlogs: PageIntro;
}

export interface Settings {
  siteName: string;
  tagline: string;
  heroKicker: string;
  heroTitle: string;
  heroSub: string;
  /** "slider" = rotate through package covers, "static" = one pinned image. */
  heroMode?: "slider" | "static";
  /** URL used when heroMode is "static". */
  heroImage?: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  license: string;
  facebook: string;
  instagram: string;
  youtube: string;
  years: number;
  trekkers: number;
  routes: number;
  successRate: number;
  whyPoints: WhyPoint[];
  logoUrl?: string;
  /** Browser tab icon — direct upload or link; falls back to the brand mark. */
  faviconUrl?: string;
  stampLogo?: string;
  /**
   * Circular text around the rotating stamp on the Why-choose-us block.
   * Tokens: {name} → site name, {year} → founding year (computed from years in business).
   */
  stampText?: string;
  /** Site-wide maintenance gate. Absent/undefined = site live. */
  maintenance?: Partial<MaintenanceConfig>;
  tickerText: string;
  sections: VisibilityFlags;
  faqs?: Faq[];
  homeHeadings?: HomeHeadings;
  marqueeItems?: string[];
  footerBlurb?: string;
  footerCredit?: string;
  ctaLabel?: string;
  /** Nav, hero, button, stat and footer labels — all editable in the CMS. */
  labels?: Partial<SiteLabels>;
  about?: AboutContent;
  contact?: ContactContent;
  pageIntros?: PageIntros;
  testimonials?: Testimonial[];
  cta?: { title: string; sub: string };
}

export const DEFAULT_ABOUT: AboutContent = {
  hero: {
    kicker: "About Paila Nepal",
    title: "Fourteen years, one rule: ::the mountain sets the schedule.",
    sub: "We are a government-licensed trekking agency from Chabahil, Kathmandu — guides, porters and desk people who believe a trek is only as good as its slowest, happiest step.",
  },
  storyKicker: "Our story",
  storyImage: "https://image.qwenlm.ai/generated-images/2e08eaf1-5fee-4dbb-9793-6dc8412036a8/_result.png",
  storyTitle: "Paila means “step”. ::We named ourselves after the smallest unit of a journey.",
  storyParagraphs: [
    "In 2012, four guides who were tired of watching clients get overcharged for under-planned treks rented a desk above a momo shop in Chabahil. The deal was simple: every itinerary we'd want to walk ourselves, at a price we'd want to pay.",
    "Today the team counts 23 guides, 40 porters and one very opinionated office dog named Dhal. We run fixed departures and fully private treks across Everest, Annapurna, Langtang, Mustang and the Terai lowlands — and we still answer our own rescue phone at 3 a.m.",
    "What hasn't changed: the founder still leads two departures a year, and every client file still ends with a hand-written note about what we'd do better next time.",
  ],
  mvKicker: "Mission, Vision & Philosophy",
  missionTitle: "Our mission",
  missionText: "Every traveller who walks into our Chabahil desk leaves with a trek matched to their legs, their budget and their dreams — led by people born on the trail, priced without tricks, and watched over from the first step to the farewell momo.",
  visionTitle: "Our vision",
  visionText: "A Nepal where the people who carry the mountains' stories — guides, porters and teahouse families — earn the fairest share of every trek, and where no summit is ever worth more than the people walking toward it.",
  philosophyTitle: "Our philosophy",
  philosophyText: "Slow is smooth, and smooth is fast. We acclimatise properly, we pay before the trail rather than promise after it, and we measure a trek by the quietest person's happiest step — because the mountain keeps score of everything, and so do we.",
  valuesKicker: "What we won't compromise",
  valuesTitle: "Four lines we ::never cross.",
  values: [
    { icon: "shield", title: "Safety before summit", desc: "Oximeters, oxygen, evacuation plans and the courage to turn around at 5,000 m." },
    { icon: "heart", title: "Porters are family", desc: "Insured, equipped, weight-limited and paid above the TAAN minimum. Always." },
    { icon: "globe", title: "Leave the trail better", desc: "Carry-down waste policy, teahouse-first economics, and no single-use bottles since 2019." },
    { icon: "compass", title: "Honest itineraries", desc: "If a route is over your head, we'll say so — and suggest the one that isn't." },
  ],
  timelineKicker: "Milestones",
  timelineTitle: "The trail ::so far.",
  timeline: [
    { y: "2012", t: "One van, four guides", d: "Paila registers in Chabahil with a borrowed desk and a second-hand Land Cruiser." },
    { y: "2015", t: "The earthquake year", d: "Our guides spent the season portering relief to Langtang villages instead of leading treks. Nobody billed a rupee." },
    { y: "2018", t: "TAAN & NMA membership", d: "Full federation membership, and our first women-led Annapurna departure." },
    { y: "2022", t: "Traveller #4,000", d: "A family from Osaka completes Langtang — and sends us tea every New Year since." },
    { y: "2026", t: "Still at the same desk", d: "Bigger team, same rule: the guide eats first, the client's worry list stays on our board." },
  ],
  zonesKicker: "Beyond the postcard",
  zonesTitle: "Discover Nepal ::Differently.",
  zones: [
    {
      range: "5,000 – 8,849 m", title: "The High Himalaya", icon: "mountain",
      desc: "Eight of the world's fourteen 8,000ers, glacier amphitheatres and teahouses strung along trails older than the maps. This is the Nepal you came for — walked properly, at your pace, with the people who grew up on it.",
      tags: ["Trekking", "Adventure"],
    },
    {
      range: "1,000 – 5,000 m", title: "The Mid Hills", icon: "route",
      desc: "Rhododendron forests, terraced barley fields and stone villages where the day ends with dal bhat and card games. School groups, heritage walks and gentler treks live up here.",
      tags: ["Culture", "School & College"],
    },
    {
      range: "100 – 1,000 m", title: "The Terai Plains", icon: "compass",
      desc: "Steamy jungle, slow rivers and one-horned rhinos in the morning mist. Swap your boots for a canoe and watch Nepal change altitude — and character — in a single day's drive.",
      tags: ["Safari", "Adventure"],
    },
  ],
  teamKicker: "The crew",
  teamTitle: "Faces you'll know ::by day two.",
  team: [
    { n: "Pemba Nuru Sherpa", r: "Founder · Lead Trekking Guide", b: "Khumbu-born. 41 Everest-region crossings, zero turning-back regrets (almost).", c: "#F35500",
      socials: [{ icon: "instagram", url: "https://instagram.com/pailanepal" }, { icon: "youtube", url: "https://youtube.com/@pailanepal" }] },
    { n: "Sunita Gurung", r: "Operations & Permits", b: "The reason your TIMS card is laminated before you wake up.", c: "#C8452C",
      socials: [{ icon: "facebook", url: "https://facebook.com/pailanepal" }] },
    { n: "Rajan Maharjan", r: "Safari & Culture Lead", b: "Knows every gharial on the Rapti by temperament, if not by name.", c: "#4C7C59" },
    { n: "Dawa Tamang", r: "Rescue Desk · 24/7", b: "Sleeps with the satellite phone. Has coordinated 14 heli evacuations.", c: "#8FB8C9",
      socials: [{ icon: "whatsapp", url: "https://wa.me/9779801234567" }] },
  ],
};

/** Ready-made Google Maps embed pointing at Chabahil, Kathmandu. */
export const DEFAULT_MAP_EMBED =
  "https://www.google.com/maps?q=Chabahil%2C%20Kathmandu%2044600%2C%20Nepal&output=embed";

export const DEFAULT_CONTACT: ContactContent = {
  hero: {
    kicker: "Contact us",
    title: "Come for tea. Leave with ::an itinerary.",
    sub: "Walk-ins welcome at Chabahil — the kettle is usually on. Or send a note and the desk will answer within one working day.",
  },
  mapNote: "27.7172° N · 85.3470° E — ask for Paila House, opposite the big pipal tree.",
  formTitle: "Write to the desk",
  mapEmbed: DEFAULT_MAP_EMBED,
};

/**
 * Turn any Google Maps URL (place, search or embed) into an embeddable iframe src.
 * Non-Google URLs are passed through untouched.
 */
export function toMapEmbed(raw: string): string {
  const url = (raw || "").trim();
  if (!url) return "";
  if (/maps\/embed/i.test(url)) return url;
  try {
    const u = new URL(url);
    const isGoogle = /(^|\.)google\.[a-z.]+$/i.test(u.hostname) || /^maps\.google/i.test(u.hostname);
    if (!isGoogle || !/\/maps/i.test(u.pathname)) return url;
    const place = u.pathname.match(/\/maps\/place\/([^/@?]+)/i);
    const q = u.searchParams.get("q") || (place ? decodeURIComponent(place[1]).replace(/\+/g, " ") : "");
    if (q) return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
    return url.includes("output=embed") ? url : `${url}${url.includes("?") ? "&" : "?"}output=embed`;
  } catch { return url; }
}

export const DEFAULT_INTROS: PageIntros = {
  packages: {
    kicker: "Packages & tours",
    title: "Every trail we walk, ::priced honestly.",
    sub: "Permits, guides, porters and teahouses included. Pick a route — the desk in Chabahil handles the rest.",
  },
  blogs: {
    kicker: "Trail journal",
    title: "Written at altitude, ::edited at sea level.",
    sub: "Guides' notebooks opened up: gear truths, permit maths, food fights and the occasional sunrise confession.",
  },
  gallery: {
    kicker: "Field gallery",
    title: "Postcards from ::the trail.",
    sub: "Frames our guides carry home — icefall light, rhino grass, stupa dusk. Shot on the routes we actually walk.",
  },
};

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  { q: "Pemba read the mountain like a book and us like his family. When the snow closed the pass route, he rerouted without losing a single sunrise. Twelve years of travel and this is the trip I measure all others against.", n: "Amelia Hart", c: "United Kingdom · Everest Base Camp", r: 5 },
  { q: "We booked as a family with two teens and got back with two new mountaineers. The pacing, the food, the nightly card games with the porters — Paila made the hard parts feel like the best parts.", n: "Lucas Meyer", c: "Germany · Poon Hill Trek", r: 5 },
  { q: "Their Chabahil office felt like a basecamp before we even left: gear checks, honest advice, zero pressure. On the trail, the daily oximeter checks meant I never once worried about my mother's altitude.", n: "Sofia Rossi", c: "Italy · Langtang Valley", r: 5 },
  { q: "As a solo traveller I was nervous about Mustang's restricted permits. Paila handled every stamp, every checkpoint, and found me a horse on the plateau days. Flawless, from visa to farewell momo.", n: "Yuki Tanaka", c: "Japan · Upper Mustang", r: 5 },
];

export const DEFAULT_CTA = {
  title: "The mountains are patient. ::Your calendar isn't.",
  sub: "Tell us your dates and your dream — the Chabahil desk drafts a free, no-pressure itinerary within one working day.",
};

export const DEFAULT_HOME_HEADINGS: HomeHeadings = {
  featured: { kicker: "Featured trails", title: "Routes our guides ::never tire of.", sub: "" },
  programs: {
    kicker: "Customized programs",
    title: "Built for ::groups, not just travellers.",
    sub: "Two fully customisable formats — one for students, one for teams. We shape the route, pace, lessons and logistics around your group.",
  },
  whyUs: {
    kicker: "Why Paila",
    title: "Born on the trail, ::not in a brochure.",
    sub: "Paila (पाइला) means “step”. We started in 2012 with one van, four guides and a desk in Chabahil. The desk is bigger now — the philosophy isn't.",
  },
  testimonials: {
    kicker: "Trail words",
    title: "Voices from ::4,000 metres up.",
    sub: "Every quote below came home with muddy boots. We keep them exactly as written.",
  },
  faq: {
    kicker: "Good questions",
    title: "Asked at ::5,364 m, answered at the desk.",
    sub: "The things every traveller wants to know before the Lukla flight. Still curious? The kettle's on in Chabahil.",
  },
  homeBlogs: {
    kicker: "Trail journal",
    title: "Notes from ::the teahouse table.",
    sub: "Gear lists, permit truths and food arguments — written by the people who carry the thermos.",
  },
};

export const DEFAULT_MARQUEE_ITEMS: string[] = [
  "Everest Base Camp · 5,364 m", "Thorong La Pass · 5,416 m", "Kyanjin Ri · 4,773 m",
  "Poon Hill Sunrise · 3,210 m", "Chitwan Safari · 415 m", "Lo Manthang · 3,840 m",
  "Kala Patthar · 5,545 m", "Gokyo Ri · 5,357 m",
  "Bangkok & Pattaya", "Dubai Desert Safari", "Bali Island Retreat", "Golden Triangle India",
];

export const DEFAULT_FAQS: Faq[] = [
  { q: "Do I need a visa to visit Nepal?", a: "Most nationalities get a visa on arrival at Tribhuvan International Airport (USD 30 for 15 days, payable in cash). Bring two passport photos. Indian nationals do not need a visa. We'll remind you of the exact fee for your passport before you fly." },
  { q: "How hard is the Everest Base Camp trek?", a: "It is a long walk, not a climb. If you can hike 5–6 hours a day with a daypack, you can do it. Our pacing and two acclimatisation days make it achievable for fit beginners." },
  { q: "What is included in the package price?", a: "Permits, all trail meals, teahouse lodging, guide and insured porters, airport transfers and a duffel bag. Flights, insurance, visa and tips are extra." },
  { q: "Do I need travel insurance?", a: "Yes — insurance covering emergency helicopter evacuation up to 5,500 m is mandatory. We can recommend policies that trekkers actually use." },
  { q: "How do I pay and what is the cancellation policy?", a: "A 20% deposit confirms your booking; the rest is due before departure. Free cancellation up to 30 days out, then a sliding scale." },
];

export const DEFAULT_FOOTER_BLURB = "Government-licensed trekking & tour agency walking travellers through Nepal since 2012. One honest paila at a time.";
export const DEFAULT_FOOTER_CREDIT = "Made with ♥ in Chabahil, Kathmandu · 5,364 m above sea-level dreams";
export const DEFAULT_CTA_LABEL = "Book a Trip";

/* ---------------- site-wide labels (header, hero, buttons, stats, footer) ---------------- */

export interface SiteLabels {
  navHome: string;
  navPackages: string;
  navBlogs: string;
  navAbout: string;
  navContact: string;
  navGallery: string;
  heroExploreBtn: string;
  heroStoryBtn: string;
  searchPlaceholder: string;
  searchFindBtn: string;
  searchEmpty: string;
  allPackagesBtn: string;
  askAnythingBtn: string;
  customQuoteBtn: string;
  statYears: string;
  statTravellers: string;
  statRoutes: string;
  statSuccess: string;
  footerExplore: string;
  footerTrails: string;
  footerFindUs: string;
}

export const DEFAULT_LABELS: SiteLabels = {
  navHome: "Home",
  navPackages: "Packages",
  navBlogs: "Blogs",
  navAbout: "About",
  navContact: "Contact",
  navGallery: "Gallery",
  heroExploreBtn: "Explore Packages",
  heroStoryBtn: "Our Story",
  searchPlaceholder: "Search Everest, safari, Mustang…",
  searchFindBtn: "Find a trip",
  searchEmpty: "No trails match — try “trek”, “safari” or a region.",
  allPackagesBtn: "All {count} packages",
  askAnythingBtn: "Ask us anything",
  customQuoteBtn: "Request a custom quote",
  statYears: "years on the trail",
  statTravellers: "travellers guided home",
  statRoutes: "routes & departures",
  statSuccess: "summit & pass success",
  footerExplore: "Explore",
  footerTrails: "Top Trails",
  footerFindUs: "Find Us",
};

export const resolveLabels = (l?: Partial<SiteLabels> | null): SiteLabels => ({ ...DEFAULT_LABELS, ...(l || {}) });
/** Stamp ring text. {name} and {year} are replaced at render time. */
export const DEFAULT_STAMP_TEXT = "{name} · EST. {year} · CHABAHIL · KATHMANDU ·";

/** Resolve stamp text tokens against live settings. */
export function resolveStampText(settings: Pick<Settings, "stampText" | "siteName" | "years">): string {
  const estYear = new Date().getFullYear() - (settings.years || 12);
  const raw = (settings.stampText ?? DEFAULT_STAMP_TEXT).trim();
  return (raw || DEFAULT_STAMP_TEXT)
    .replace(/\{name\}/g, (settings.siteName || "Paila Nepal").toUpperCase())
    .replace(/\{year\}/g, String(estYear));
}

/** Packages without an explicit region are domestic (within Nepal). */
export const pkgRegion = (p: { region?: "Domestic" | "International" }): "Domestic" | "International" =>
  p.region === "International" ? "International" : "Domestic";

/** School & College, Corporate and other tailor-made group programs. */
export const pkgCustom = (p: { custom?: boolean; category?: string }): boolean =>
  !!p.custom || p.category === "School & College" || p.category === "Corporate";

/* ---------------- image library & SVG covers ---------------- */

const img = (id: string) => `https://image.qwenlm.ai/generated-images/${id}/_result.png`;
export const IMG = {
  hero: img("94634b9e-2466-446a-b65e-1ee192f4706c"), everest: img("e81b5dda-9433-4776-b1a5-d8f220db254a"),
  annapurna: img("184c0b5d-4398-422b-962a-caf00d1c2e57"), langtang: img("0e1e0985-4a82-45f2-b56e-a81f028e460f"),
  chitwan: img("706b0acc-f424-4c6b-b447-80edeacccb83"), pokhara: img("50d46346-47f8-45e9-9313-86abc3b129ee"),
  mustang: img("f8d3d6cb-c3e9-41d5-8219-caf8b7ebbcce"), boudhanath: img("2e08eaf1-5fee-4dbb-9793-6dc8412036a8"),
  poonhill: img("0b5734b5-6648-4036-9bbd-654cc42888a1"), food: img("b11ada7b-ca22-47a6-a5ec-2b5af3cf9b99"),
};

/** Labeled hero-image candidates for the CMS picker. */
export const HERO_IMAGE_CHOICES: { label: string; url: string }[] = [
  { label: "Hero panorama", url: IMG.hero },
  { label: "Everest", url: IMG.everest },
  { label: "Annapurna", url: IMG.annapurna },
  { label: "Langtang", url: IMG.langtang },
  { label: "Chitwan safari", url: IMG.chitwan },
  { label: "Pokhara", url: IMG.pokhara },
  { label: "Upper Mustang", url: IMG.mustang },
  { label: "Boudhanath", url: IMG.boudhanath },
  { label: "Poon Hill", url: IMG.poonhill },
];

/* scheme built from char codes so no tooling can mangle it: "" */
const DATA_SCHEME = String.fromCharCode(100, 97, 116, 97, 58);

const svgCover = (body: string) => DATA_SCHEME + "image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 960">${body}</svg>`);

/** Brand favicon — navy tile with the orange sun & peak. Used until the CMS overrides it. */
export const DEFAULT_FAVICON =
  DATA_SCHEME + "image/svg+xml," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#012871"/><circle cx="34" cy="13" r="5" fill="#F35500"/><path d="M5 38 18 13l8 13.5L32 18l11 20Z" fill="#F1F5F2"/><path d="M18 13l3.6 6-3.6 2.8-3.6-2.8Z" fill="#F35500"/></svg>`);

export const SCHOOL_COVER = svgCover(`<rect width="1280" height="960" fill="#012871"/><circle cx="960" cy="230" r="150" fill="#f35500" opacity="0.9"/><path d="M0 620 260 420l180 130 240-190 220 160 200-110 180 120v430H0Z" fill="#12242e"/><path d="M0 760 300 600l260 140 300-170 420 200v190H0Z" fill="#0b161d"/><g fill="#f1f5f2"><path d="M640 300 380 410l260 110 260-110Z"/><path d="M640 470l-150-63v110c0 40 67 73 150 73s150-33 150-73V407Z" opacity="0.92"/><path d="M880 425v120" stroke="#f1f5f2" stroke-width="10" stroke-linecap="round"/><circle cx="880" cy="560" r="14" fill="#f35500"/></g><text x="90" y="860" font-family="monospace" font-size="34" letter-spacing="10" fill="#8fb8c9">HIMALAYAN CLASSROOM · GRADE 9–12 &amp; BACHELORS</text>`);

export const CORPORATE_COVER = svgCover(`<rect width="1280" height="960" fill="#0b161d"/><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#012871"/><stop offset="1" stop-color="#0b161d"/></linearGradient></defs><rect width="1280" height="960" fill="url(#g)"/><path d="M0 560 300 330l220 170 280-240 480 300v400H0Z" fill="#12242e"/><path d="M0 720 360 540l300 160 320-190 300 170v280H0Z" fill="#16242d"/><g stroke="#f35500" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M180 760 430 560l180 120 300-260 210 90"/></g><g fill="#f35500"><circle cx="180" cy="760" r="16"/><circle cx="430" cy="560" r="16"/><circle cx="610" cy="680" r="16"/><circle cx="910" cy="420" r="16"/><circle cx="1120" cy="510" r="16"/></g><path d="M1120 510v-170m0 0-46 52m46-52 46 52" stroke="#f1f5f2" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="90" y="860" font-family="monospace" font-size="34" letter-spacing="10" fill="#8fb8c9">SUMMIT MINDS · CORPORATE TEAM RETREATS</text>`);

export const THAILAND_COVER = svgCover(`<rect width="1280" height="960" fill="#012871"/><circle cx="640" cy="430" r="210" fill="#f35500" opacity="0.85"/><g fill="#0b161d"><path d="M640 220l46 150-46-40-46 40Z"/><path d="M560 420h160l30 210H530Z"/><path d="M500 630h280l40 150H460Z"/><path d="M430 780h420v40H430Z"/></g><path d="M0 960c200-60 400-60 640-30s440-30 640 30H0Z" fill="#0b161d"/><text x="90" y="870" font-family="monospace" font-size="34" letter-spacing="10" fill="#8fb8c9">BANGKOK · PATTAYA · THAILAND</text>`);

export const DUBAI_COVER = svgCover(`<defs><linearGradient id="dx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#012871"/><stop offset="0.55" stop-color="#c8452c"/><stop offset="1" stop-color="#f35500"/></linearGradient></defs><rect width="1280" height="960" fill="url(#dx)"/><circle cx="880" cy="470" r="130" fill="#f1f5f2" opacity="0.9"/><g fill="#160f24"><path d="M620 960V300l20-180 20 180v660Z"/><rect x="150" y="560" width="90" height="400"/><rect x="260" y="640" width="70" height="320"/><rect x="350" y="500" width="110" height="460"/><rect x="700" y="600" width="80" height="360"/><rect x="820" y="540" width="100" height="420"/><rect x="960" y="620" width="90" height="340"/><rect x="1080" y="520" width="120" height="440"/></g><path d="M0 960c300-40 600-40 1280 0H0Z" fill="#0b161d"/><text x="90" y="870" font-family="monospace" font-size="34" letter-spacing="10" fill="#f1f5f2" opacity="0.85">DUBAI · DESERT SAFARI · UAE</text>`);

export const BALI_COVER = svgCover(`<rect width="1280" height="960" fill="#173528"/><circle cx="640" cy="420" r="190" fill="#f1f5f2" opacity="0.92"/><g fill="#0b161d"><path d="M380 960V700h-60V560h80v-90h70V330l60-110 60 110v140h70v90h80v140h-60v260Z"/></g><g fill="#0f2419"><path d="M120 960c60-240 20-420 90-620 10 200 60 380 20 620Z"/><path d="M1160 960c-60-240-20-420-90-620-10 200-60 380-20 620Z"/></g><path d="M0 960c320-50 640-50 1280 0H0Z" fill="#0b161d"/><text x="90" y="870" font-family="monospace" font-size="34" letter-spacing="10" fill="#8fb8c9">UBUD · NUSA PENIDA · BALI</text>`);

export const INDIA_COVER = svgCover(`<defs><linearGradient id="ig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2430"/><stop offset="1" stop-color="#c8452c"/></linearGradient></defs><rect width="1280" height="960" fill="url(#ig)"/><circle cx="640" cy="400" r="180" fill="#f1f5f2" opacity="0.9"/><g fill="#1d1216"><path d="M640 300c-90 0-150 70-150 170h300c0-100-60-170-150-170Z"/><rect x="460" y="470" width="360" height="230"/><rect x="400" y="700" width="480" height="60"/><rect x="330" y="760" width="620" height="60"/><rect x="200" y="560" width="36" height="260"/><rect x="1044" y="560" width="36" height="260"/><circle cx="218" cy="545" r="22"/><circle cx="1062" cy="545" r="22"/></g><path d="M0 960c320-40 960-40 1280 0H0Z" fill="#0b161d"/><text x="90" y="870" font-family="monospace" font-size="34" letter-spacing="10" fill="#f1f5f2" opacity="0.85">DELHI · AGRA · JAIPUR · INDIA</text>`);

/* ---------------- seed data ---------------- */

const now = new Date().toISOString();

export const seedPackages: Package[] = [
  {
    id: 1, slug: "everest-base-camp-trek", title: "Everest Base Camp Trek", category: "Trekking",
    durationDays: 14, groupSize: 10, price: 1650,
    difficulty: "Challenging", maxAltitude: 5364, rating: 4.9, reviews: 212,
    short: "The classic two-week walk to the foot of the world — Lukla flights, Namche nights and Kala Patthar sunrise.",
    description: "Fly into Lukla's legendary airstrip and walk the Khumbu's stone-paved trail through pine forest, suspension bridges and Sherpa villages. Two full acclimatisation days, daily oximeter checks and teahouse comfort all the way to 5,364 m — then the optional Kala Patthar sunrise that makes the whole journey.",
    highlights: ["Kala Patthar sunrise over Everest", "Tengboche Monastery", "Namche Bazaar acclimatisation", "Khumbu Icefall viewpoint", "Sherpa culture & museums"],
    itinerary: [
      { day: 1, title: "Kathmandu → Lukla (2,860 m) → Phakding", desc: "35-minute mountain flight, then a gentle riverside warm-up. Overnight teahouse." },
      { day: 2, title: "Phakding → Namche Bazaar (3,440 m)", desc: "Cross the Hillary Suspension Bridge and climb to the Sherpa capital. Afternoon bazaar walk." },
      { day: 3, title: "Acclimatisation in Namche", desc: "Hike to the Everest View Hotel, visit the Sherpa museum, sleep high." },
      { day: 4, title: "Namche → Tengboche (3,867 m)", desc: "Forest trail to the region's most beautiful monastery, Ama Dablam dead ahead." },
      { day: 5, title: "Tengboche → Dingboche (4,410 m)", desc: "Into the wide Imja Valley; juniper scrub gives way to big-mountain desert." },
      { day: 6, title: "Acclimatisation hike above Dingboche", desc: "Climb Nangkartshang peak for a 5,000 m touch and Island Peak views." },
      { day: 7, title: "Dingboche → Lobuche (4,910 m)", desc: "Past the Khumbu Glacier moraine and the memorial cairns of Chukpi Lhara." },
      { day: 8, title: "Lobuche → Gorak Shep → Everest Base Camp (5,364 m)", desc: "The big one. Prayer flags, icefall roar and photos at the world's most famous camp." },
      { day: 9, title: "Kala Patthar sunrise → Pheriche", desc: "Pre-dawn climb for the Everest panorama, then a long, happy descent." },
      { day: 10, title: "Pheriche → Namche", desc: "Knees down, spirits up. Farewell apple pie in Namche." },
      { day: 11, title: "Namche → Lukla", desc: "Final trail day; celebrate the circuit with the crew." },
      { day: 12, title: "Lukla → Kathmandu", desc: "Morning flight back, debrief and certificate dinner in Chabahil." },
    ],
    includes: ["Kathmandu–Lukla return flights", "Sagarmatha National Park permit + TIMS", "11 nights teahouse lodging", "All meals on trek", "Licensed Sherpa guide + porters (insured)", "Down jacket & duffel bag", "Oximeter checks & first-aid kit"],
    excludes: ["Nepal visa & travel insurance", "Kathmandu hotel nights", "Drinks & hot showers on trail", "Tips for guide & porters", "Personal trekking gear"],
    departures: [{ date: "2026-03-14", seats: 4 }, { date: "2026-04-04", seats: 8 }, { date: "2026-10-10", seats: 10 }],
    image: IMG.everest, featured: true, active: true, createdAt: now,
  },
  {
    id: 2, slug: "annapurna-circuit", title: "Annapurna Circuit & Thorong La", category: "Trekking",
    durationDays: 15, groupSize: 10, price: 1495,
    difficulty: "Challenging", maxAltitude: 5416, rating: 4.8, reviews: 164,
    short: "Sub-tropical foothills to a 5,416 m pass — the greatest variety of any long trek on Earth.",
    description: "Rice terraces, apple orchards, Manang's high desert and the wall-to-wall Annapurna giants. We cross Thorong La early, when the snow is firm, and finish with the natural hot springs of Tatopani — a full climatic journey from jungle to glacier and back.",
    highlights: ["Thorong La Pass (5,416 m)", "Muktinath temple", "Manang valley acclimatisation", "Tatopani hot springs", "Kali Gandaki gorge"],
    itinerary: [
      { day: 1, title: "Kathmandu → Besisahar (760 m)", desc: "Scenic drive along the Trisuli and Marsyangdi rivers." },
      { day: 3, title: "Jagat → Dharapani (1,860 m)", desc: "Forest trails and the first Annapurna views over the ridge." },
      { day: 5, title: "Chame → Pisang (3,300 m)", desc: "Enter the high valley; Paungda Danda's rock face looms above." },
      { day: 7, title: "Acclimatisation at Manang (3,540 m)", desc: "Gangapurna Lake walk, bakery stop, oximeter checks." },
      { day: 10, title: "High Camp → Thorong La (5,416 m) → Muktinath", desc: "A 3 a.m. start, a 5,416 m celebration, and a long descent to the sacred temple town." },
      { day: 13, title: "Tatopani hot springs (1,200 m)", desc: "Soak the pass out of your legs in natural thermal pools." },
      { day: 15, title: "Pokhara → Kathmandu", desc: "Return transport and farewell dinner at the Chabahil desk." },
    ],
    includes: ["Kathmandu → Besisahar & return Pokhara transport", "ACAP + TIMS permits", "11 nights teahouse lodging", "All meals on trek", "Licensed guide + porters (insured)", "First-aid kit & oximeter checks", "Jomsom–Tatopani support vehicle standby"],
    excludes: ["Nepal visa & insurance", "Kathmandu/Pokhara hotels", "Drinks & hot showers on trail", "Tips & personal expenses"],
    departures: [{ date: "2026-03-28", seats: 6 }, { date: "2026-11-07", seats: 10 }],
    image: IMG.annapurna, featured: true, active: true, createdAt: now,
  },
  {
    id: 3, slug: "langtang-valley-trek", title: "Langtang Valley Trek", category: "Trekking",
    durationDays: 9, groupSize: 12, price: 890,
    difficulty: "Moderate", maxAltitude: 4773, rating: 4.9, reviews: 98,
    short: "Kathmandu's backyard Himalaya — glacier valley, yak pastures and the climb to Kyanjin Ri.",
    description: "The closest big-mountain trek to Kathmandu. Walk the rebuilt Langtang villages, cross bamboo forests alive with langur monkeys, and summit Kyanjin Ri (4,773 m) for a 360° amphitheatre of 7,000 m peaks — all in nine days.",
    highlights: ["Kyanjin Ri summit (4,773 m)", "Langtang village rebuilding story", "Langshisa glacier viewpoint", "Cheese factory visit", "Red panda habitat forest"],
    itinerary: [
      { day: 1, title: "Kathmandu → Syabrubesi (1,460 m)", desc: "Seven-hour drive up the Trisuli valley." },
      { day: 2, title: "Syabrubesi → Lama Hotel (2,470 m)", desc: "Riverside trail through oak and rhododendron." },
      { day: 3, title: "Lama Hotel → Langtang village (3,430 m)", desc: "Hear the 2015 story from the people who rebuilt it." },
      { day: 4, title: "Langtang → Kyanjin Gompa (3,870 m)", desc: "Wide valley walking to the gompa and cheese factory." },
      { day: 5, title: "Kyanjin Ri (4,773 m) & glacier walk", desc: "Sunrise summit attempt and an afternoon on the moraine." },
      { day: 7, title: "Descend to Syabrubesi", desc: "Long happy day of downhill through the forest." },
      { day: 9, title: "Drive back to Kathmandu", desc: "Return transport to Chabahil. Dinner on us." },
    ],
    includes: ["Private Kathmandu ↔ Syabrubesi transport", "Langtang National Park permit + TIMS", "8 nights teahouse lodging", "All meals on trek", "Guide + porter team", "First-aid kit"],
    excludes: ["Nepal visa & insurance", "Drinks & hot showers", "Tips & personal gear"],
    image: IMG.langtang, featured: true, active: true, createdAt: now,
  },
  {
    id: 4, slug: "chitwan-jungle-safari", title: "Chitwan Jungle Safari", category: "Safari",
    durationDays: 4, groupSize: 14, price: 420,
    difficulty: "Easy", maxAltitude: 415, rating: 4.7, reviews: 143,
    short: "Rhinos, gharials and Tharu culture in Nepal's Terai lowlands — no altitude required.",
    description: "Trade trekking poles for a canoe paddle. Jungle walks with naturalist guides, canoe drifts past sunning gharials, elephant-breeding-centre visit and an evening of Tharu stick dance — with a very good chance of one-horned rhino sightings.",
    highlights: ["One-horned rhino tracking", "Rapti river canoe safari", "Tharu cultural evening", "Elephant breeding centre", "Birdwatching (500+ species)"],
    itinerary: [
      { day: 1, title: "Kathmandu → Sauraha", desc: "Drive to the park gate; evening Tharu village walk." },
      { day: 2, title: "Full-day jungle activities", desc: "Morning jeep safari, afternoon canoe + bird walk, sunset tower watch." },
      { day: 3, title: "Elephant centre & river baths", desc: "Breeding centre visit and an easy riverside afternoon." },
      { day: 4, title: "Return to Kathmandu", desc: "Morning bird walk, then transport home." },
    ],
    includes: ["Round-trip tourist bus or private jeep", "National park entry fees", "3 nights jungle lodge (full board)", "All guided activities", "Naturalist guide"],
    excludes: ["Nepal visa & insurance", "Alcoholic drinks", "Tips & personal expenses"],
    image: IMG.chitwan, featured: false, active: true, createdAt: now,
  },
  {
    id: 5, slug: "pokhara-valley-paragliding", title: "Pokhara Valley & Paragliding", category: "Adventure",
    durationDays: 5, groupSize: 12, price: 560,
    difficulty: "Easy", maxAltitude: 1592, rating: 4.8, reviews: 176,
    short: "Lakeside sunsets, Sarangkot sunrise and a tandem flight over Phewa with Machhapuchhre behind you.",
    description: "Nepal's adventure capital done properly. Sunrise from Sarangkot over the Annapurna wall, a 30-minute tandem paraglide off the ridge, boating on Phewa Lake, Davis Falls, the World Peace Pagoda — and enough lakeside evenings to make it all sink in.",
    highlights: ["Tandem paragliding (30 min)", "Sarangkot sunrise", "Phewa Lake boating", "World Peace Pagoda", "Optional ultralight flight"],
    itinerary: [
      { day: 1, title: "Kathmandu → Pokhara", desc: "Scenic drive or 25-minute flight; evening lakeside stroll." },
      { day: 2, title: "Sarangkot sunrise + paraglide", desc: "Pre-dawn viewpoint, breakfast above the clouds, then fly." },
      { day: 3, title: "Lake & city circuit", desc: "Boating, Tal Barahi temple, Davis Falls, Gupteshwor cave." },
      { day: 4, title: "Free day — your choice", desc: "Zipflyer, ultralight, cycling or spa. Our desk books it all." },
      { day: 5, title: "Return to Kathmandu", desc: "Morning flight or drive back." },
    ],
    includes: ["Kathmandu ↔ Pokhara transport", "4 nights lakeside hotel (BB)", "Paragliding with certified pilot", "Sarangkot sunrise jeep", "All city entry fees"],
    excludes: ["Nepal visa & insurance", "Lunches & dinners", "Optional adventure add-ons", "Tips"],
    image: IMG.pokhara, featured: false, active: true, createdAt: now,
  },
  {
    id: 6, slug: "upper-mustang-trek", title: "Upper Mustang Trek", category: "Trekking",
    durationDays: 12, groupSize: 8, price: 2150,
    difficulty: "Moderate", maxAltitude: 3840, rating: 4.9, reviews: 71,
    short: "The forbidden kingdom — walled Lo Manthang, cave monasteries and trans-Himalayan desert.",
    description: "North of the Annapurnas the monsoon never arrives. Ride the Kali Gandaki into a Mars-like desert of ochre cliffs, sleep in the walled medieval city of Lo Manthang, and visit 15th-century cave monasteries still in daily use. Restricted-area permit handled by us.",
    highlights: ["Walled city of Lo Manthang", "Restricted-area permit arranged", "Chhoser cave monasteries", "Trans-Himalayan desert landscapes", "Tiji festival (seasonal)"],
    itinerary: [
      { day: 1, title: "Fly to Jomsom → Kagbeni (2,810 m)", desc: "Dawn flight up the Kali Gandaki; first night at the forbidden kingdom's gate." },
      { day: 3, title: "Chele → Syangboche (3,800 m)", desc: "Canyon country, sky caves and wind-carved chimneys." },
      { day: 5, title: "Ghami → Lo Manthang (3,840 m)", desc: "The long wall appears over the ridge — four days inside it." },
      { day: 7, title: "Lo Manthang royal city", desc: "Palace, monasteries and a royal audience (permission permitting)." },
      { day: 8, title: "Chhoser caves & Nyiphu monastery", desc: "55-room sky-cave complex and clifftop gompa." },
      { day: 11, title: "Jeep back to Jomsom", desc: "Fast dusty return down the Kali Gandaki." },
      { day: 12, title: "Jomsom → Pokhara → Kathmandu", desc: "Two hops home." },
    ],
    includes: ["Kathmandu–Pokhara–Jomsom flights", "Restricted-area permit (USD 500 included)", "ACAP permit", "11 nights lodging (lodges + hotels)", "All meals on trek", "Guide + support crew", "Jomsom 4WD return"],
    excludes: ["Nepal visa & insurance", "Horse hire (optional, ~USD 15/day)", "Alcoholic drinks", "Tips"],
    image: IMG.mustang, featured: true, active: true, createdAt: now,
  },
  {
    id: 7, slug: "kathmandu-heritage-day", title: "Kathmandu Heritage Day Tour", category: "Culture",
    durationDays: 1, groupSize: 16, price: 95,
    difficulty: "Easy", maxAltitude: 1400, rating: 4.6, reviews: 204,
    short: "Swayambhunath, Boudhanath, Pashupatinath and Durbar Square in one expertly-paced day.",
    description: "Four UNESCO sites, one very well-timed day. Climb the monkey temple at dawn, circle Boudhanath with morning pilgrims, witness the sacred rites at Pashupatinath's ghats, and end with Newari lunch on Kathmandu Durbar Square. All entry fees and a licensed city guide included.",
    highlights: ["Swayambhunath at dawn", "Boudhanath kora with pilgrims", "Pashupatinath ghats", "Durbar Square & Kumari Ghar", "Traditional Newari lunch"],
    itinerary: [
      { day: 1, title: "Full-day city circuit", desc: "Private vehicle, licensed guide, all entry tickets, Newari lunch and evening drop-off at your hotel." },
    ],
    includes: ["Private AC vehicle", "Licensed city guide", "All monument entry fees", "Newari lunch", "Hotel pickup/drop-off"],
    excludes: ["Nepal visa & insurance", "Personal expenses", "Tips"],
    image: IMG.boudhanath, featured: false, active: true, createdAt: now,
  },
  {
    id: 8, slug: "himalayan-classroom-school-college", title: "Himalayan Classroom — School & College Trek", category: "School & College",
    durationDays: 6, groupSize: 40, price: 540,
    difficulty: "Easy", maxAltitude: 3210, rating: 5.0, reviews: 36,
    short: "A curriculum-linked Ghorepani–Poon Hill trek built for students — field lessons, chaperones, and a certificate ceremony.",
    description: "Designed with teachers, run like an expedition. Students trek the rhododendron forests to Poon Hill with daily field lessons in geography, ecology and culture mapped to the school curriculum. 1:8 leader-to-student ratio, vegetarian-friendly teahouse meals, nightly debrief circles — and a signed certificate from our Chabahil desk at the finish.",
    highlights: ["Poon Hill sunrise (3,210 m)", "Daily curriculum-linked field lessons", "1:8 leader-to-student ratio", "Chaperone & parent updates twice daily", "Signed completion certificate"],
    itinerary: [
      { day: 1, title: "Pokhara → Nayapul → Tikhedhunga", desc: "Safety briefing, buddy pairs issued, first river-valley walk." },
      { day: 2, title: "Tikhedhunga → Ghorepani", desc: "3,300 stone steps and a field lesson on mountain formation." },
      { day: 3, title: "Poon Hill sunrise → Tadapani", desc: "The 360° sunrise classroom: Dhaulagiri to Machhapuchhre." },
      { day: 4, title: "Tadapani → Ghandruk", desc: "Gurung village culture lesson and a traditional dance evening." },
      { day: 5, title: "Ghandruk → Nayapul → Pokhara", desc: "Easy downhill, lakeside celebration dinner." },
      { day: 6, title: "Certificate ceremony", desc: "Morning debrief, certificates, and return transport." },
    ],
    includes: ["Round-trip transport from Pokhara (or Kathmandu add-on)", "ACAP + TIMS permits", "5 nights teahouse lodging (separate student dorms)", "All meals (vegetarian options)", "1 guide per 8 students + chaperone support", "Curriculum workbook & certificate", "Group first-aid & evacuation cover"],
    excludes: ["Kathmandu hotel nights", "Personal gear & snacks", "Travel insurance (mandatory)"],
    departures: [{ date: "2026-03-20", seats: 24 }, { date: "2026-10-16", seats: 30 }],
    custom: true,
    image: SCHOOL_COVER, featured: true, active: true, createdAt: now,
  },
  {
    id: 9, slug: "summit-minds-corporate-retreat", title: "Summit Minds — Corporate Team Retreat", category: "Corporate",
    durationDays: 4, groupSize: 30, price: 0, onRequest: true,
    difficulty: "Easy", maxAltitude: 1592, rating: 4.9, reviews: 22,
    short: "Strategy sessions with a view — a Pokhara lakeside retreat pairing facilitated workshops with real adventure.",
    description: "Morning facilitation in a glass-walled lakeside hall, afternoons on the water and the ridge. Teams split for white-water rafting, paragliding or the Sarangkot sunrise hike, then reconvene for guided reflection and a 90-day action workshop. Fully customisable agenda, AV-equipped venue, and a dedicated Paila logistics lead from first call to final invoice.",
    highlights: ["Facilitated strategy & reflection sessions", "Sarangkot sunrise team hike", "White-water rafting (Seti river)", "Tandem paragliding option", "90-day action-plan workshop"],
    itinerary: [
      { day: 1, title: "Arrive Pokhara — opening circle", desc: "Lakeside check-in, welcome dinner, team diagnostics session." },
      { day: 2, title: "Strategy day + rafting", desc: "Morning facilitation, afternoon Seti river rafting, fireside debrief." },
      { day: 3, title: "Sarangkot sunrise + flight day", desc: "Pre-dawn team summit, paragliding rotations, afternoon workshops." },
      { day: 4, title: "Action planning & departure", desc: "90-day commitments, closing ceremony, return transport." },
    ],
    includes: ["Dedicated logistics lead", "AV-equipped workshop venue", "3 nights lakeside hotel (twin share)", "All meals & workshops", "Activities with certified operators", "Group transfers from Kathmandu or Pokhara airport"],
    excludes: ["Flights to Pokhara", "Alcoholic beverages", "Single-room supplements"],
    custom: true,
    image: CORPORATE_COVER, featured: true, active: true, createdAt: now,
  },
  {
    id: 10, slug: "bangkok-pattaya-escape", title: "Bangkok & Pattaya Escape", category: "International Tour",
    region: "International", durationDays: 6, groupSize: 16, price: 780,
    difficulty: "Easy", maxAltitude: 0, rating: 4.7, reviews: 58,
    short: "Golden temples, floating markets and a coral-island speedboat — Thailand's greatest hits in six easy days.",
    description: "Swap trekking poles for a longtail boat. The Grand Palace and Wat Arun at golden hour, a dawn floating-market tour, Pattaya's coral island by speedboat, an evening Alcazar show, and two free evenings for Khao San Road's famous street food. All overland transfers, four-star stays and the Chabahil desk on call throughout.",
    highlights: ["Grand Palace & Wat Arun", "Damnoen floating market at dawn", "Coral Island speedboat day", "Pattaya walking street & Alcazar show", "Chatuchak weekend market"],
    itinerary: [
      { day: 1, title: "Kathmandu → Bangkok", desc: "Direct flight, evening Chao Phraya dinner cruise." },
      { day: 2, title: "Bangkok temples & palace", desc: "Grand Palace, Wat Pho's reclining Buddha, canal boat tour." },
      { day: 3, title: "Floating market → Pattaya", desc: "Dawn market tour, then south to the coast." },
      { day: 4, title: "Coral Island speedboat day", desc: "Snorkelling, sea walking and a seafood lunch on the water." },
      { day: 5, title: "Free day in Pattaya", desc: "Nong Nooch gardens, karting or beach time." },
      { day: 6, title: "Pattaya → Bangkok → Kathmandu", desc: "Morning at leisure, evening flight home." },
    ],
    includes: ["Kathmandu ↔ Bangkok return airfare", "5 nights 4★ hotels (BB)", "All transfers & speedboat", "English-speaking tour leader", "Grand Palace & show tickets", "Daily breakfast"],
    excludes: ["Thai visa fee", "Lunches & dinners", "Personal expenses & tips"],
    image: THAILAND_COVER, featured: true, active: true, createdAt: now,
  },
  {
    id: 11, slug: "dubai-desert-skyline", title: "Dubai Desert & Skyline", category: "International Tour",
    region: "International", durationDays: 5, groupSize: 14, price: 990,
    difficulty: "Easy", maxAltitude: 0, rating: 4.8, reviews: 44,
    short: "Burj Khalifa at sunset, dune bashing at dusk, and a marina yacht dinner — the desert city done properly.",
    description: "Five days of engineered wonders: the 148th floor of the Burj Khalifa at golden hour, an evening of dune bashing with a Bedouin-style BBQ camp, the old souks of Deira by abra boat, and a Marina dinner cruise under the skyline. Direct flights from Kathmandu and a 4★ stay on Sheikh Zayed Road.",
    highlights: ["Burj Khalifa 'At the Top' (148F)", "Desert safari with dune bashing & BBQ", "Dubai Marina yacht dinner cruise", "Gold & spice souks by abra", "Miracle Garden & Palm viewpoint"],
    itinerary: [
      { day: 1, title: "Kathmandu → Dubai", desc: "Evening arrival, Marina walk and dinner cruise." },
      { day: 2, title: "Old Dubai & souks", desc: "Al Fahidi quarter, abra crossing, gold and spice souks." },
      { day: 3, title: "Burj Khalifa & downtown", desc: "Sunset at the top, Dubai Mall and fountain show." },
      { day: 4, title: "Desert safari day", desc: "Dune bashing, sandboarding, camel rides and BBQ camp." },
      { day: 5, title: "Free morning → Kathmandu", desc: "Beach or mall time, evening flight home." },
    ],
    includes: ["Kathmandu ↔ Dubai return airfare", "4 nights 4★ hotel (BB)", "Burj Khalifa 148F ticket", "Desert safari & marina cruise", "All transfers with tour leader"],
    excludes: ["UAE visa fee", "Lunches & dinners", "Optional theme park tickets"],
    image: DUBAI_COVER, featured: false, active: true, createdAt: now,
  },
  {
    id: 12, slug: "bali-island-retreat", title: "Bali Island Retreat", category: "International Tour",
    region: "International", durationDays: 7, groupSize: 12, price: 850,
    difficulty: "Easy", maxAltitude: 0, rating: 4.9, reviews: 39,
    short: "Rice terraces, volcano sunrise and cliff temples — a slow week through the Island of the Gods.",
    description: "A gentler kind of trekking: sunrise from the rim of Mount Batur, Tegallalang's carved rice terraces, the cliff temple of Uluwatu at dusk, and snorkelling off Nusa Penida's manta rays. Balinese cooking class, beach days in Seminyak, and boutique stays throughout.",
    highlights: ["Mount Batur sunrise trek", "Tegallalang rice terraces", "Nusa Penida snorkelling day", "Uluwatu cliff temple & Kecak dance", "Balinese cooking class"],
    itinerary: [
      { day: 1, title: "Kathmandu → Bali (via KL/SG)", desc: "Arrival, Seminyak beach sunset." },
      { day: 2, title: "Ubud culture day", desc: "Monkey forest, rice terraces and a cooking class." },
      { day: 3, title: "Mount Batur sunrise", desc: "2 a.m. start for the crater-rim sunrise, hot springs after." },
      { day: 4, title: "Nusa Penida day trip", desc: "Speedboat out, snorkel with mantas, Kelingking viewpoint." },
      { day: 5, title: "Uluwatu & Kecak fire dance", desc: "Cliff temple at golden hour, Jimbaran seafood dinner." },
      { day: 6, title: "Free beach day", desc: "Surf lesson, spa day or pool time." },
      { day: 7, title: "Bali → Kathmandu", desc: "Morning flight home." },
    ],
    includes: ["Return airfare ex-Kathmandu", "6 nights boutique stays (BB)", "Batur guide & park fees", "Nusa Penida speedboat + gear", "All transfers & tour leader"],
    excludes: ["Indonesia visa on arrival", "Lunches & dinners", "Spa & surf extras"],
    image: BALI_COVER, featured: false, active: true, createdAt: now,
  },
  {
    id: 13, slug: "golden-triangle-india", title: "Golden Triangle — Delhi · Agra · Jaipur", category: "International Tour",
    region: "International", durationDays: 8, groupSize: 16, price: 690,
    difficulty: "Easy", maxAltitude: 0, rating: 4.7, reviews: 51,
    short: "The Taj at dawn, Amber Fort by elephant-path, and Old Delhi's food streets — India's classic circuit.",
    description: "Eight days through India's most famous loop: Old Delhi's Chandni Chowk food walk, the Taj Mahal at sunrise from across the Yamuna, Fatehpur Sikri's ghost city, and Jaipur's Amber Fort, Hawa Mahal and bazaar evenings. Comfortable rail and road links, heritage-style hotels and an accompanying leader from Kathmandu.",
    highlights: ["Taj Mahal at sunrise", "Amber Fort & Hawa Mahal", "Old Delhi food walk", "Fatehpur Sikri ghost city", "Jaipur bazaar evening"],
    itinerary: [
      { day: 1, title: "Kathmandu → Delhi", desc: "Flight in, evening at India Gate lawns." },
      { day: 2, title: "Old & New Delhi", desc: "Red Fort, Jama Masjid, Chandni Chowk food walk, Qutub Minar." },
      { day: 3, title: "Delhi → Agra", desc: "Agra Fort at dusk, Mehtab Bagh view of the Taj." },
      { day: 4, title: "Taj Mahal at dawn", desc: "Sunrise visit, then Fatehpur Sikri en route to Jaipur." },
      { day: 5, title: "Jaipur — Amber Fort", desc: "Fort ramparts, City Palace and Jantar Mantar." },
      { day: 6, title: "Jaipur bazaars & crafts", desc: "Hawa Mahal, block-printing workshop, bazaar evening." },
      { day: 7, title: "Jaipur → Delhi", desc: "Scenic return, farewell dinner." },
      { day: 8, title: "Delhi → Kathmandu", desc: "Morning flight home." },
    ],
    includes: ["Kathmandu ↔ Delhi return airfare", "7 nights heritage-style hotels (BB)", "Taj & monument entry fees", "AC coach + train segments", "Accompanying leader from Kathmandu"],
    excludes: ["Indian visa fee", "Lunches & dinners", "Tips & personal expenses"],
    image: INDIA_COVER, featured: true, active: true, createdAt: now,
  },
];

/* attach permits & gallery per package (keeps the seed items lean) */
const PKG_EXTRAS: Record<string, { permits?: PermitItem[]; gallery: string[] }> = {
  "everest-base-camp-trek": {
    permits: [
      { name: "Sagarmatha National Park Entry", note: "NPR 3,000 · arranged by us" },
      { name: "TIMS Card", note: "NPR 2,000 · blue card, via agency" },
      { name: "Khumbu Pasang Lhamu Rural Fee", note: "NPR 2,000 · paid in Lukla" },
      { name: "Passport photos", note: "2 copies · bring originals" },
    ],
    gallery: [IMG.everest, IMG.poonhill, IMG.boudhanath, IMG.food],
  },
  "annapurna-circuit": {
    permits: [
      { name: "ACAP Entry Permit", note: "NPR 3,000 · arranged by us" },
      { name: "TIMS Card", note: "NPR 2,000 · blue card" },
    ],
    gallery: [IMG.annapurna, IMG.poonhill, IMG.food],
  },
  "langtang-valley-trek": {
    permits: [
      { name: "Langtang National Park Entry", note: "NPR 3,000 · arranged by us" },
      { name: "TIMS Card", note: "NPR 2,000 · blue card" },
    ],
    gallery: [IMG.langtang, IMG.hero, IMG.food],
  },
  "chitwan-jungle-safari": {
    permits: [{ name: "Chitwan National Park Entry", note: "NPR 1,500 / day · included" }],
    gallery: [IMG.chitwan, IMG.hero],
  },
  "pokhara-valley-paragliding": {
    permits: [{ name: "Paragliding waiver", note: "Signed on-site with the pilot" }],
    gallery: [IMG.pokhara, IMG.food],
  },
  "upper-mustang-trek": {
    permits: [
      { name: "Restricted Area Permit", note: "USD 500 / 10 days · we file it" },
      { name: "ACAP Entry Permit", note: "NPR 3,000" },
      { name: "Special group requirement", note: "Min. 2 trekkers + licensed guide" },
    ],
    gallery: [IMG.mustang, IMG.hero],
  },
  "kathmandu-heritage-day": {
    permits: [{ name: "Monument entry tickets", note: "All four UNESCO sites · included" }],
    gallery: [IMG.boudhanath, IMG.hero, IMG.food],
  },
  "himalayan-classroom-school-college": {
    permits: [
      { name: "ACAP Entry Permit", note: "NPR 3,000 · filed under school group" },
      { name: "TIMS Card", note: "Group TIMS · handled by Paila" },
      { name: "School consent forms", note: "Templates provided at booking" },
    ],
    gallery: [SCHOOL_COVER, IMG.poonhill, IMG.hero],
  },
  "summit-minds-corporate-retreat": {
    permits: [{ name: "Activity waivers", note: "Signed at check-in · corporate invoice" }],
    gallery: [CORPORATE_COVER, IMG.pokhara],
  },
  "bangkok-pattaya-escape": {
    permits: [
      { name: "Thai visa", note: "On arrival for most passports · ~USD 60" },
      { name: "Passport validity", note: "6+ months from entry" },
    ],
    gallery: [THAILAND_COVER, IMG.hero],
  },
  "dubai-desert-skyline": {
    permits: [
      { name: "UAE e-visa", note: "We process it · 3–4 working days" },
      { name: "Passport validity", note: "6+ months from entry" },
    ],
    gallery: [DUBAI_COVER, IMG.hero],
  },
  "bali-island-retreat": {
    permits: [{ name: "Indonesia visa on arrival", note: "NPR ~35 USD · paid at the airport" }],
    gallery: [BALI_COVER, IMG.hero],
  },
  "golden-triangle-india": {
    permits: [
      { name: "Indian e-visa", note: "Apply 7+ days ahead · we guide you" },
      { name: "Taj Mahal ticket", note: "Foreigner quota · included" },
    ],
    gallery: [INDIA_COVER, IMG.boudhanath],
  },
};
for (const p of seedPackages) {
  const ex = PKG_EXTRAS[p.slug];
  if (ex) { p.permits = ex.permits; p.gallery = ex.gallery; }
}

export const seedBlogs: Blog[] = [
  {
    id: 1, slug: "everest-base-camp-packing-list", title: "The Honest EBC Packing List (and the 7 things to leave behind)", category: "Gear",
    excerpt: "After 41 crossings, our founder's packing list has shrunk every year. Here's what actually earns its weight on the trail to 5,364 m.",
    content: "Every first-timer overpacks. Every second-timer packs half. After forty-one Everest-region crossings, Pemba's list fits in a 55-litre duffel — and here it is, warts and all.\n\nCarry: broken-in boots (never new), two merino base layers, one down jacket that packs to a mango, a 750 ml Nalgene with purification tabs, a headlamp with spare batteries, 40+ sunscreen (the sun at 5,000 m does not negotiate), and a paperback you won't mind abandoning in Namche.\n\nLeave behind: the 12-kilo camera bag (phones shoot the Khumbu fine), jeans, more than four t-shirts, the 30-litre daypack full of snacks you'll buy cheaper on trail, and your expectations about hot showers.\n\nThe duffel travels by porter, the daypack by you. If your daypack weighs more than 6 kilos, come talk to us before you fly.",
    image: IMG.everest, author: "Pemba Nuru Sherpa", published: true, readMins: 6, createdAt: now,
  },
  {
    id: 2, slug: "nepal-trekking-permits-2026", title: "Nepal Trekking Permits in 2026: What You Actually Need", category: "Permits",
    excerpt: "TIMS, national park entries, restricted areas — the permit maths explained plainly, with the 2026 fees and who handles what.",
    content: "Permits are the least romantic part of trekking and the one that can actually stop you at a checkpoint. Here's the 2026 landscape.\n\nTIMS card: required for most treks, NPR 2,000 (USD ~15) through a licensed agency. National park entries: Sagarmatha and Annapurna run NPR 3,000 each; Langtang NPR 3,000. Restricted areas are the big ones — Upper Mustang USD 500 for ten days, Manaslu USD 100 in season.\n\nWho handles what: a licensed agency like ours files everything before you land. If a 'guide' asks you to carry your own TIMS application, walk away — individuals can no longer obtain most permits solo.\n\nBring two passport photos and your passport itself; checkpoints photograph both.",
    image: IMG.poonhill, author: "Sunita Gurung", published: true, readMins: 8, createdAt: now,
  },
  {
    id: 3, slug: "dal-bhat-power-a-guide-to-trail-food", title: "Dal Bhat Power: A Field Guide to Eating at Altitude", category: "Food",
    excerpt: "Why the trekker's rhyme is true, what to order when your appetite fades above 4,000 m, and the teahouse dishes we swear by.",
    content: "Dal bhat power, 24 hour — the rhyme exists because it's true. Rice, lentils, vegetable curry and pickle is the only free-refill meal on any Nepali trail, and it's engineered for altitude: high carb, easy to digest, endlessly refillable.\n\nAbove 4,000 m your appetite will fade exactly when your energy needs peak. Our rule: eat by the clock, not by hunger. Breakfast porridge with honey, dal bhat at lunch, momos or thukpa at dinner, ginger tea always.\n\nDishes we swear by: garlic soup (the trail's best-kept altitude remedy), Sherpa stew when it's cold, and the apple pie in lower Khumbu, which is genuinely world-class.\n\nVegetarian and vegan trekkers eat well — teahouse kitchens are naturally plant-forward. Just say so at booking and we'll brief every kitchen on your route.",
    image: IMG.food, author: "Rajan Maharjan", published: true, readMins: 5, createdAt: now,
  },
  {
    id: 4, slug: "altitude-sickness-explained-by-our-rescue-desk", title: "Altitude Sickness, Explained by the Desk That Answers at 3 a.m.", category: "Altitude",
    excerpt: "AMS is common, HAPE is rare, and both are survivable when handled properly. Our rescue coordinator explains the honest version.",
    content: "Everyone above 3,000 m feels something: headache, poor sleep, a little breathlessness. That's normal acclimatisation, not a diagnosis.\n\nAMS is headache plus nausea, dizziness or fatigue. The treatment is boring and brilliant: stop ascending, hydrate, and if it worsens overnight, descend 300–500 m. It works. Every time.\n\nHAPE (fluid in the lungs) and HACE (fluid on the brain) are the rare, serious forms — wet cough, stumbling walk, confusion. These get immediate descent and oxygen; our guides carry both and our evacuation tie-ups mean a helicopter can be overhead in under an hour in most of the Khumbu.\n\nOur pacing is the real medicine: two acclimatisation days on every high route, daily oximeter checks, and the institutional courage to turn a group around. No summit is worth the alternative.",
    image: IMG.langtang, author: "Dawa Tamang", published: true, readMins: 7, createdAt: now,
  },
  {
    id: 5, slug: "why-upper-mustang-feels-like-another-planet", title: "Why Upper Mustang Feels Like Another Planet", category: "Culture",
    excerpt: "North of the Annapurnas, the monsoon never arrives. Notes from the forbidden kingdom's ochre canyons and walled cities.",
    content: "You cross one ridge and the rules of Nepal change. The rain stops. The green stops. The sound of it — this huge, dry, ringing silence — is the first thing every Mustang traveller mentions.\n\nLo Manthang has been a walled city since 1380. Its king no longer rules but still holds court; its monasteries run 15th-century frescoes that restorers from around the world queue to touch. The sky caves of Chhoser — fifty-five rooms carved into a single cliff — were homes, then hermitages, then hiding places.\n\nMustang is expensive (the restricted permit alone is USD 500) and it earns every dollar. Come in May for the Tiji festival if you can; come any month if you can't. The desert doesn't mind the season.",
    image: IMG.mustang, author: "Pemba Nuru Sherpa", published: true, readMins: 6, createdAt: now,
  },
];

export const seedBookings: Booking[] = [
  { id: 1, ref: "PN-2026-1042", packageId: 1, packageTitle: "Everest Base Camp Trek", name: "Amelia Hart", email: "amelia.hart@example.com", phone: "+44 7700 900123", country: "United Kingdom", travelDate: "2026-03-14", travelers: 2, total: 3300, notes: "First-time trekkers, both runners. Interested in the March 14 departure.", type: "booking", status: "confirmed", createdAt: "2026-01-08T09:14:00.000Z" },
  { id: 2, ref: "PN-2026-1043", packageId: 2, packageTitle: "Annapurna Circuit & Thorong La", name: "Lucas Meyer", email: "lucas.meyer@example.de", phone: "+49 151 2345678", country: "Germany", travelDate: "2026-11-07", travelers: 4, total: 5980, notes: "Family of four, teens aged 15 and 17. Would like adjoining teahouse rooms.", type: "booking", status: "pending", createdAt: "2026-01-11T14:02:00.000Z" },
  { id: 3, ref: "PN-2026-1044", packageId: 8, packageTitle: "Himalayan Classroom — School & College Trek", name: "Grace Lin", email: "grace.lin@westfieldcollege.edu", phone: "+1 415 555 0182", country: "United States", travelDate: "2026-10-16", travelers: 28, total: 15120, notes: "College outdoor club, 26 students + 2 faculty chaperones. Need risk-assessment paperwork.", type: "booking", status: "pending", createdAt: "2026-01-12T07:41:00.000Z" },
  { id: 4, ref: "PN-2026-1045", packageId: 4, packageTitle: "Chitwan Jungle Safari", name: "Sofia Rossi", email: "sofia.rossi@example.it", phone: "+39 333 4455667", country: "Italy", travelDate: "2026-02-20", travelers: 2, total: 840, notes: "Combining with three days in Pokhara afterwards — can you arrange?", type: "booking", status: "cancelled", createdAt: "2026-01-05T11:27:00.000Z" },
  { id: 5, ref: "PN-2026-1046", packageId: null, packageTitle: "General inquiry", name: "Yuki Tanaka", email: "yuki.tanaka@example.jp", phone: "", country: "Japan", travelDate: "2026-04-01", travelers: 1, total: 0, notes: "Solo traveller, 3 weeks in April. Torn between Mustang and Manaslu.", type: "inquiry", status: "pending", createdAt: "2026-01-13T03:55:00.000Z" },
];

export const seedGallery: GalleryPhoto[] = [
  { id: 1, src: IMG.everest, caption: "Prayer flags over the Khumbu Icefall, Everest Base Camp", tag: "Everest", createdAt: "2026-01-10T08:00:00.000Z" },
  { id: 2, src: IMG.poonhill, caption: "First light on Dhaulagiri from Poon Hill", tag: "Poon Hill", createdAt: "2026-01-09T08:00:00.000Z" },
  { id: 3, src: IMG.mustang, caption: "The walled city of Lo Manthang, Upper Mustang", tag: "Mustang", createdAt: "2026-01-08T08:00:00.000Z" },
  { id: 4, src: IMG.langtang, caption: "Morning mist rolling through the Langtang valley", tag: "Langtang", createdAt: "2026-01-07T08:00:00.000Z" },
  { id: 5, src: IMG.chitwan, caption: "A one-horned rhino in the elephant grass, Chitwan", tag: "Wildlife", createdAt: "2026-01-06T08:00:00.000Z" },
  { id: 6, src: IMG.pokhara, caption: "Paragliders over Phewa Lake with Machhapuchhre behind", tag: "Pokhara", createdAt: "2026-01-05T08:00:00.000Z" },
  { id: 7, src: IMG.boudhanath, caption: "Boudhanath stupa at dusk, eyes of the Buddha", tag: "Culture", createdAt: "2026-01-04T08:00:00.000Z" },
  { id: 8, src: IMG.annapurna, caption: "Crossing Thorong La at 5,416 m, Annapurna Circuit", tag: "Annapurna", createdAt: "2026-01-03T08:00:00.000Z" },
  { id: 9, src: IMG.food, caption: "Dal bhat power — 24 hour fuel on the trail", tag: "Trail food", createdAt: "2026-01-02T08:00:00.000Z" },
  { id: 10, src: IMG.hero, caption: "The long walk begins — Lukla to Phakding", tag: "Everest", createdAt: "2026-01-01T08:00:00.000Z" },
];

export const seedSettings: Settings = {
  siteName: "Paila Nepal", tagline: "Treks · Tours · Safaris",
  heroKicker: "Chabahil · Kathmandu · Est. 2012",
  heroTitle: "The Himalaya keeps its promises. So do we.",
  heroSub: "Paila means “step” in Nepali. One honest step at a time, our Sherpa and Tamang guides have walked 4,800+ travellers to the roof of the world — and home again.",
  phone: "+977 1 4481 762", whatsapp: "9779801234567", email: "namaste@pailanepal.com",
  address: "Paila House, Chabahil Marg, Chabahil, Kathmandu 44600, Nepal",
  hours: "Sun – Fri · 9:00 – 18:00 NPT",
  license: "Govt. Reg. No. 1287/069 · TAAN #2214 · NMA #0451",
  facebook: "https://facebook.com/pailanepal", instagram: "https://instagram.com/pailanepal", youtube: "https://youtube.com/@pailanepal",
  years: 12, trekkers: 4800, routes: 60, successRate: 98,
  whyPoints: [
    { icon: "shield", title: "Licensed, born-here guides", desc: "Every lead guide is government-licensed, wilderness first-aid trained and grew up on the trail you're booking." },
    { icon: "users", title: "Small groups, real pace", desc: "Max 10 trekkers per departure. We acclimatise properly — summit success beats summit selfies." },
    { icon: "heart", title: "Fair, all-in pricing", desc: "Permits, oxygen, porter insurance and teahouses included. No trail-side surprises, ever." },
    { icon: "phone", title: "24/7 rescue desk", desc: "A Chabahil desk that never sleeps, helicopter evacuation tie-ups and daily check-ins from the trail." },
  ],
  tickerText: "BOOKINGS OPEN FOR SPRING 2026 — EBC & ANNAPURNA DEPARTURES FILLING",
  sections: { ...DEFAULT_SECTIONS },
  faqs: DEFAULT_FAQS.map((f) => ({ ...f })),
};

/* ---------------- formatting ---------------- */

export const USD_TO_NPR = 133.4;
export const fmtMoney = (n: number) => "$" + Number(n || 0).toLocaleString("en-US");

export function fmtDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/[\s-]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || `item-${Date.now()}`;
}

export function bookingsToCsv(rows: Booking[]): string {
  const esc = (v: string | number | null) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = ["ref", "type", "status", "package", "name", "email", "phone", "country", "travelDate", "travelers", "total", "notes", "createdAt"];
  const lines = rows.map((b) =>
    [b.ref, b.type, b.status, b.packageTitle, b.name, b.email, b.phone, b.country, b.travelDate, b.travelers, b.total, b.notes, b.createdAt].map(esc).join(",")
  );
  return [head.join(","), ...lines].join("\n");
}

/* ---------------- auth & CMS session ---------------- */

const TOKEN_KEY = "paila_token";
const LOGIN_AT_KEY = "paila_login_at";
export const SESSION_IDLE_LIMIT_MS = 30 * 60 * 1000;
export const SESSION_WARN_MS = 60 * 1000;
export const SESSION_EXPIRED_EVENT = "paila:session-expired";
export const SESSION_NOTICE_KEY = "paila_session_notice";

let lastActivityAt = Date.now();
export const touchActivity = () => { lastActivityAt = Date.now(); };
export const getIdleMs = () => Date.now() - lastActivityAt;

export function getLoginAt(): number | null {
  try { const v = localStorage.getItem(LOGIN_AT_KEY); return v ? Number(v) : null; } catch { return null; }
}

export function getToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(t: string | null) {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
}

function beginSession() {
  lastActivityAt = Date.now();
  try { localStorage.setItem(LOGIN_AT_KEY, String(Date.now())); } catch { /* ignore */ }
}
function clearSession() {
  try { localStorage.removeItem(LOGIN_AT_KEY); } catch { /* ignore */ }
}

function emitSessionExpired(reason: string) {
  setToken(null);
  clearSession();
  try { sessionStorage.setItem(SESSION_NOTICE_KEY, reason); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, { detail: reason }));
}

export async function login(username: string, password: string): Promise<{ token: string; name: string }> {
  if ((await getMode()) === "demo") {
    await delay(500);
    if (username.trim() === "admin" && password === "admin123") {
      const token = `demo-${Date.now()}`;
      setToken(token);
      beginSession();
      logActivity("auth", "Signed in to the CMS");
      return { token, name: "Paila Admin" };
    }
    throw new Error("Invalid credentials. Demo login: admin / admin123");
  }
  const data = await req<{ token: string; user: { name: string } }>("login.php", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  setToken(data.token);
  beginSession();
  logActivity("auth", "Signed in to the CMS");
  return { token: data.token, name: data.user.name };
}

export function logout() {
  setToken(null);
  clearSession();
  logActivity("auth", "Signed out of the CMS");
}

/* ---------------- dual-mode API layer ---------------- */

const API_BASE: string =
  ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL ?? "/api");

const DB_KEY = "paila_db_v7";
let cachedMode: Mode | null = null;
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function probeLive(): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(`${API_BASE}/settings.php`, { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return false;
    const body = JSON.parse(await res.text()) as { data?: unknown };
    return !!body && typeof body === "object" && "data" in body;
  } catch {
    return false;
  }
}

export async function getMode(): Promise<Mode> {
  if (cachedMode) return cachedMode;
  cachedMode = (await probeLive()) ? "live" : "demo";
  return cachedMode;
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/${path}`, { ...init, headers });
  const text = await res.text();
  let body: unknown;
  try { body = JSON.parse(text); } catch { throw new Error("Server returned a non-JSON response"); }
  if (!res.ok) {
    if (res.status === 401 && token) {
      emitSessionExpired("Your session expired on the server. Please sign in again.");
    }
    const msg = (body as { error?: string })?.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body as T;
}

/* ---------------- demo store ---------------- */

/* ---------------- activity log ---------------- */

export type ActivityKind = "auth" | "package" | "blog" | "booking" | "settings" | "gallery";

export interface ActivityLog {
  id: number;
  kind: ActivityKind;
  action: string;
  target?: string;
  user: string;
  ip: string;
  country: string;
  at: string;
}

const h = 3600_000;
export const seedActivity: ActivityLog[] = [
  { id: 8, kind: "auth", action: "Signed in to the CMS", user: "admin", ip: "103.69.124.8", country: "Nepal", at: new Date(Date.now() - 25 * 60_000).toISOString() },
  { id: 7, kind: "settings", action: "Updated site settings", target: "tickerText, sections", user: "admin", ip: "103.69.124.8", country: "Nepal", at: new Date(Date.now() - 22 * 60_000).toISOString() },
  { id: 6, kind: "package", action: "Updated package", target: "Everest Base Camp Trek", user: "admin", ip: "103.69.124.8", country: "Nepal", at: new Date(Date.now() - 3 * h).toISOString() },
  { id: 5, kind: "booking", action: "Confirmed booking", target: "PN-2026-1042 · Amelia Hart", user: "admin", ip: "84.12.44.9", country: "United Kingdom", at: new Date(Date.now() - 5 * h).toISOString() },
  { id: 4, kind: "gallery", action: "Added gallery photo", target: "Prayer flags over the Khumbu Icefall", user: "admin", ip: "103.69.124.8", country: "Nepal", at: new Date(Date.now() - 26 * h).toISOString() },
  { id: 3, kind: "blog", action: "Published story", target: "The Honest EBC Packing List", user: "admin", ip: "103.69.124.8", country: "Nepal", at: new Date(Date.now() - 28 * h).toISOString() },
  { id: 2, kind: "auth", action: "Signed out of the CMS", user: "admin", ip: "103.69.124.8", country: "Nepal", at: new Date(Date.now() - 29 * h).toISOString() },
  { id: 1, kind: "auth", action: "Signed in to the CMS", user: "admin", ip: "202.79.34.115", country: "Nepal", at: new Date(Date.now() - 50 * h).toISOString() },
];

/* Resolve the visitor's IP + country once per session (best-effort, never blocks the UI). */
let visitorInfo: { ip: string; country: string } | null = null;
export async function getVisitorInfo(): Promise<{ ip: string; country: string }> {
  if (visitorInfo) return visitorInfo;
  try {
    const cached = sessionStorage.getItem("paila_ipinfo");
    if (cached) { visitorInfo = JSON.parse(cached); return visitorInfo!; }
  } catch { /* ignore */ }
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3500);
    const res = await fetch("https://ipwho.is/", { signal: ctrl.signal });
    clearTimeout(t);
    const j = (await res.json()) as { ip?: string; country?: string };
    visitorInfo = { ip: j.ip || "—", country: j.country || "—" };
  } catch {
    visitorInfo = { ip: "—", country: "—" };
  }
  try { sessionStorage.setItem("paila_ipinfo", JSON.stringify(visitorInfo)); } catch { /* ignore */ }
  return visitorInfo;
}

const LOG_CAP = 400;

/** Record a CMS action — fire-and-forget so it never slows the UI. */
export function logActivity(kind: ActivityKind, action: string, target?: string) {
  void (async () => {
    try {
      const who = { ip: "—", country: "—" };
      const info = await getVisitorInfo();
      who.ip = info.ip; who.country = info.country;
      if ((await getMode()) === "live") {
        await req("log.php", {
          method: "POST",
          body: JSON.stringify({ kind, action, target: target || null, country: who.country }),
        }).catch(() => { /* logging must never break the action */ });
        return;
      }
      const db = loadDB();
      const list = db.activity || [];
      const id = Math.max(0, ...list.map((a) => a.id)) + 1;
      list.unshift({ id, kind, action, target, user: "admin", ip: who.ip, country: who.country, at: new Date().toISOString() });
      db.activity = list.slice(0, LOG_CAP);
      saveDB(db);
    } catch { /* never surface logging errors */ }
  })();
}

export async function fetchActivityLogs(): Promise<ActivityLog[]> {
  if ((await getMode()) === "live") return req<ActivityLog[]>("log.php");
  return loadDB().activity || [];
}

export async function clearActivityLogs(): Promise<void> {
  if ((await getMode()) === "live") {
    await req("log.php", { method: "DELETE" });
    return;
  }
  const db = loadDB();
  db.activity = [];
  saveDB(db);
}

export function activitiesToCsv(rows: ActivityLog[]): string {
  const esc = (v: string | number | null | undefined) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = ["time", "kind", "action", "target", "user", "ip", "country"];
  const lines = rows.map((a) => [a.at, a.kind, a.action, a.target, a.user, a.ip, a.country].map(esc).join(","));
  return [head.join(","), ...lines].join("\n");
}

export function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (ms < 60_000) return "just now";
  if (ms < h) return `${Math.floor(ms / 60_000)}m ago`;
  if (ms < 24 * h) return `${Math.floor(ms / h)}h ago`;
  if (ms < 7 * 24 * h) return `${Math.floor(ms / (24 * h))}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

interface DB {
  settings: Settings;
  packages: Package[];
  blogs: Blog[];
  bookings: Booking[];
  gallery: GalleryPhoto[];
  activity: ActivityLog[];
}

function loadDB(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const db = JSON.parse(raw) as DB;
      db.settings = { ...seedSettings, ...db.settings, sections: { ...DEFAULT_SECTIONS, ...(db.settings?.sections || {}) } };
      if (!db.activity) db.activity = [];
      return db;
    }
  } catch { /* corrupted — reseed */ }
  const db: DB = {
    settings: JSON.parse(JSON.stringify(seedSettings)),
    packages: JSON.parse(JSON.stringify(seedPackages)),
    blogs: JSON.parse(JSON.stringify(seedBlogs)),
    bookings: JSON.parse(JSON.stringify(seedBookings)),
    gallery: JSON.parse(JSON.stringify(seedGallery)),
    activity: JSON.parse(JSON.stringify(seedActivity)),
  };
  saveDB(db);
  return db;
}

function saveDB(db: DB) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* ignore */ }
}

export function demoReset() { try { localStorage.removeItem(DB_KEY); } catch { /* ignore */ } cachedMode = null; }

/* ---------------- settings ---------------- */

export async function fetchSettings(): Promise<Settings> {
  if ((await getMode()) === "live") {
    const res = await req<{ data: Settings }>("settings.php");
    return { ...res.data, sections: { ...DEFAULT_SECTIONS, ...(res.data.sections || {}) } };
  }
  return loadDB().settings;
}

export async function updateSettings(patch: Partial<Settings>): Promise<void> {
  if ((await getMode()) === "live") {
    await req("settings.php", { method: "PUT", body: JSON.stringify(patch) });
  } else {
    const db = loadDB();
    db.settings = { ...db.settings, ...patch };
    saveDB(db);
    await delay(200);
  }
  logActivity("settings", "Updated site settings", Object.keys(patch).slice(0, 4).join(", "));
}

/* ---------------- packages ---------------- */

export async function fetchPackages(includeInactive = false): Promise<Package[]> {
  if ((await getMode()) === "live") {
    const rows = await req<Package[]>(`packages.php${includeInactive ? "?all=1" : ""}`);
    return rows.map((p) => ({ ...p, onRequest: !!p.onRequest }));
  }
  const rows = loadDB().packages;
  return includeInactive ? rows : rows.filter((p) => p.active);
}

export async function fetchPackageBySlug(slug: string): Promise<Package | null> {
  if ((await getMode()) === "live") {
    try {
      const p = await req<Package>(`packages.php?slug=${encodeURIComponent(slug)}`);
      return { ...p, onRequest: !!p.onRequest };
    } catch { return null; }
  }
  return loadDB().packages.find((p) => p.slug === slug) || null;
}

export async function savePackage(data: Partial<Package>): Promise<Package> {
  if ((await getMode()) === "live") {
    const out = await req<Package>("packages.php", {
      method: data.id ? "PUT" : "POST",
      body: JSON.stringify(data),
    });
    logActivity("package", data.id ? "Updated package" : "Created package", out.title);
    return out;
  }
  const db = loadDB();
  await delay(250);
  if (data.id) {
    const i = db.packages.findIndex((p) => p.id === data.id);
    if (i === -1) throw new Error("Package not found.");
    db.packages[i] = { ...db.packages[i], ...data } as Package;
    saveDB(db);
    logActivity("package", "Updated package", db.packages[i].title);
    return db.packages[i];
  }
  const id = Math.max(0, ...db.packages.map((p) => p.id)) + 1;
  const pkg: Package = {
    id,
    slug: data.slug || slugify(data.title || `package-${id}`),
    title: data.title || "Untitled package",
    category: data.category || "Trekking",
    region: data.region === "International" ? "International" : "Domestic",
    custom: data.custom ?? false,
    durationDays: data.durationDays || 1,
    groupSize: data.groupSize || 10,
    price: data.price || 0,
    onRequest: data.onRequest || false,
    difficulty: data.difficulty || "Moderate",
    maxAltitude: data.maxAltitude || 0,
    rating: data.rating ?? 5,
    reviews: data.reviews ?? 0,
    short: data.short || "",
    description: data.description || "",
    highlights: data.highlights || [],
    itinerary: data.itinerary || [],
    includes: data.includes || [],
    excludes: data.excludes || [],
    departures: data.departures || [],
    permits: data.permits || [],
    gallery: data.gallery || [],
    image: data.image || IMG.hero,
    featured: data.featured ?? false,
    active: data.active ?? true,
    createdAt: new Date().toISOString(),
  };
  db.packages.unshift(pkg);
  saveDB(db);
  logActivity("package", "Created package", pkg.title);
  return pkg;
}

export async function deletePackage(id: number, title?: string): Promise<void> {
  if ((await getMode()) === "live") {
    await req(`packages.php?id=${id}`, { method: "DELETE" });
  } else {
    const db = loadDB();
    db.packages = db.packages.filter((p) => p.id !== id);
    saveDB(db);
    await delay(200);
  }
  logActivity("package", "Deleted package", title || `#${id}`);
}

/* ---------------- blogs ---------------- */

export async function fetchBlogs(includeUnpublished = false): Promise<Blog[]> {
  if ((await getMode()) === "live") {
    return req<Blog[]>(`blogs.php${includeUnpublished ? "?all=1" : ""}`);
  }
  const rows = loadDB().blogs;
  return includeUnpublished ? rows : rows.filter((b) => b.published);
}

export async function fetchBlogBySlug(slug: string): Promise<Blog | null> {
  if ((await getMode()) === "live") {
    try { return await req<Blog>(`blogs.php?slug=${encodeURIComponent(slug)}`); } catch { return null; }
  }
  return loadDB().blogs.find((b) => b.slug === slug) || null;
}

export async function saveBlog(data: Partial<Blog>): Promise<Blog> {
  if ((await getMode()) === "live") {
    const out = await req<Blog>("blogs.php", { method: data.id ? "PUT" : "POST", body: JSON.stringify(data) });
    logActivity("blog", data.id ? "Updated story" : "Published story", out.title);
    return out;
  }
  const db = loadDB();
  await delay(250);
  if (data.id) {
    const i = db.blogs.findIndex((b) => b.id === data.id);
    if (i === -1) throw new Error("Post not found.");
    db.blogs[i] = { ...db.blogs[i], ...data } as Blog;
    saveDB(db);
    logActivity("blog", "Updated story", db.blogs[i].title);
    return db.blogs[i];
  }
  const id = Math.max(0, ...db.blogs.map((b) => b.id)) + 1;
  const blog: Blog = {
    id,
    slug: data.slug || slugify(data.title || `post-${id}`),
    title: data.title || "Untitled post",
    category: data.category || "Trail Notes",
    excerpt: data.excerpt || "",
    content: data.content || "",
    image: data.image || IMG.food,
    author: data.author || "Paila Desk Team",
    published: data.published ?? true,
    readMins: data.readMins || Math.max(1, Math.round(((data.content || "").split(/\s+/).length) / 180)),
    createdAt: new Date().toISOString(),
  };
  db.blogs.unshift(blog);
  saveDB(db);
  logActivity("blog", "Published story", blog.title);
  return blog;
}

export async function deleteBlog(id: number, title?: string): Promise<void> {
  if ((await getMode()) === "live") {
    await req(`blogs.php?id=${id}`, { method: "DELETE" });
  } else {
    const db = loadDB();
    db.blogs = db.blogs.filter((b) => b.id !== id);
    saveDB(db);
    await delay(200);
  }
  logActivity("blog", "Deleted story", title || `#${id}`);
}

/* ---------------- bookings ---------------- */

export async function fetchBookings(): Promise<Booking[]> {
  if ((await getMode()) === "live") return req<Booking[]>("bookings.php");
  return loadDB().bookings;
}

export async function createBooking(input: Omit<Booking, "id" | "ref" | "status" | "createdAt">): Promise<Booking> {
  if ((await getMode()) === "live") {
    return req<Booking>("bookings.php", { method: "POST", body: JSON.stringify(input) });
  }
  const db = loadDB();
  await delay(400);
  const id = Math.max(0, ...db.bookings.map((b) => b.id)) + 1;
  const booking: Booking = {
    ...input,
    id,
    ref: `PN-${new Date().getFullYear()}-${1000 + id}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  db.bookings.unshift(booking);
  saveDB(db);
  return booking;
}

export async function updateBookingStatus(id: number, status: BookingStatus, ref?: string): Promise<void> {
  if ((await getMode()) === "live") {
    await req(`bookings.php?id=${id}`, { method: "PUT", body: JSON.stringify({ status }) });
  } else {
    const db = loadDB();
    db.bookings = db.bookings.map((b) => (b.id === id ? { ...b, status } : b));
    saveDB(db);
    await delay(200);
  }
  const label = status === "confirmed" ? "Confirmed booking" : status === "cancelled" ? "Cancelled booking" : "Reopened booking";
  logActivity("booking", label, ref || `#${id}`);
}

export async function deleteBooking(id: number, ref?: string): Promise<void> {
  if ((await getMode()) === "live") {
    await req(`bookings.php?id=${id}`, { method: "DELETE" });
  } else {
    const db = loadDB();
    db.bookings = db.bookings.filter((b) => b.id !== id);
    saveDB(db);
    await delay(200);
  }
  logActivity("booking", "Deleted booking", ref || `#${id}`);
}

/* ---------------- gallery ---------------- */

export async function fetchGallery(): Promise<GalleryPhoto[]> {
  if ((await getMode()) === "live") return req<GalleryPhoto[]>("gallery.php");
  return loadDB().gallery;
}

export async function saveGalleryPhoto(input: Partial<GalleryPhoto>): Promise<GalleryPhoto> {
  if ((await getMode()) === "live") {
    const out = await req<GalleryPhoto>("gallery.php", {
      method: input.id ? "PUT" : "POST",
      body: JSON.stringify(input),
    });
    logActivity("gallery", input.id ? "Updated gallery photo" : "Added gallery photo", out.caption || "photo");
    return out;
  }
  const db = loadDB();
  await delay(200);
  if (input.id) {
    const i = db.gallery.findIndex((g) => g.id === input.id);
    if (i === -1) throw new Error("Photo not found.");
    db.gallery[i] = { ...db.gallery[i], ...input } as GalleryPhoto;
    saveDB(db);
    logActivity("gallery", "Updated gallery photo", db.gallery[i].caption || "photo");
    return db.gallery[i];
  }
  const id = Math.max(0, ...db.gallery.map((g) => g.id)) + 1;
  const photo: GalleryPhoto = {
    id,
    src: input.src || "",
    caption: input.caption || "",
    tag: input.tag || "",
    createdAt: new Date().toISOString(),
  };
  db.gallery.unshift(photo);
  saveDB(db);
  logActivity("gallery", "Added gallery photo", photo.caption || "photo");
  return photo;
}

export async function deleteGalleryPhoto(id: number, caption?: string): Promise<void> {
  if ((await getMode()) === "live") {
    await req(`gallery.php?id=${id}`, { method: "DELETE" });
  } else {
    const db = loadDB();
    db.gallery = db.gallery.filter((g) => g.id !== id);
    saveDB(db);
    await delay(200);
  }
  logActivity("gallery", "Removed gallery photo", caption || `#${id}`);
}

/* ---------------- logo upload ---------------- */

export async function uploadLogo(file: File): Promise<string> {
  if ((await getMode()) === "live") {
    const token = getToken();
    const fd = new FormData();
    fd.append("file", file);
    let res: Response;
    try {
      res = await fetch(`${API_BASE}/upload.php`, {
        method: "POST",
        body: fd,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {
      throw new Error("Could not reach api/upload.php — check the file was uploaded into public_html/api/.");
    }
    const text = await res.text();
    let body: { url?: string; error?: string } = {};
    try { body = JSON.parse(text); } catch { /* server answered with HTML/plain text */ }
    if (res.ok && body.url) {
      logActivity("settings", "Uploaded brand file", file.name);
      return body.url;
    }
    if (body.error) throw new Error(body.error);
    /* Non-JSON answers are the usual cPanel culprits — name them so they're fixable. */
    if (res.status === 404) throw new Error("api/upload.php not found (404). Upload backend/api/upload.php into public_html/api/.");
    if (res.status === 401) throw new Error("Session rejected (401). Sign out of the CMS and sign in again, then retry.");
    if (res.status === 403) throw new Error("Server blocked the upload (403) — usually mod_security. Ask your host to whitelist the request, or upload the image via cPanel File Manager and paste its link instead.");
    if (res.status === 413) throw new Error("File is larger than the server allows (413). Raise upload_max_filesize / post_max_size in cPanel → MultiPHP INI Editor, or use a smaller image.");
    throw new Error(`Upload failed (HTTP ${res.status}). The server did not answer with JSON — check api/upload.php and your PHP error log.`);
  }
  await delay(300);
  return await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read the image file."));
    r.readAsDataURL(file);
  });
}
