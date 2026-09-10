import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSite } from "../App";
import { Icon } from "../components/Icons";
import type { IconName } from "../components/Icons";
import { PrayerFlags, Marquee } from "../components/Nav";
import { Reveal, SectionHead, CountUp, PackageCard, BlogCard, accent } from "../components/shared";
import {
  fetchBlogs, IMG, DEFAULT_SECTIONS, DEFAULT_FAQS, DEFAULT_TESTIMONIALS, DEFAULT_CTA,
  DEFAULT_HOME_HEADINGS, DEFAULT_MARQUEE_ITEMS, pkgCustom, resolveStampText, resolveLabels,
} from "../lib/data";
import type { Blog, Package, Faq, Testimonial, PageIntro, HomeHeadings } from "../lib/data";
import { usePageMeta } from "../lib/seo";

/* ---------------- hero slider ---------------- */

function HeroSlider({ packages }: { packages: Package[] }) {
  const { settings } = useSite();
  const L = resolveLabels(settings.labels);
  const slides = useMemo(() => packages.slice(0, 3), [packages]);
  const [i, setI] = useState(0);
  const navigate = useNavigate();

  const isStatic = settings.heroMode === "static";
  const staticSrc = settings.heroImage || slides[0]?.image || "";

  useEffect(() => {
    if (isStatic) return;
    const t = setInterval(() => setI((v) => (v + 1) % Math.max(1, slides.length)), 6000);
    return () => clearInterval(t);
  }, [slides.length, isStatic]);

  const titleLines = useMemo(() => {
    const words = (settings.heroTitle || "").split(" ");
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  }, [settings.heroTitle]);

  const slide = slides[i];

  return (
    <section className="relative min-h-[620px] md:min-h-[720px] flex items-end overflow-hidden">
      <div className="absolute inset-0">
        {isStatic ? (
          <div className="absolute inset-0">
            {staticSrc && <img src={staticSrc} alt="" className="w-full h-full object-cover kenburns" />}
          </div>
        ) : (
          slides.map((s, k) => (
            <div key={s.slug} className={`absolute inset-0 transition-opacity duration-[1200ms] ${k === i ? "opacity-100" : "opacity-0"}`}>
              <img src={s.image} alt="" className={`w-full h-full object-cover ${k === i ? "kenburns" : ""}`} />
            </div>
          ))
        )}
        {/* constant dark scrim — photos stay dark in both themes, so text over them must too */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b161d] via-[#0b161d]/65 to-[#0b161d]/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b161d]/85 via-transparent to-transparent" />
      </div>

      <PrayerFlags className="absolute top-0 inset-x-0 opacity-60 z-10" />

      <div className="container-x relative z-10 pb-36 md:pb-40 pt-40">
        <div className="max-w-3xl">
          <Reveal>
            <p className="kicker flex items-center gap-3" style={{ color: "#f35500" }}>
              <span className="w-2 h-2 rounded-full bg-saffron pulse-dot" /> {settings.heroKicker}
            </p>
          </Reveal>
          <h1 className="display text-5xl md:text-7xl leading-[0.98] text-[#f1f5f2] mt-5">
            <span className="hero-line"><span>{titleLines[0]}</span></span>
            <span className="hero-line"><span style={{ animationDelay: "0.15s" }} className="text-[#f35500]">{titleLines[1]}</span></span>
          </h1>
          <Reveal delay={300}>
            <p className="mt-6 text-base md:text-lg text-[#d5e0dc] leading-relaxed max-w-xl">{settings.heroSub}</p>
          </Reveal>
          <Reveal delay={450}>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/packages" className="btn-solid text-base px-7 py-4 group">
                {L.heroExploreBtn} <Icon name="arrowRight" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link to="/about" className="inline-flex items-center gap-2 border border-[#f1f5f2]/40 text-[#f1f5f2] font-display font-semibold rounded-md px-7 py-4 text-base transition-all duration-300 hover:border-[#f35500] hover:text-[#f35500] hover:-translate-y-0.5">{L.heroStoryBtn}</Link>
            </div>
          </Reveal>
        </div>
      </div>

      {!isStatic && slide && (
        <div className="absolute bottom-8 right-8 z-20 hidden md:flex flex-col items-end gap-3">
          <button
            onClick={() => navigate(`/packages/${slide.slug}`)}
            className="group flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#f1f5f2]/80 hover:text-[#f35500] transition-colors cursor-pointer"
          >
            <span className="max-w-[220px] truncate">{slide.title}</span>
            <Icon name="arrowUpRight" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
          <div className="flex gap-2">
            {slides.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`}
                className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${k === i ? "w-8 bg-[#f35500]" : "w-3 bg-[#f1f5f2]/30 hover:bg-[#f1f5f2]/60"}`} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- search widget ---------------- */

function SearchWidget({ packages }: { packages: Package[] }) {
  const navigate = useNavigate();
  const { settings } = useSite();
  const L = resolveLabels(settings.labels);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const categories = useMemo(() => ["All", ...Array.from(new Set(packages.map((p) => p.category)))], [packages]);
  const results = useMemo(() => {
    const n = q.trim().toLowerCase();
    return packages.filter((p) =>
      (cat === "All" || p.category === cat) &&
      (!n || [p.title, p.category, p.short, ...p.highlights].join(" ").toLowerCase().includes(n))
    ).slice(0, 4);
  }, [packages, q, cat]);

  return (
    <div className="relative z-20 card-dark rounded-lg p-5 md:p-6 shadow-2xl shadow-ink/70 -mt-28 md:-mt-32">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L.searchPlaceholder} className="input-dark pl-10" />
        </div>
        <div className="relative sm:w-56">
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="input-dark appearance-none pr-9 cursor-pointer">
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
        </div>
        <button onClick={() => navigate("/packages")} className="btn-solid justify-center sm:w-auto cursor-pointer">
          {L.searchFindBtn} <Icon name="arrowRight" className="w-4 h-4" />
        </button>
      </div>
      {q.trim() && (
        <div className="mt-4 grid sm:grid-cols-2 gap-2 fade-in">
          {results.length === 0 && <p className="text-sm text-fog">{L.searchEmpty}</p>}
          {results.map((p) => (
            <Link key={p.id} to={`/packages/${p.slug}`}
              className="group flex items-center gap-3 p-2 rounded-md border border-line/60 hover:border-saffron/60 hover:bg-pine2 transition-all duration-200">
              <img src={p.image} alt="" className="w-12 h-12 rounded object-cover" />
              <span className="min-w-0">
                <span className="display block text-sm text-snow group-hover:text-saffron transition-colors truncate">{p.title}</span>
                <span className="block font-mono text-[10px] text-fog uppercase tracking-wider">{p.category} · {p.durationDays}d</span>
              </span>
              <Icon name="arrowRight" className="w-4 h-4 ml-auto text-fog group-hover:text-saffron transition-all duration-200 group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- altitude ruler ---------------- */

function AltitudeRuler() {
  // constant colors — the ruler always sits on the dark hero photo
  const marks = [
    { m: 1400, label: "Kathmandu", color: "#8fb8c9" },
    { m: 3440, label: "Namche", color: "#c6d4d0" },
    { m: 5364, label: "EBC", color: "#f35500", key: true },
    { m: 8849, label: "Everest", color: "#c8452c" },
  ];
  const MAX = 9000;
  const y = (m: number) => 100 - (m / MAX) * 100;
  return (
    <div className="hidden xl:block absolute right-10 top-1/2 -translate-y-1/2 z-20 h-[420px] w-40 select-none" aria-hidden="true">
      <div className="absolute right-16 top-0 bottom-0 w-px bg-line" />
      <svg viewBox="0 0 40 400" className="absolute right-[60px] top-0 h-full w-10" preserveAspectRatio="none">
        <defs>
          <linearGradient id="airGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="var(--t-glacier)" stopOpacity="0.05" />
            <stop offset="0.55" stopColor="var(--t-saffron)" stopOpacity="0.12" />
            <stop offset="1" stopColor="var(--t-flame)" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <rect x="26" y="0" width="13" height="400" fill="url(#airGrad)" />
        {Array.from({ length: 37 }).map((_, k) => {
          const m = k * 250;
          const major = m % 1000 === 0;
          const mid = m % 500 === 0 && !major;
          const yy = (1 - m / MAX) * 400;
          return (
            <g key={k}>
              <line x1={major ? 24 : mid ? 28 : 32} x2="39" y1={yy} y2={yy}
                stroke={major ? "#f35500" : "#f1f5f2"} strokeWidth={major ? 1.6 : 1} opacity={major ? 1 : 0.35} />
              {major && m > 0 && (
                <text x="20" y={yy + 3} textAnchor="end" fontFamily="Spline Sans Mono, monospace" fontSize="8" fill="#c6d4d0" opacity="0.8">
                  {m / 1000}k
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {marks.map((mk, i) => (
        <div key={mk.label} className="absolute right-0 flex items-center gap-2 pop-in" style={{ top: `${y(mk.m)}%`, animationDelay: `${400 + i * 160}ms` }}>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#c6d4d0] whitespace-nowrap" title={`${mk.label} · ${mk.m.toLocaleString()} m`}>
            {mk.label} <span className="text-[#c6d4d0]/60">{mk.m.toLocaleString()}</span>
          </span>
          <span className="relative block w-2 h-2 rounded-full" style={{ background: mk.color }}>
            {mk.key && <span className="absolute inset-0 rounded-full pulse-dot" style={{ background: mk.color }} />}
          </span>
          <span className="block w-12 border-t border-dashed" style={{ borderColor: "rgba(241,245,242,0.35)" }} />
        </div>
      ))}
      <p className="absolute -bottom-8 right-0 font-mono text-[9px] uppercase tracking-[0.24em] text-[#c6d4d0]/70">Elevation scale</p>
    </div>
  );
}

/* ---------------- testimonials ---------------- */

function Testimonials({ quotes, heading }: { quotes: Testimonial[]; heading: PageIntro }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % quotes.length), 6500);
    return () => clearInterval(t);
  }, [quotes.length]);
  const t = quotes[i % quotes.length];
  if (!t) return null;
  return (
    <section className="relative bg-pine border-y border-line overflow-hidden">
      <PrayerFlags className="absolute top-0 inset-x-0 opacity-30" />
      <div className="container-x py-20 md:py-28 relative">
        <div className="grid lg:grid-cols-[0.9fr_1.4fr] gap-10 md:gap-16 items-start">
          <SectionHead kicker={heading.kicker} title={accent(heading.title)} desc={heading.sub} />
          <Reveal delay={150}>
            <div key={i} className="pop-in relative">
              <span className="display text-7xl text-saffron/30 leading-none select-none">“</span>
              <blockquote className="display text-xl md:text-2xl text-snow leading-snug -mt-6">{t.q}</blockquote>
              <div className="mt-6 flex items-center gap-4">
                <span className="w-11 h-11 rounded-full bg-pine2 border border-line flex items-center justify-center font-display font-bold text-saffron">
                  {t.n.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                </span>
                <div>
                  <p className="font-display font-bold text-snow">{t.n}</p>
                  <p className="font-mono text-[11px] text-fog uppercase tracking-[0.14em] mt-0.5">{t.c}</p>
                </div>
                <div className="ml-auto flex gap-1">
                  {Array.from({ length: t.r }).map((_, k) => <Icon key={k} name="star" className="w-4 h-4 text-saffron" />)}
                </div>
              </div>
              <div className="mt-7 flex items-center gap-3">
                <button onClick={() => setI((i - 1 + quotes.length) % quotes.length)} aria-label="Previous testimonial"
                  className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer">
                  <Icon name="chevronLeft" className="w-4 h-4" />
                </button>
                <button onClick={() => setI((i + 1) % quotes.length)} aria-label="Next testimonial"
                  className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer">
                  <Icon name="chevronRight" className="w-4 h-4" />
                </button>
                <div className="flex gap-1.5 ml-2">
                  {quotes.map((_, k) => (
                    <button key={k} onClick={() => setI(k)} aria-label={`Quote ${k + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${k === i % quotes.length ? "w-6 bg-saffron" : "w-2 bg-line hover:bg-fog"}`} />
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */

function FaqSection({ faqs, heading }: { faqs: Faq[]; heading: PageIntro }) {
  const [open, setOpen] = useState(0);
  const { settings } = useSite();
  const L = resolveLabels(settings.labels);
  return (
    <section className="py-20 md:py-28">
      <div className="container-x grid lg:grid-cols-[0.9fr_1.3fr] gap-10 md:gap-16 items-start">
        <div>
          <SectionHead kicker={heading.kicker} title={accent(heading.title)} desc={heading.sub} />
          <Reveal delay={150}>
            <Link to="/contact" className="btn-line group mt-8">
              {L.askAnythingBtn}
              <Icon name="arrowRight" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <Reveal key={i} delay={i * 70}>
              <div className={`card-dark overflow-hidden transition-colors duration-300 ${open === i ? "border-saffron/50" : ""}`}>
                <button onClick={() => setOpen(open === i ? -1 : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer group">
                  <span className={`display text-[15px] md:text-base transition-colors ${open === i ? "text-saffron" : "text-snow group-hover:text-saffron"}`}>{f.q}</span>
                  <span className={`w-8 h-8 shrink-0 rounded-md border flex items-center justify-center transition-all duration-300 ${open === i ? "border-saffron text-saffron rotate-45" : "border-line text-fog group-hover:text-saffron"}`}>
                    <Icon name="plus" className="w-4 h-4" />
                  </span>
                </button>
                <div className={`grid transition-all duration-500 ${open === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm text-fog leading-relaxed">{f.a}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={faqs.length * 70}>
            <p className="font-mono text-[11px] text-fog/80 pt-2 pl-1">
              Can't find it? WhatsApp <span className="text-saffron">{settings.phone}</span> — a human answers.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------- why paila (editorial spread) ---------------- */

function WhyPaila() {
  const { settings } = useSite();
  const L = resolveLabels(settings.labels);
  const whyHead: PageIntro = {
    ...DEFAULT_HOME_HEADINGS.whyUs,
    ...((settings.homeHeadings || {}).whyUs || {}),
  };
  const points = settings.whyPoints || [];
  const stats = [
    { n: settings.years, s: "+", l: L.statYears },
    { n: settings.trekkers, s: "+", l: L.statTravellers },
    { n: settings.routes, s: "", l: L.statRoutes },
    { n: settings.successRate, s: "%", l: L.statSuccess },
  ];
  const estYear = new Date().getFullYear() - (settings.years || 12);
  const emblem = settings.stampLogo || settings.logoUrl || "";
  return (
    <section className="relative py-20 md:py-28 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_85%_15%,color-mix(in_srgb,var(--t-saffron)_9%,transparent),transparent_60%)]" aria-hidden="true" />
      <p className="absolute right-0 top-6 font-display font-bold text-[26vw] md:text-[15rem] leading-none text-outline select-none pointer-events-none" aria-hidden="true">
        पाइला
      </p>
      <div className="container-x relative grid lg:grid-cols-[1.25fr_0.9fr] gap-14 lg:gap-20 items-start">
        <div>
          <SectionHead kicker={whyHead.kicker} title={accent(whyHead.title)} desc={whyHead.sub} />
          <div className="mt-12 space-y-2">
            {points.map((p, i) => (
              <Reveal key={i} delay={i * 110}>
                <div className="group relative grid grid-cols-[64px_56px_1fr] md:grid-cols-[84px_64px_1fr] items-start gap-4 py-5 border-b border-line/70 overflow-hidden">
                  <span className="absolute inset-x-0 bottom-0 h-px bg-saffron scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-700" />
                  <span className="display text-4xl md:text-5xl text-line group-hover:text-saffron/80 transition-colors duration-500 leading-none pt-1">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="w-12 h-12 md:w-14 md:h-14 rounded-md bg-pine2 border border-line flex items-center justify-center text-saffron group-hover:bg-saffron group-hover:text-coal group-hover:border-saffron group-hover:-rotate-6 transition-all duration-500 mt-1">
                    <Icon name={(p.icon || "shield") as IconName} className="w-5 h-5 md:w-6 md:h-6" />
                  </span>
                  <span>
                    <span className="display block text-xl md:text-2xl text-snow group-hover:text-saffron transition-colors duration-300">{p.title}</span>
                    <span className="block mt-1.5 text-sm text-fog leading-relaxed max-w-lg">{p.desc}</span>
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="lg:sticky lg:top-32">
          <Reveal delay={200}>
            <div className="flex flex-col items-center text-center">
              <div className="relative w-52 h-52 md:w-60 md:h-60">
                <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full spin-slow">
                  <defs>
                    <path id="stampCircle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
                  </defs>
                  <circle cx="100" cy="100" r="92" fill="none" stroke="var(--t-line)" strokeWidth="1.5" />
                  <circle cx="100" cy="100" r="62" fill="none" stroke="var(--t-saffron)" strokeWidth="1" strokeDasharray="3 4" opacity="0.8" />
                  <text fontFamily="Spline Sans Mono, monospace" fontSize="11.5" letterSpacing="2.5" fill="var(--t-fog)">
                    <textPath href="#stampCircle">
                      {resolveStampText(settings) + " "}
                    </textPath>
                  </text>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  {emblem ? (
                    <img src={emblem} alt="" className="w-24 h-24 object-contain rounded-full" />
                  ) : (
                    <svg viewBox="0 0 64 64" className="w-24 h-24">
                      <path d="M8 50 26 18l10 17 8-12 12 27Z" fill="none" stroke="var(--t-saffron)" strokeWidth="2.5" strokeLinejoin="round" />
                      <circle cx="46" cy="16" r="6" fill="var(--t-saffron)" />
                    </svg>
                  )}
                </div>
              </div>
              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.24em] text-fog">{settings.license}</p>
              <p className="mt-2 font-mono text-[11px] tracking-[0.2em] text-saffron uppercase">{settings.tagline}</p>
            </div>
          </Reveal>
          <div className="mt-12 space-y-6">
            {stats.map((st, i) => (
              <Reveal key={st.l} delay={i * 100}>
                <div className="group flex items-end justify-between gap-4 border-b border-line/70 pb-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-fog text-right order-first self-center">{st.l}</span>
                  <span className="display text-4xl md:text-5xl text-snow group-hover:text-saffron transition-colors duration-300 tabular-nums">
                    <CountUp to={st.n} suffix={st.s} />
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 inset-x-0" aria-hidden="true">
        <svg viewBox="0 0 1440 90" className="w-full h-[90px]" preserveAspectRatio="none">
          <path d="M0 90 300 30l220 40 260-55 300 50 360-35v60Z" fill="var(--t-pine)" opacity="0.5" />
        </svg>
      </div>
    </section>
  );
}

/* ---------------- home ---------------- */

export default function Home() {
  const { settings, packages, loading } = useSite();
  const sec = { ...DEFAULT_SECTIONS, ...(settings.sections || {}) };
  const L = resolveLabels(settings.labels);
  usePageMeta({
    title: "Trekking, Tours & Safaris in Nepal",
    description: settings.heroSub || undefined,
    path: "",
  });
  const [blogs, setBlogs] = useState<Blog[]>([]);
  useEffect(() => { fetchBlogs().then((b) => setBlogs(b)).catch(() => setBlogs([])); }, []);

  const heroPackages = useMemo(() => packages.filter((p) => p.active), [packages]);
  const featured = useMemo(() => heroPackages.filter((p) => p.featured).slice(0, 3), [heroPackages]);
  const programs = useMemo(() => heroPackages.filter(pkgCustom), [heroPackages]);
  const cta = { ...DEFAULT_CTA, ...(settings.cta || {}) };
  const headings = (settings.homeHeadings || {}) as Partial<HomeHeadings>;
  const H = (key: keyof HomeHeadings): PageIntro => ({
    ...DEFAULT_HOME_HEADINGS[key],
    ...(headings[key] || {}),
  });
  const marqueeItems = settings.marqueeItems && settings.marqueeItems.length ? settings.marqueeItems : DEFAULT_MARQUEE_ITEMS;
  const faqs = settings.faqs && settings.faqs.length ? settings.faqs : DEFAULT_FAQS;
  const quotes = settings.testimonials && settings.testimonials.length ? settings.testimonials : DEFAULT_TESTIMONIALS;

  return (
    <div className="relative">
      <div className="relative">
        <HeroSlider packages={heroPackages} />
        <AltitudeRuler />
        <div className="container-x relative z-20">
          {sec.searchWidget && <SearchWidget packages={heroPackages} />}
        </div>
      </div>

      {sec.marquee && <Marquee items={marqueeItems} />}

      {/* featured */}
      {sec.featured && (
        <section className="py-20 md:py-28">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
              <SectionHead kicker={H("featured").kicker} title={accent(H("featured").title)} desc={H("featured").sub} />
              <Reveal delay={150}>
                <Link to="/packages" className="btn-line group">
                  {L.allPackagesBtn.replace("{count}", String(heroPackages.length))}
                  <Icon name="arrowRight" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2].map((k) => <div key={k} className="card-dark aspect-[3/3.4] shimmer" />)}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featured.map((p, i) => <PackageCard key={p.id} pkg={p} delay={i * 120} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* customized programs */}
      {sec.programs && programs.length > 0 && (
        <section className="relative py-20 md:py-28 overflow-hidden bg-pine/50 border-y border-line/60">
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_0%,color-mix(in_srgb,var(--t-flame)_8%,transparent),transparent_60%)]" aria-hidden="true" />
          <div className="container-x relative">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
              <SectionHead kicker={H("programs").kicker} title={accent(H("programs").title, "text-flame")} desc={H("programs").sub} />
              <Reveal delay={150}>
                <Link to="/packages?view=custom" className="btn-line group border-flame/50 hover:border-flame hover:text-flame">
                  {L.customQuoteBtn}
                  <Icon name="arrowRight" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {programs.slice(0, 2).map((p, i) => (
                <Reveal key={p.id} delay={i * 140}>
                  <Link to={`/packages/${p.slug}`} className="group block card-dark overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:border-flame/60 hover:shadow-2xl hover:shadow-flame/10">
                    <div className="relative overflow-hidden aspect-[16/8] sheen">
                      <img src={p.image} alt={p.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                      <span className="absolute top-3 left-3 font-mono text-[10px] uppercase tracking-[0.18em] bg-flame text-coal font-bold px-2.5 py-1 rounded flex items-center gap-1.5">
                        <Icon name="users" className="w-3 h-3" /> {p.category}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="display text-2xl text-snow group-hover:text-flame transition-colors duration-300">{p.title}</h3>
                      <p className="mt-2 text-sm text-fog leading-relaxed line-clamp-2">{p.short}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-[11px] text-fog">
                        <span className="flex items-center gap-1.5"><Icon name="clock" className="w-3.5 h-3.5" /> {p.durationDays} days</span>
                        <span className="flex items-center gap-1.5"><Icon name="users" className="w-3.5 h-3.5" /> up to {p.groupSize}</span>
                        <span className="ml-auto flex items-center gap-1.5 text-flame font-display font-semibold text-sm opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                          Explore <Icon name="arrowRight" className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* why paila */}
      {sec.whyUs && <WhyPaila />}

      {sec.testimonials && <Testimonials heading={H("testimonials")} quotes={quotes} />}

      {/* FAQ */}
      {sec.faq && <FaqSection heading={H("faq")} faqs={faqs} />}

      {/* blogs */}
      {sec.homeBlogs && (
        <section className="relative py-20 md:py-28 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_12%_10%,color-mix(in_srgb,var(--t-flame)_8%,transparent),transparent_60%)]" aria-hidden="true" />
          <div className="container-x relative">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
              <SectionHead kicker={H("homeBlogs").kicker} title={accent(H("homeBlogs").title, "text-flame")} desc={H("homeBlogs").sub} />
              <Reveal delay={150}>
                <Link to="/blogs" className="btn-line group border-flame/50">
                  All stories
                  <Icon name="arrowRight" className="w-4 h-4 text-flame transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>
            {blogs.length === 0 ? (
              <div className="grid md:grid-cols-3 gap-6">
                {[0, 1, 2].map((k) => <div key={k} className="card-dark aspect-[4/5] shimmer" />)}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {blogs.slice(0, 3).map((b, i) => <BlogCard key={b.id} blog={b} delay={i * 120} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* CTA band */}
      {sec.cta && (
        <section className="relative bg-saffron text-coal overflow-hidden">
          <PrayerFlags className="absolute bottom-0 inset-x-0 opacity-20 rotate-180" />
          <Icon name="mountain" className="absolute -right-10 -bottom-16 w-[340px] h-[340px] text-coal/10" strokeWidth={0.8} />
          <div className="container-x py-12 md:py-14 relative">
            <Reveal>
              <h2 className="display text-2xl md:text-4xl leading-[1.08] max-w-3xl">
                {accent(cta.title, "italic font-medium")}
              </h2>
              {cta.sub && <p className="mt-4 max-w-xl text-base md:text-lg leading-relaxed text-coal/80">{cta.sub}</p>}
            </Reveal>
            <Reveal delay={150}>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/contact" className="inline-flex items-center justify-center gap-2 bg-[#0b161d] text-[#f1f5f2] font-display font-bold rounded-md px-6 py-4 hover:bg-[#0b161d]/80 transition-colors duration-300 hover:-translate-y-0.5">
                  <Icon name="send" className="w-4 h-4" /> Start planning — free consult
                </Link>
                <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 border-2 border-coal/70 font-display font-bold rounded-md px-6 py-4 hover:bg-coal hover:text-saffron transition-all duration-300">
                  <Icon name="whatsapp" className="w-5 h-5" /> WhatsApp the desk
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  );
}
