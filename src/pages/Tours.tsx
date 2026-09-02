import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useSite } from "../App";
import { useUI } from "../lib/ui";
import { Icon } from "../components/Icons";
import type { IconName } from "../components/Icons";
import { PackageCard, PageHero, Reveal, DiffDots, Spinner, accent, toast } from "../components/shared";
import { fetchPackageBySlug, createBooking, slugify, fmtDate, DEFAULT_INTROS, pkgRegion, pkgCustom } from "../lib/data";
import type { Package } from "../lib/data";
import { usePageMeta, tourLd, breadcrumbLd } from "../lib/seo";

/* ================= PACKAGES LIST ================= */

type View = "All" | "Domestic" | "International" | "Custom";

const viewFromParam = (raw: string | null): View => {
  const v = (raw || "").toLowerCase();
  if (v === "domestic") return "Domestic";
  if (v === "international") return "International";
  if (v === "custom") return "Custom";
  return "All";
};

const VIEW_TABS: { id: View; label: string; hint: string; icon: IconName }[] = [
  { id: "All", label: "All routes", hint: "Every trail we run", icon: "compass" },
  { id: "Domestic", label: "Domestic", hint: "Within Nepal", icon: "mountain" },
  { id: "International", label: "International", hint: "Outbound tours", icon: "globe" },
  { id: "Custom", label: "Custom Packages", hint: "Groups, schools & corporate", icon: "users" },
];

const VIEW_ACTIVE: Record<View, string> = {
  All: "bg-saffron border-saffron",
  Domestic: "bg-sage border-sage",
  International: "bg-glacier border-glacier",
  Custom: "bg-flame border-flame",
};

const matchView = (p: Package, v: View) =>
  v === "All" ? true : v === "Custom" ? pkgCustom(p) : pkgRegion(p) === v;

export function PackagesPage() {
  const { packages, settings } = useSite();
  const [params] = useSearchParams();
  usePageMeta({
    title: "Tour Packages & Trekking Itineraries",
    description: "Browse every Paila Nepal route — Everest, Annapurna, Langtang, Mustang treks, safaris and custom group programs with prices, durations and fixed departures.",
    path: "packages",
  });
  const [view, setView] = useState<View>(() => viewFromParam(params.get("view") ?? params.get("region")));
  const [cat, setCat] = useState(params.get("category") || "All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    setView(viewFromParam(params.get("view") ?? params.get("region")));
    const c = params.get("category");
    if (c) setCat(c);
  }, [params]);

  const live = useMemo(() => packages.filter((p) => p.active), [packages]);
  const viewCounts = useMemo(() => ({
    All: live.length,
    Domestic: live.filter((p) => pkgRegion(p) === "Domestic").length,
    International: live.filter((p) => pkgRegion(p) === "International").length,
    Custom: live.filter(pkgCustom).length,
  }), [live]);
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(live.filter((p) => matchView(p, view)).map((p) => p.category)))],
    [live, view]
  );

  const filtered = useMemo(() => {
    let rows = live.filter((p) => matchView(p, view));
    if (cat !== "All") rows = rows.filter((p) => p.category === cat);
    const n = q.trim().toLowerCase();
    if (n) rows = rows.filter((p) => [p.title, p.category, p.short, ...p.highlights].join(" ").toLowerCase().includes(n));
    if (sort === "price") rows = [...rows].sort((a, b) => a.price - b.price);
    if (sort === "duration") rows = [...rows].sort((a, b) => a.durationDays - b.durationDays);
    if (sort === "featured") rows = [...rows].sort((a, b) => Number(b.featured) - Number(a.featured));
    return rows;
  }, [live, view, cat, q, sort]);

  const intro = { ...DEFAULT_INTROS.packages, ...(settings.pageIntros?.packages || {}) };

  return (
    <div className="pb-24">
      <PageHero kicker={intro.kicker} title={accent(intro.title)} sub={intro.sub} />
      <div className="container-x">
        {/* browse switch */}
        <Reveal>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-8">
            {VIEW_TABS.map((t) => {
              const active = view === t.id;
              return (
                <button key={t.id} onClick={() => { setView(t.id); setCat("All"); }} aria-pressed={active}
                  className={`group relative overflow-hidden rounded-lg border px-5 py-4 text-left transition-all duration-300 cursor-pointer ${active ? `${VIEW_ACTIVE[t.id]} shadow-lg -translate-y-0.5` : "border-line bg-pine text-snow hover:border-saffron/60 hover:-translate-y-0.5"}`}>
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon name={t.icon} className={`w-6 h-6 shrink-0 ${active ? "text-coal" : t.id === "Custom" ? "text-flame" : "text-saffron"}`} />
                      <span className="min-w-0">
                        <span className={`display block text-lg leading-tight truncate ${active ? "text-coal" : ""}`}>{t.label}</span>
                        <span className={`block font-mono text-[10px] uppercase tracking-[0.18em] mt-0.5 truncate ${active ? "text-coal/70" : "text-fog"}`}>{t.hint}</span>
                      </span>
                    </span>
                    <span className={`display text-2xl tabular-nums ${active ? "text-coal/80" : "text-fog group-hover:text-saffron"} transition-colors`}>
                      {viewCounts[t.id]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* filters */}
        <Reveal>
          <div className="flex flex-wrap items-center gap-3 mb-10">
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c} onClick={() => setCat(c)}
                  className={`px-3.5 py-2 rounded-md font-mono text-[11px] uppercase tracking-[0.14em] border transition-all duration-300 cursor-pointer ${cat === c ? "bg-saffron text-coal border-saffron font-bold" : "border-line text-fog hover:border-saffron hover:text-saffron"}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[200px] max-w-xs ml-auto">
              <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search trails…" className="input-dark pl-10" />
            </div>
            <div className="relative">
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-dark appearance-none pr-9 cursor-pointer w-44">
                <option value="featured">Featured first</option>
                <option value="price">Price · low → high</option>
                <option value="duration">Duration · short → long</option>
              </select>
              <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
            </div>
          </div>
        </Reveal>

        {filtered.length === 0 ? (
          <div className="card-dark flex flex-col items-center text-center py-20 px-6">
            <Icon name="compass" className="w-12 h-12 text-fog mb-4" />
            <h3 className="display text-2xl text-snow">No trails match that combination.</h3>
            <p className="mt-2 text-sm text-fog">Loosen the filters — or tell us what you're dreaming of and we'll draw the map.</p>
            <Link to="/contact" className="btn-solid mt-6">Ask the desk</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p, i) => <PackageCard key={p.id} pkg={p} delay={(i % 3) * 100} />)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= PACKAGE DETAIL ================= */

function BookingPanel({ pkg }: { pkg: Package }) {
  const { money } = useUI();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [date, setDate] = useState("");
  const [pax, setPax] = useState(2);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState("");

  const today = new Date().toISOString().slice(0, 10);
  const total = pkg.onRequest ? 0 : pkg.price * pax;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !date) { setErr("Name, email and a travel date are required."); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setErr("Please enter a valid email address."); return; }
    setErr(""); setBusy(true);
    try {
      const b = await createBooking({
        packageId: pkg.id, packageTitle: pkg.title, name: name.trim(), email: email.trim(),
        phone: phone.trim(), country: country.trim(), travelDate: date, travelers: pax,
        total, notes: notes.trim(), type: "booking",
      });
      setDone(b.ref);
      toast("Booking received — the desk will confirm within one working day.", "ok");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Couldn't send the booking. Please WhatsApp us instead.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="card-dark p-7 pop-in">
        <span className="w-14 h-14 rounded-full bg-sage/15 border border-sage/50 flex items-center justify-center text-ok">
          <Icon name="check" className="w-7 h-7" />
        </span>
        <h3 className="display text-2xl text-snow mt-5">Booking received!</h3>
        <p className="mt-2 text-sm text-fog leading-relaxed">
          Reference <span className="font-mono text-saffron font-bold">{done}</span>. Our Chabahil desk will email
          <span className="text-mist"> {email}</span> within one working day with a full quote and payment link.
        </p>
        <button onClick={() => { setDone(null); setName(""); setEmail(""); setPhone(""); setCountry(""); setDate(""); setNotes(""); }} className="btn-line mt-6">
          Book another trip
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-dark p-6 md:p-7">
      <h3 className="display text-xl text-snow">Book this trip</h3>
      <p className="mt-1 text-xs text-fog">No payment now — we confirm availability first.</p>

      {pkg.departures && pkg.departures.length > 0 && (
        <div className="mt-5">
          <p className="label-dark">Fixed group departures</p>
          <div className="flex flex-wrap gap-2">
            {pkg.departures.map((d) => (
              <button type="button" key={d.date} onClick={() => setDate(d.date)}
                className={`px-3 py-2 rounded-md border font-mono text-[11px] transition-all duration-200 cursor-pointer ${date === d.date ? "bg-saffron text-coal border-saffron font-bold" : "border-line text-fog hover:border-saffron hover:text-saffron"}`}>
                {fmtDate(d.date)}
                <span className={`block text-[9px] mt-0.5 ${date === d.date ? "text-coal/70" : "text-fog/70"}`}>{d.seats} seats left</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4 mt-5">
        <label className="block"><span className="label-dark">Full name *</span>
          <input className="input-dark" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Amelia Hart" /></label>
        <label className="block"><span className="label-dark">Email *</span>
          <input className="input-dark" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label className="block"><span className="label-dark">Phone / WhatsApp</span>
          <input className="input-dark" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+977 …" /></label>
        <label className="block"><span className="label-dark">Country</span>
          <input className="input-dark" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Where are you flying from?" /></label>
        <label className="block"><span className="label-dark">Travel date *</span>
          <input className="input-dark" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="block"><span className="label-dark">Travellers</span>
          <div className="input-dark flex items-center justify-between py-2">
            <button type="button" onClick={() => setPax(Math.max(1, pax - 1))} className="w-8 h-8 rounded-md border border-line text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer">−</button>
            <span className="display text-lg text-snow tabular-nums">{pax}</span>
            <button type="button" onClick={() => setPax(Math.min(pkg.groupSize, pax + 1))} className="w-8 h-8 rounded-md border border-line text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer">+</button>
          </div>
        </label>
        <label className="block sm:col-span-2"><span className="label-dark">Notes for the desk</span>
          <textarea rows={3} className="input-dark resize-none" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Fitness level, dietary needs, add-on side trips…" /></label>
      </div>

      <div className="mt-5 p-4 rounded-md bg-pine2 border border-line flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fog">{pkg.onRequest ? "Your quote" : "Estimated total"}</span>
        <span className="display text-2xl text-snow">{pkg.onRequest ? "On Request" : money(total)}</span>
      </div>

      {err && (
        <p className="mt-4 flex items-start gap-2 text-sm text-[#e88b76] bg-flame/10 border border-flame/40 rounded-md px-3 py-2.5">
          <Icon name="alert" className="w-4 h-4 shrink-0 mt-0.5" /> {err}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn-solid w-full justify-center mt-5 py-4 text-base disabled:opacity-60 disabled:cursor-wait">
        {busy ? <><Spinner className="w-4 h-4" /> Sending…</> : <><Icon name="send" className="w-4 h-4" /> Request booking</>}
      </button>
    </form>
  );
}

export function PackageDetailPage() {
  const { slug } = useParams();
  const [pkg, setPkg] = useState<Package | null | undefined>(undefined);
  const [openDay, setOpenDay] = useState(0);
  const [lightbox, setLightbox] = useState(-1);

  useEffect(() => {
    let live = true;
    setPkg(undefined);
    fetchPackageBySlug(slug || "").then((p) => { if (live) setPkg(p); });
    return () => { live = false; };
  }, [slug]);

  usePageMeta({
    title: pkg?.title,
    description: pkg?.short || undefined,
    path: pkg ? `packages/${pkg.slug}` : "packages",
    image: pkg?.image,
    type: "product",
    jsonLd: pkg
      ? [
          ...tourLd(pkg),
          breadcrumbLd([
            { name: "Home", path: "" },
            { name: "Packages", path: "packages" },
            { name: pkg.title, path: `packages/${pkg.slug}` },
          ]),
        ]
      : undefined,
  });

  if (pkg === undefined) {
    return <div className="min-h-[70vh] flex items-center justify-center"><Spinner className="w-9 h-9 text-saffron" /></div>;
  }
  if (pkg === null) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <Icon name="compass" className="w-12 h-12 text-fog mb-4" />
        <h1 className="display text-3xl text-snow">That trail isn't on our map.</h1>
        <Link to="/packages" className="btn-solid mt-6">All packages</Link>
      </div>
    );
  }

  const intl = pkgRegion(pkg) === "International";
  const gallery = pkg.gallery && pkg.gallery.length ? pkg.gallery : [pkg.image];
  const stats: { icon: IconName; l: string; v: string }[] = [
    { icon: intl ? "globe" : "mountain", l: "Region", v: intl ? "International tour" : "Domestic · Nepal" },
    { icon: "clock", l: "Duration", v: `${pkg.durationDays} days` },
    ...(pkg.maxAltitude > 0 ? [{ icon: "mountain" as IconName, l: "Max altitude", v: `${pkg.maxAltitude.toLocaleString("en-US")} m` }] : []),
    { icon: "users", l: "Group size", v: `max ${pkg.groupSize}` },
    { icon: "star", l: "Rating", v: `${pkg.rating.toFixed(1)} (${pkg.reviews})` },
  ];

  return (
    <div className="pb-24">
      {/* hero */}
      <section className="relative pt-32 md:pt-40 pb-14 overflow-hidden">
        <div className="absolute inset-0">
          <img src={pkg.image} alt="" className="w-full h-full object-cover kenburns" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b161d] via-[#0b161d]/70 to-[#0b161d]/40" />
        </div>
        <PrayerFlagsMini />
        <div className="container-x relative">
          <Reveal>
            <Link to="/packages" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#f1f5f2]/70 hover:text-[#f35500] transition-colors">
              <Icon name="chevronLeft" className="w-4 h-4" /> All packages
            </Link>
            <div className="flex flex-wrap items-center gap-2 mt-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-saffron text-coal font-bold px-2.5 py-1 rounded">{pkg.category}</span>
              {intl ? (
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-glacier text-coal font-bold px-2.5 py-1 rounded flex items-center gap-1"><Icon name="globe" className="w-3 h-3" /> International</span>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-sage text-coal font-bold px-2.5 py-1 rounded flex items-center gap-1"><Icon name="mountain" className="w-3 h-3" /> Domestic</span>
              )}
              {pkgCustom(pkg) && (
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-flame text-coal font-bold px-2.5 py-1 rounded flex items-center gap-1"><Icon name="users" className="w-3 h-3" /> Custom group</span>
              )}
            </div>
            <h1 className="display text-4xl md:text-6xl leading-[1.02] text-[#f1f5f2] mt-4 max-w-3xl">{pkg.title}</h1>
            <p className="mt-4 text-base md:text-lg text-[#d5e0dc] max-w-2xl leading-relaxed">{pkg.short}</p>
            <div className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
              {stats.map((s) => (
                <span key={s.l} className="flex items-center gap-2.5">
                  <Icon name={s.icon} className="w-4.5 h-4.5 text-[#f35500]" />
                  <span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-[#c6d4d0]/70">{s.l}</span>
                    <span className="block font-display font-bold text-[#f1f5f2] text-sm">{s.v}</span>
                  </span>
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <div className="container-x grid lg:grid-cols-[1.5fr_1fr] gap-10 items-start mt-4">
        <div className="space-y-12 min-w-0">
          {/* 01 — details */}
          <Reveal>
            <SectionTitle n="01" label="The Journey" />
            <p className="text-[15px] md:text-base text-mist leading-[1.85]">{pkg.description || pkg.short}</p>
          </Reveal>

          {/* 02 — highlights */}
          <Reveal>
            <SectionTitle n="02" label="Highlights" />
            {pkg.highlights.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {pkg.highlights.map((h) => (
                  <span key={h} className="group flex items-center gap-2 px-3.5 py-2 rounded-md bg-pine border border-line text-sm text-mist hover:border-saffron/60 hover:text-snow hover:-translate-y-0.5 transition-all duration-300">
                    <Icon name="flag" className="w-3.5 h-3.5 text-saffron transition-transform duration-300 group-hover:-rotate-12" /> {h}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-fog italic">Ask the desk — we'll tell you the three moments this route is worth booking for.</p>
            )}
          </Reveal>

          {/* 03 — day by day itinerary */}
          <Reveal>
            <SectionTitle n="03" label="Day by day" />
            <div className="mt-6 space-y-2.5">
              {pkg.itinerary.map((d, i) => {
                const open = openDay === i;
                return (
                  <div key={i} className={`card-dark overflow-hidden transition-colors duration-300 ${open ? "border-saffron/60" : ""}`}>
                    <button onClick={() => setOpenDay(open ? -1 : i)} className="group w-full flex items-center gap-4 px-5 py-4 text-left cursor-pointer">
                      <span className={`shrink-0 w-12 h-12 rounded-md border font-mono text-xs flex flex-col items-center justify-center leading-none transition-colors ${open ? "bg-saffron border-saffron text-coal" : "border-line text-fog group-hover:border-saffron group-hover:text-saffron"}`}>
                        <span className="text-[8px] uppercase tracking-widest">Day</span>
                        <span className="text-sm font-bold mt-0.5">{d.day}</span>
                      </span>
                      <span className={`flex-1 display text-[15px] md:text-base transition-colors ${open ? "text-saffron" : "text-snow group-hover:text-saffron"}`}>{d.title}</span>
                      <Icon name="chevronDown" className={`w-4 h-4 text-fog transition-transform duration-300 ${open ? "rotate-180 text-saffron" : ""}`} />
                    </button>
                    <div className={`grid transition-all duration-500 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                      <div className="overflow-hidden">
                        <p className="px-5 pb-5 pl-[84px] text-sm text-fog leading-relaxed">{d.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>

          {/* 04 — permits & paperwork */}
          <Reveal>
            <SectionTitle n="04" label="Permits & paperwork" />
            <p className="mt-4 text-sm text-fog leading-relaxed">
              Every stamp below is handled by the Chabahil desk before you fly — you carry the papers, we do the queueing.
            </p>
            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              {pkg.permits && pkg.permits.length > 0 ? (
                pkg.permits.map((p, i) => (
                  <Reveal key={p.name} delay={i * 90}>
                    <div className="group relative border border-dashed border-line rounded-md px-5 py-4 transition-all duration-300 hover:border-saffron hover:-translate-y-1 hover:rotate-[-0.6deg] bg-pine/40">
                      <span className="absolute -top-2.5 left-4 font-mono text-[10px] font-bold px-2 bg-ink text-fog border border-line rounded-sm group-hover:text-saffron group-hover:border-saffron/60 transition-colors">
                        {i + 1}
                      </span>
                      <div className="flex items-start gap-3.5">
                        <span className="w-10 h-10 shrink-0 rounded-md bg-pine2 border border-line flex items-center justify-center text-saffron group-hover:bg-saffron group-hover:text-coal group-hover:border-saffron transition-all duration-300 mt-1">
                          <Icon name="doc" className="w-4.5 h-4.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="display block text-[15px] text-snow group-hover:text-saffron transition-colors leading-tight">{p.name}</span>
                          <span className="block font-mono text-[11px] text-fog mt-1.5">{p.note}</span>
                        </span>
                      </div>
                    </div>
                  </Reveal>
                ))
              ) : (
                <Reveal>
                  <div className="group relative border border-dashed border-line rounded-md px-5 py-4 transition-all duration-300 hover:border-sage hover:-translate-y-1 bg-pine/40 sm:col-span-2">
                    <span className="absolute -top-2.5 left-4 font-mono text-[9px] uppercase tracking-[0.24em] px-2 bg-ink text-[#7fc48f] border border-sage/50 rounded-sm">
                      No permit needed
                    </span>
                    <div className="flex items-start gap-3.5">
                      <span className="w-10 h-10 shrink-0 rounded-md bg-pine2 border border-line flex items-center justify-center text-[#7fc48f] mt-1">
                        <Icon name="check" className="w-4.5 h-4.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="display block text-[15px] text-snow leading-tight">No special permits on this route</span>
                        <span className="block font-mono text-[11px] text-fog mt-1.5">Your passport (6+ months validity) and our paperwork are all you carry. We still check the rules the week you fly.</span>
                      </span>
                    </div>
                  </div>
                </Reveal>
              )}
            </div>
          </Reveal>

          {/* 05 — includes */}
          <Reveal>
            <SectionTitle n="05" label="Includes" />
            <div className="mt-6 card-dark p-6 relative overflow-hidden group">
              <span className="absolute -right-4 -top-6 display text-[110px] leading-none text-snow/[0.04] pointer-events-none select-none group-hover:text-saffron/10 transition-colors duration-500" aria-hidden="true">✓</span>
              <ul className="relative grid sm:grid-cols-2 gap-x-8 gap-y-3">
                {pkg.includes.map((x, i) => (
                  <li key={x} className="flex items-start gap-2.5 text-sm text-mist">
                    <span className="w-5 h-5 shrink-0 mt-0.5 rounded-full bg-sage/15 border border-sage/50 flex items-center justify-center">
                      <Icon name="check" className="w-3 h-3 text-ok" />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* 06 — excludes */}
          <Reveal>
            <SectionTitle n="06" label="Excludes" />
            <div className="mt-6 card-dark p-6 relative overflow-hidden group">
              <span className="absolute -right-4 -top-6 display text-[110px] leading-none text-snow/[0.04] pointer-events-none select-none group-hover:text-flame/10 transition-colors duration-500" aria-hidden="true">✕</span>
              <ul className="relative grid sm:grid-cols-2 gap-x-8 gap-y-3">
                {pkg.excludes.map((x, i) => (
                  <li key={x} className="flex items-start gap-2.5 text-sm text-mist">
                    <span className="w-5 h-5 shrink-0 mt-0.5 rounded-full bg-flame/15 border border-flame/50 flex items-center justify-center">
                      <Icon name="x" className="w-3 h-3 text-flame" />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* booking rail */}
        <div className="lg:sticky lg:top-28">
          <Reveal delay={150}>
            <BookingPanel pkg={pkg} />
          </Reveal>
        </div>
      </div>

      {/* 07 — field photos */}
      <section className="container-x mt-24">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionTitle n="07" label="Field photos" />
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fog mb-1">
                {gallery.length} frames · click to enlarge
              </p>
            </div>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 auto-rows-[150px] md:auto-rows-[190px] gap-3 md:gap-4">
            {gallery.map((src, i) => (
              <Reveal key={`${src}-${i}`} delay={(i % 4) * 90} className={i === 0 ? "col-span-2 row-span-2" : i === 3 && gallery.length > 4 ? "col-span-2" : ""}>
                <button
                  onClick={() => setLightbox(i)}
                  className="group relative w-full h-full min-h-[150px] md:min-h-[190px] rounded-md overflow-hidden border border-line hover:border-saffron/70 transition-all duration-300 cursor-zoom-in"
                  aria-label={`Open photo ${i + 1}`}
                >
                  <img src={src} alt={`${pkg.title} — photo ${i + 1}`} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute bottom-2.5 left-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-snow opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <Icon name="search" className="w-3.5 h-3.5" /> {String(i + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </section>

      <GalleryLightbox images={gallery} index={lightbox} onClose={() => setLightbox(-1)} onNav={setLightbox} title={pkg.title} />
    </div>
  );
}

/* ---------------- gallery lightbox ---------------- */

function GalleryLightbox({ images, index, onClose, onNav, title }: {
  images: string[]; index: number; onClose: () => void; onNav: (i: number) => void; title: string;
}) {
  useEffect(() => {
    if (index < 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav((index + 1) % images.length);
      if (e.key === "ArrowLeft") onNav((index - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [index, images.length, onClose, onNav]);

  if (index < 0 || !images.length) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-10 fade-in">
      <div className="absolute inset-0 bg-ink/92 backdrop-blur-md" onClick={onClose} />
      <div className="relative max-w-5xl w-full pop-in">
        <img key={index} src={images[index]} alt={`${title} — photo ${index + 1}`} className="fade-in w-full max-h-[76vh] object-contain rounded-md border border-line shadow-2xl shadow-ink" />
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-fog">
            {title} · <span className="text-saffron">{String(index + 1).padStart(2, "0")}</span> / {String(images.length).padStart(2, "0")}
          </p>
          <div className="flex items-center gap-2.5">
            <button onClick={() => onNav((index - 1 + images.length) % images.length)} aria-label="Previous photo"
              className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer">
              <Icon name="chevronLeft" className="w-4 h-4" />
            </button>
            <button onClick={() => onNav((index + 1) % images.length)} aria-label="Next photo"
              className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer">
              <Icon name="chevronRight" className="w-4 h-4" />
            </button>
            <button onClick={onClose} aria-label="Close gallery"
              className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-flame hover:border-flame transition-colors cursor-pointer">
              <Icon name="x" className="w-4 h-4" />
            </button>
          </div>
        </div>
        {/* film-strip dots */}
        <div className="mt-4 flex justify-center gap-2">
          {images.map((_, k) => (
            <button key={k} onClick={() => onNav(k)} aria-label={`Go to photo ${k + 1}`}
              className={`h-1.5 rounded-full transition-all duration-400 cursor-pointer ${k === index ? "w-8 bg-saffron" : "w-3 bg-snow/25 hover:bg-snow/50"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PrayerFlagsMini() {
  const colors = ["#012871", "#F1F5F2", "#C8452C", "#4C7C59", "#F35500"];
  return (
    <div className="absolute top-24 inset-x-0 opacity-40 overflow-hidden select-none hidden md:block" aria-hidden="true">
      <div className="flex">
        {Array.from({ length: 40 }).map((_, i) => (
          <svg key={i} viewBox="0 0 26 30" className="w-6 shrink-0">
            <path d="M2 2h22v18l-11 6L2 20Z" fill={colors[i % 5]} opacity="0.9" className="flag-flutter" style={{ animationDelay: `${(i % 7) * 0.2}s`, transformOrigin: "13px 2px" }} />
          </svg>
        ))}
      </div>
    </div>
  );
}

function SectionTitle({ n, label }: { n: string; label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="display text-3xl text-line">{n}</span>
      <h2 className="display text-2xl md:text-3xl text-snow">{label}</h2>
      <span className="flex-1 h-px bg-line" />
    </div>
  );
}
