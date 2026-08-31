import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons";
import type { IconName } from "./Icons";
import { useUI } from "../lib/ui";
import { pkgRegion, pkgCustom } from "../lib/data";
import type { Package, Blog } from "../lib/data";

/* ---------------- :: accent convention ---------------- */

export function accent(text: string, cls = "text-saffron"): React.ReactNode {
  if (!text) return null;
  const idx = text.indexOf("::");
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className={cls}>{text.slice(idx + 2)}</span>
    </>
  );
}

/* ---------------- scroll reveal ---------------- */

export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setInView(true);
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ---------------- count-up ---------------- */

export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        const start = performance.now();
        const dur = 1600;
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          setVal(Math.round(to * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => { obs.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{val.toLocaleString("en-US")}{suffix}</span>;
}

/* ---------------- section head ---------------- */

export function SectionHead({ kicker, title, desc, light = true }: { kicker: string; title: React.ReactNode; desc?: string; light?: boolean }) {
  return (
    <Reveal>
      <div className="max-w-2xl">
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-10 bg-saffron transition-all duration-500" />
          <p className="kicker">{kicker}</p>
        </div>
        <h2 className={`display text-3xl md:text-[2.6rem] leading-[1.06] ${light ? "text-snow" : "text-ink"}`}>{title}</h2>
        {desc && <p className={`mt-4 text-[15px] md:text-base leading-relaxed ${light ? "text-fog" : "text-mist"}`}>{desc}</p>}
      </div>
    </Reveal>
  );
}

/* ---------------- spinner ---------------- */

export function Spinner({ className = "w-5 h-5 text-saffron" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`spin ${className}`}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------- toast system ---------------- */

type ToastKind = "ok" | "err" | "info";
interface ToastMsg { id: number; kind: ToastKind; text: string }

let pushToast: ((t: ToastMsg) => void) | null = null;

export function toast(text: string, kind: ToastKind = "info") {
  pushToast?.({ id: Date.now() + Math.random(), kind, text });
}

export function Toaster() {
  const [items, setItems] = useState<ToastMsg[]>([]);
  useEffect(() => {
    pushToast = (t) => {
      setItems((cur) => [...cur.slice(-3), t]);
      setTimeout(() => setItems((cur) => cur.filter((x) => x.id !== t.id)), 4200);
    };
    return () => { pushToast = null; };
  }, []);
  return (
    <div className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 max-w-sm">
      {items.map((t) => (
        <div key={t.id}
          className={`toast-in flex items-start gap-3 px-4 py-3.5 rounded-md border shadow-xl shadow-ink/50 text-sm backdrop-blur-md ${
            t.kind === "ok" ? "bg-pine/95 border-sage/60 text-snow"
              : t.kind === "err" ? "bg-pine/95 border-flame/60 text-snow"
              : "bg-pine/95 border-line text-snow"
          }`}>
          <span className={`mt-0.5 shrink-0 ${t.kind === "ok" ? "text-[#7fc48f]" : t.kind === "err" ? "text-[#e88b76]" : "text-saffron"}`}>
            <Icon name={t.kind === "ok" ? "check" : t.kind === "err" ? "alert" : "info"} className="w-4 h-4" />
          </span>
          <p className="leading-snug">{t.text}</p>
          <button onClick={() => setItems((cur) => cur.filter((x) => x.id !== t.id))} className="ml-auto text-fog hover:text-snow transition-colors cursor-pointer" aria-label="Dismiss">
            <Icon name="x" className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ---------------- modal ---------------- */

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-8">
      <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm fade-in" onClick={onClose} />
      <div className={`relative pop-in w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto no-scrollbar bg-pine border border-line rounded-lg shadow-2xl shadow-ink/60`}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-pine/95 backdrop-blur border-b border-line">
          <h3 className="display text-xl text-snow">{title}</h3>
          <button onClick={onClose} className="p-1.5 text-fog hover:text-saffron transition-colors cursor-pointer" aria-label="Close">
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- confirm ---------------- */

export function Confirm({ open, onClose, onYes, title, body }: { open: boolean; onClose: () => void; onYes: () => void; title: string; body: string }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-mist leading-relaxed">{body}</p>
      <div className="flex justify-end gap-3 mt-6">
        <button onClick={onClose} className="btn-line py-2.5">Keep it</button>
        <button onClick={() => { onYes(); onClose(); }} className="btn-solid bg-flame text-snow hover:bg-flame/80 py-2.5">
          <Icon name="trash" className="w-4 h-4" /> Delete
        </button>
      </div>
    </Modal>
  );
}

/* ---------------- status pill ---------------- */

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, { cls: string; dot: string }> = {
    pending: { cls: "text-saffron border-saffron/50 bg-saffron/10", dot: "bg-saffron" },
    confirmed: { cls: "text-[#7fc48f] border-sage/60 bg-sage/10", dot: "bg-[#7fc48f]" },
    cancelled: { cls: "text-[#e88b76] border-flame/50 bg-flame/10", dot: "bg-flame" },
    published: { cls: "text-[#7fc48f] border-sage/60 bg-sage/10", dot: "bg-[#7fc48f]" },
    draft: { cls: "text-fog border-line bg-pine2", dot: "bg-fog" },
    active: { cls: "text-[#7fc48f] border-sage/60 bg-sage/10", dot: "bg-[#7fc48f]" },
    hidden: { cls: "text-fog border-line bg-pine2", dot: "bg-fog" },
  };
  const m = map[status] || map.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10px] uppercase tracking-[0.14em] font-bold ${m.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} /> {status}
    </span>
  );
}

/* ---------------- difficulty dots ---------------- */

export function DiffDots({ level }: { level: string }) {
  const n = ({ Easy: 1, Moderate: 2, Challenging: 3, Hard: 4 } as Record<string, number>)[level] ?? 2;
  const color = n <= 1 ? "bg-[#7fc48f]" : n === 2 ? "bg-saffron" : "bg-flame";
  return (
    <span className="inline-flex items-center gap-1" title={`Difficulty: ${level}`}>
      {[1, 2, 3, 4].map((k) => (
        <span key={k} className={`w-1.5 h-1.5 rounded-full transition-transform duration-300 ${k <= n ? color : "bg-line"}`} />
      ))}
    </span>
  );
}

/* ---------------- package card ---------------- */

export function PackageCard({ pkg, delay = 0 }: { pkg: Package; delay?: number }) {
  const { money } = useUI();
  const intl = pkgRegion(pkg) === "International";
  return (
    <Reveal delay={delay}>
      <Link to={`/packages/${pkg.slug}`} className="group block card-dark overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:border-saffron/60 hover:shadow-2xl hover:shadow-saffron/5">
        <div className="relative overflow-hidden aspect-[3/2.4] sheen">
          <img src={pkg.image} alt={pkg.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
          <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-saffron text-coal font-bold px-2.5 py-1 rounded">{pkg.category}</span>
            <span className={`font-mono text-[10px] uppercase tracking-[0.18em] text-coal font-bold px-2.5 py-1 rounded flex items-center gap-1 ${intl ? "bg-glacier" : "bg-sage"}`}>
              <Icon name={intl ? "globe" : "mountain"} className="w-3 h-3" /> {intl ? "Intl" : "NP"}
            </span>
            {pkgCustom(pkg) && (
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-flame text-coal font-bold px-2.5 py-1 rounded flex items-center gap-1">
                <Icon name="users" className="w-3 h-3" /> Custom
              </span>
            )}
          </div>
          {pkg.featured && (
            <span className="absolute top-3 right-3 font-mono text-[10px] uppercase tracking-[0.18em] bg-ink/70 text-saffron border border-saffron/50 px-2.5 py-1 rounded flex items-center gap-1.5">
              <Icon name="star" className="w-3 h-3" /> Featured
            </span>
          )}
          <div className="absolute bottom-3 left-3 right-3 flex items-center gap-4 font-mono text-[11px] text-snow/90">
            <span className="flex items-center gap-1.5"><Icon name="clock" className="w-3.5 h-3.5" /> {pkg.durationDays} days</span>
            {pkg.maxAltitude > 0 && (
              <span className="flex items-center gap-1.5"><Icon name="mountain" className="w-3.5 h-3.5" /> {pkg.maxAltitude.toLocaleString("en-US")} m</span>
            )}
            <span className="ml-auto flex items-center gap-1.5"><DiffDots level={pkg.difficulty} /> {pkg.difficulty}</span>
          </div>
        </div>
        <div className="p-5">
          <h3 className="display text-xl text-snow group-hover:text-saffron transition-colors duration-300">{pkg.title}</h3>
          <p className="mt-2 text-sm text-fog leading-relaxed line-clamp-2">{pkg.short}</p>
          <div className="mt-4 pt-4 border-t border-line/70 flex items-center justify-between">
            {pkg.onRequest ? (
              <p className="font-mono text-[11px] text-fog">
                Price <span className="display text-xl text-saffron ml-1 not-italic">On Request</span>
              </p>
            ) : (
              <p className="font-mono text-[11px] text-fog">
                From <span className="font-display font-bold text-xl text-saffron ml-1">{money(pkg.price)}</span> <span className="text-fog/70">/person</span>
              </p>
            )}
            <span className="flex items-center gap-1.5 text-saffron font-display font-semibold text-sm opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
              Details <Icon name="arrowRight" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

/* ---------------- blog card ---------------- */

export function BlogCard({ blog, delay = 0 }: { blog: Blog; delay?: number }) {
  return (
    <Reveal delay={delay}>
      <Link to={`/blogs/${blog.slug}`} className="group block card-dark overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:border-flame/60 hover:shadow-2xl hover:shadow-flame/5">
        <div className="relative overflow-hidden aspect-[16/10] sheen">
          <img src={blog.image} alt={blog.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
          <span className="absolute top-3 left-3 font-mono text-[10px] uppercase tracking-[0.18em] bg-flame text-coal font-bold px-2.5 py-1 rounded">{blog.category}</span>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-3 font-mono text-[11px] text-fog">
            <span className="flex items-center gap-1.5"><Icon name="calendar" className="w-3.5 h-3.5" /> {new Date(blog.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
            <span className="flex items-center gap-1.5"><Icon name="clock" className="w-3.5 h-3.5" /> {blog.readMins} min read</span>
          </div>
          <h3 className="display text-lg text-snow mt-3 group-hover:text-flame transition-colors duration-300 leading-snug">{blog.title}</h3>
          <p className="mt-2 text-sm text-fog leading-relaxed line-clamp-2">{blog.excerpt}</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-mist">
            <span className="w-7 h-7 rounded-full bg-pine2 border border-line flex items-center justify-center font-display font-bold text-[11px] text-flame">
              {blog.author.split(" ").map((w) => w[0]).join("").slice(0, 2)}
            </span>
            {blog.author}
          </p>
        </div>
      </Link>
    </Reveal>
  );
}

/* ---------------- page hero (theme-aware) ---------------- */

export function PageHero({ kicker, title, sub }: { kicker: string; title: React.ReactNode; sub?: string }) {
  return (
    <section className="relative pt-36 md:pt-44 pb-14 md:pb-16 overflow-hidden">
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--t-pine2) 0%, var(--t-ink) 70%)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(70% 55% at 78% 0%, color-mix(in srgb, var(--t-saffron) 16%, transparent) 0%, transparent 62%)" }} aria-hidden="true" />
      <div className="absolute inset-0" style={{ background: "radial-gradient(60% 45% at 8% 90%, color-mix(in srgb, var(--t-glacier) 10%, transparent) 0%, transparent 60%)" }} aria-hidden="true" />
      <div className="absolute inset-x-0 top-0" aria-hidden="true">
        <svg viewBox="0 0 1440 220" className="w-full h-[220px]" preserveAspectRatio="none">
          <path d="M0 220 260 60l140 96 210-140 190 130 170-90 200 120 270-116v260Z" style={{ fill: "var(--hero-ridge1)" }} opacity="0.6" />
          <path d="M0 220 340 120l200 80 260-150 300 160 340-120v230Z" style={{ fill: "var(--hero-ridge2)" }} opacity="0.4" />
        </svg>
      </div>
      <div className="container-x relative">
        <Reveal>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-10 bg-saffron" />
            <p className="kicker">{kicker}</p>
          </div>
          <h1 className="display text-4xl md:text-6xl leading-[1.02] max-w-3xl text-snow">{title}</h1>
          {sub && <p className="mt-5 text-base md:text-lg text-fog max-w-2xl leading-relaxed">{sub}</p>}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- generic stat chip ---------------- */

export function MetaChip({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <div className="group card-dark px-4 py-3.5 flex items-center gap-3 transition-all duration-300 hover:border-saffron/50 hover:-translate-y-0.5">
      <span className="w-9 h-9 shrink-0 rounded-md bg-pine2 border border-line flex items-center justify-center text-saffron transition-colors duration-300 group-hover:bg-saffron group-hover:text-coal group-hover:border-saffron">
        <Icon name={icon} className="w-4 h-4" />
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-fog">{label}</p>
        <p className="font-display font-semibold text-sm text-snow truncate">{value}</p>
      </div>
    </div>
  );
}
