import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useSite } from "../App";
import { Icon } from "../components/Icons";
import { PackageCard, PageHero, Reveal, DiffDots, Spinner, toast, accent, MetaChip } from "../components/shared";
import { fetchPackageBySlug, createBooking, slugify, fmtDate, fmtMoney, DEFAULT_INTROS, pkgRegion, pkgCustom } from "../lib/data";
import { useUI } from "../lib/ui";
import type { Package } from "../lib/data";

type View = "All" | "Domestic" | "International" | "Custom";

const VIEW_TABS: { id: View; label: string; hint: string; icon: "compass" | "mountain" | "globe" | "users" }[] = [
  { id: "All", label: "All routes", hint: "Everywhere we go", icon: "compass" },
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

const viewFromParam = (v: string | null): View =>
  v === "domestic" ? "Domestic" : v === "international" ? "International" : v === "custom" ? "Custom" : "All";

/* ================= PACKAGES LIST ================= */

export function PackagesPage() {
  const { packages, loading, settings } = useSite();
  const intro = { ...DEFAULT_INTROS.packages, ...(settings.pageIntros?.packages || {}) };
  const [params] = useSearchParams();
  const [cat, setCat] = useState(params.get("category") || "All");
  const [view, setView] = useState<View>(() => viewFromParam(params.get("view") ?? params.get("region")));
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    const next = viewFromParam(params.get("view") ?? params.get("region"));
    setView((cur) => (cur === next ? cur : next));
    const c = params.get("category");
    if (c) setCat(c);
  }, [params]);

  const live = useMemo(() => packages.filter((p) => p.active), [packages]);
  const inView = (p: Package) =>
    view === "All" ? true : view === "Custom" ? pkgCustom(p) : pkgRegion(p) === view;

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(live.filter(inView).map((p) => p.category)))],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [live, view]
  );

  const viewCounts = useMemo(
    () => ({
      All: live.length,
      Domestic: live.filter((p) => pkgRegion(p) === "Domestic").length,
      International: live.filter((p) => pkgRegion(p) === "International").length,
      Custom: live.filter(pkgCustom).length,
    }),
    [live]
  );

  const filtered = useMemo(() => {
    let rows = live.filter(inView);
    if (cat !== "All") rows = rows.filter((p) => p.category === cat);
    const n = q.trim().toLowerCase();
    if (n) rows = rows.filter((p) => [p.title, p.category, p.short, ...p.highlights].join(" ").toLowerCase().includes(n));
    if (sort === "price-asc") rows = [...rows].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") rows = [...rows].sort((a, b) => b.price - a.price);
    if (sort === "duration") rows = [...rows].sort((a, b) => a.durationDays - b.durationDays);
    if (sort === "featured") rows = [...rows].sort((a, b) => Number(b.featured) - Number(a.featured));
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, view, cat, q, sort]);

  return (
    <div className="pb-24">
      <PageHero kicker={intro.kicker} title={accent(intro.title)} sub={intro.sub} />
      <div className="container-x">
        {/* view switch */}
        <Reveal>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-8">
            {VIEW_TABS.map((t, idx) => {
              const active = view === t.id;
              return (
                <Reveal key={t.id} delay={idx * 80}>
                  <button onClick={() => { setView(t.id); setCat("All"); }} aria-pressed={active}
                    className={`group w-full relative overflow-hidden rounded-lg border px-5 py-4 text-left transition-all duration-300 cursor-pointer ${active ? `${VIEW_ACTIVE[t.id]} shadow-lg -translate-y-0.5` : "border-line bg-pine text-snow hover:border-saffron/60 hover:-translate-y-0.5"}`}>
                    <span className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon name={t.icon} className={`w-6 h-6 shrink-0 transition-transform duration-300 group-hover:scale-110 ${active ? "text-coal" : t.id === "Custom" ? "text-flame" : "text-saffron"}`} />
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
                </Reveal>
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
                  className={`px-4 py-2.5 rounded-md font-display font-semibold text-sm border transition-all duration-300 cursor-pointer ${cat === c ? "bg-saffron text-coal border-saffron font-bold" : "border-line text-fog hover:border-saffron hover:text-saffron hover:-translate-y-0.5"}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[220px] max-w-sm ml-auto">
              <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search trails, regions, highlights…" className="input-dark pl-10" />
            </div>
            <div className="relative">
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-dark appearance-none pr-9 cursor-pointer w-auto">
                <option value="featured">Sort · Featured</option>
                <option value="price-asc">Price · low to high</option>
                <option value="price-desc">Price · high to low</option>
                <option value="duration">Duration · shortest</option>
              </select>
              <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
            </div>
          </div>
        </Reveal>

        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fog mb-5">
          {filtered.length} route{filtered.length === 1 ? "" : "s"} {view !== "All" && `· ${view.toLowerCase()}`}
        </p>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} className="card-dark aspect-[3/3.4] shimmer" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-dark flex flex-col items-center text-center py-20 px-6">
            <Icon name="compass" className="w-12 h-12 text-fog mb-4" />
            <h3 className="display text-2xl text-snow">No trails on this bearing.</h3>
            <p className="mt-2 text-sm text-fog">Loosen a filter, or ask the desk — we build custom routes too.</p>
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

/* ================= BOOKING PANEL ================= */

function BookingPanel({ pkg }: { pkg: Package }) {
  const { settings } = useSite();
  const { money } = useUI();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [date, setDate] = useState("");
  const [pax, setPax] = useState(2);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const total = pkg.onRequest ? 0 : pkg.price * pax;
  const deps = (pkg.departures || []).filter((d) => d.date >= today);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) { setErr("Name and email are required."); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setErr("Please enter a valid email address."); return; }
    if (!date) { setErr("Pick a travel date."); return; }
    setErr(""); setBusy(true);
    try {
      const b = await createBooking({
        packageId: pkg.id, packageTitle: pkg.title, name: name.trim(), email: email.trim(),
        phone: phone.trim(), country: country.trim(), travelDate: date, travelers: pax,
        total, notes: notes.trim(), type: "booking",
      });
      setDone(b.ref);
      toast("Booking received — the Chabahil desk will confirm within 24 hours.", "ok");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Couldn't reach the booking desk. Please WhatsApp us instead.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="card-dark p-6 md:p-7 pop-in sticky top-28">
        <span className="w-14 h-14 rounded-full bg-sage/15 border border-sage/50 flex items-center justify-center text-[#7fc48f]">
          <Icon name="check" className="w-7 h-7" />
        </span>
        <h3 className="display text-2xl text-snow mt-5">Request on its way!</h3>
        <p className="mt-2 text-sm text-fog leading-relaxed">
          Reference <span className="font-mono text-saffron font-bold">{done}</span>. We'll email a full quote and the payment link within one working day.
        </p>
        <button onClick={() => setDone(null)} className="btn-line mt-6">Book another trip</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-dark p-6 md:p-7 sticky top-28">
      <div className="flex items-baseline justify-between gap-3 mb-5">
        <h3 className="display text-xl text-snow">Book this trip</h3>
        {pkg.onRequest ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-glacier border border-glacier/50 bg-glacier/10 px-2.5 py-1 rounded">Priced on request</span>
        ) : (
          <span className="font-mono text-sm text-saffron font-bold">{money(pkg.price)} <span className="text-fog font-normal">/pax</span></span>
        )}
      </div>

      {deps.length > 0 && (
        <div className="mb-4">
          <p className="label-dark">Fixed departures</p>
          <div className="flex flex-wrap gap-2">
            {deps.map((d) => (
              <button type="button" key={d.date} onClick={() => setDate(d.date)}
                className={`px-3 py-2 rounded-md border font-mono text-[11px] transition-all duration-200 cursor-pointer ${date === d.date ? "border-saffron bg-saffron/15 text-saffron font-bold" : "border-line text-fog hover:border-saffron hover:text-saffron"}`}>
                {fmtDate(d.date)} · {d.seats} seats
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-3.5">
        <label className="block"><span className="label-dark">Name *</span><input className="input-dark" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" /></label>
        <label className="block"><span className="label-dark">Email *</span><input className="input-dark" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label className="block"><span className="label-dark">Phone</span><input className="input-dark" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+977 …" /></label>
        <label className="block"><span className="label-dark">Country</span><input className="input-dark" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Where are you from?" /></label>
        <label className="block"><span className="label-dark">Travel date *</span><input className="input-dark" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="block"><span className="label-dark">Travellers</span>
          <div className="flex items-center gap-3 input-dark py-2">
            <button type="button" onClick={() => setPax(Math.max(1, pax - 1))} className="w-8 h-8 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer"><Icon name="chevronLeft" className="w-4 h-4" /></button>
            <span className="flex-1 text-center font-display font-bold text-snow tabular-nums">{pax}</span>
            <button type="button" onClick={() => setPax(Math.min(pkg.groupSize, pax + 1))} className="w-8 h-8 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer"><Icon name="chevronRight" className="w-4 h-4" /></button>
          </div>
        </label>
        <label className="block sm:col-span-2"><span className="label-dark">Notes</span>
          <textarea rows={3} className="input-dark resize-none" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary needs, fitness, questions…" />
        </label>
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
      <p className="mt-3 text-center font-mono text-[10px] text-fog uppercase tracking-[0.16em]">
        No payment now · free cancellation to 30 days
      </p>
    </form>
  );
}

/* ================= PACKAGE DETAIL ================= */

export function PackageDetailPage() {
  const { slug } = useParams();
  const { packages } = useSite();
  const [pkg, setPkg] = useState<Package | null | undefined>(undefined);
  const [openDay, setOpenDay] = useState(0);

  useEffect(() => {
    let live = true;
    setPkg(undefined);
    // try in-memory first (instant), then fall back to the API
    const mem = packages.find((p) => p.slug === slug);
    if (mem) { setPkg(mem); }
    fetchPackageBySlug(slug || "").then((p) => { if (live && p) setPkg(p); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (pkg === undefined) {
    return <div className="min-h-[70vh] flex items-center justify-center"><Spinner className="w-9 h-9 text-saffron" /></div>;
  }
  if (pkg === null) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <Icon name="compass" className="w-12 h-12 text-fog mb-4" />
        <h1 className="display text-3xl text-snow">That trail isn't on our map.</h1>
        <Link to="/packages" className="btn-solid mt-6">Browse packages</Link>
      </div>
    );
  }

  const intl = pkgRegion(pkg) === "International";

  return (
    <div className="pb-24">
      {/* hero */}
      <section className="relative pt-28 md:pt-32 pb-12 overflow-hidden">
        <div className="absolute inset-0">
          <img src={pkg.image} alt="" className="w-full h-full object-cover kenburns" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
        </div>
        <div className="container-x relative">
          <Reveal>
            <Link to="/packages" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-snow/70 hover:text-saffron transition-colors">
              <Icon name="chevronLeft" className="w-4 h-4" /> All packages
            </Link>
            <div className="flex items-center gap-2 mt-5 flex-wrap">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-saffron text-coal font-bold px-2.5 py-1 rounded">{pkg.category}</span>
              <span className={`font-mono text-[10px] uppercase tracking-[0.18em] text-coal font-bold px-2.5 py-1 rounded flex items-center gap-1 ${intl ? "bg-glacier" : "bg-sage"}`}>
                <Icon name={intl ? "globe" : "mountain"} className="w-3 h-3" /> {intl ? "International" : "Domestic · Nepal"}
              </span>
              {pkgCustom(pkg) && (
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-flame text-coal font-bold px-2.5 py-1 rounded flex items-center gap-1">
                  <Icon name="users" className="w-3 h-3" /> Custom group
                </span>
              )}
            </div>
            <h1 className="display text-4xl md:text-6xl leading-[1.02] text-snow mt-4 max-w-3xl">{pkg.title}</h1>
            <p className="mt-4 text-base md:text-lg text-mist max-w-2xl leading-relaxed">{pkg.short}</p>
          </Reveal>
        </div>
      </section>

      <div className="container-x">
        {/* meta strip */}
        <Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 -mt-2 mb-12 relative z-10">
            <MetaChip icon="clock" label="Duration" value={`${pkg.durationDays} days`} />
            {pkg.maxAltitude > 0 && <MetaChip icon="mountain" label="Max altitude" value={`${pkg.maxAltitude.toLocaleString("en-US")} m`} />}
            <MetaChip icon="users" label="Group size" value={`max ${pkg.groupSize}`} />
            <MetaChip icon="star" label="Rating" value={`${pkg.rating.toFixed(1)} (${pkg.reviews})`} />
            <MetaChip icon="compass" label="Difficulty" value={pkg.difficulty} />
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 items-start">
          <div>
            {/* description */}
            <Reveal>
              <h2 className="display text-2xl text-snow mb-4">The journey</h2>
              <p className="text-[15px] text-mist leading-[1.85]">{pkg.description}</p>
            </Reveal>

            {/* highlights */}
            {pkg.highlights.length > 0 && (
              <Reveal>
                <h2 className="display text-2xl text-snow mt-10 mb-4">Highlights</h2>
                <ul className="grid sm:grid-cols-2 gap-2.5">
                  {pkg.highlights.map((h, i) => (
                    <li key={i} className="group flex items-center gap-3 card-dark px-4 py-3 transition-all duration-300 hover:border-saffron/50 hover:translate-x-1">
                      <span className="w-6 h-6 shrink-0 rounded-full bg-saffron/15 border border-saffron/40 flex items-center justify-center text-saffron group-hover:bg-saffron group-hover:text-coal transition-colors duration-300">
                        <Icon name="check" className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm text-mist">{h}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            {/* itinerary */}
            {pkg.itinerary.length > 0 && (
              <Reveal>
                <h2 className="display text-2xl text-snow mt-10 mb-4">Day by day</h2>
                <div className="relative">
                  <span className="absolute left-[23px] top-2 bottom-2 w-px bg-line" aria-hidden="true" />
                  <div className="space-y-3">
                    {pkg.itinerary.map((d, i) => (
                      <div key={i} className={`relative card-dark overflow-hidden transition-all duration-300 ${openDay === i ? "border-saffron/50" : "hover:border-line"}`}>
                        <button onClick={() => setOpenDay(openDay === i ? -1 : i)}
                          className="w-full flex items-center gap-4 px-4 py-4 text-left cursor-pointer group">
                          <span className={`relative z-10 w-9 h-9 shrink-0 rounded-full border flex items-center justify-center font-mono text-[11px] font-bold transition-all duration-300 ${openDay === i ? "bg-saffron border-saffron text-coal" : "bg-pine border-line text-fog group-hover:text-saffron group-hover:border-saffron"}`}>
                            {d.day}
                          </span>
                          <span className={`display flex-1 text-[15px] transition-colors ${openDay === i ? "text-saffron" : "text-snow group-hover:text-saffron"}`}>{d.title}</span>
                          <Icon name="chevronDown" className={`w-4 h-4 text-fog transition-transform duration-300 ${openDay === i ? "rotate-180 text-saffron" : ""}`} />
                        </button>
                        <div className={`grid transition-all duration-500 ${openDay === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                          <div className="overflow-hidden">
                            <p className="px-4 pb-4 pl-[68px] text-sm text-fog leading-relaxed">{d.desc}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {/* includes / excludes */}
            <div className="grid sm:grid-cols-2 gap-5 mt-10">
              {pkg.includes.length > 0 && (
                <Reveal>
                  <div className="card-dark p-5 h-full">
                    <h3 className="display text-lg text-snow mb-3 flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-md bg-sage/15 border border-sage/50 flex items-center justify-center text-[#7fc48f]"><Icon name="check" className="w-4 h-4" /></span>
                      What's included
                    </h3>
                    <ul className="space-y-2">
                      {pkg.includes.map((x, i) => (
                        <li key={i} className="flex gap-2.5 text-sm text-mist"><Icon name="arrowRight" className="w-3.5 h-3.5 text-[#7fc48f] shrink-0 mt-1" />{x}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )}
              {pkg.excludes.length > 0 && (
                <Reveal delay={100}>
                  <div className="card-dark p-5 h-full">
                    <h3 className="display text-lg text-snow mb-3 flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-md bg-flame/15 border border-flame/50 flex items-center justify-center text-[#e88b76]"><Icon name="x" className="w-4 h-4" /></span>
                      Not included
                    </h3>
                    <ul className="space-y-2">
                      {pkg.excludes.map((x, i) => (
                        <li key={i} className="flex gap-2.5 text-sm text-mist"><Icon name="x" className="w-3.5 h-3.5 text-[#e88b76] shrink-0 mt-1" />{x}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )}
            </div>
          </div>

          <BookingPanel pkg={pkg} />
        </div>
      </div>
    </div>
  );
}
