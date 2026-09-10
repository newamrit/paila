import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../App";
import { Icon } from "../components/Icons";
import type { IconName } from "../components/Icons";
import { PageHero, Reveal, SectionHead, Spinner, accent, toast } from "../components/shared";
import { createBooking, toMapEmbed, DEFAULT_ABOUT, DEFAULT_CONTACT, SOCIAL_ICONS, DEFAULT_FAQS } from "../lib/data";
import type { AboutContent, ContactContent } from "../lib/data";
import { usePageMeta, faqLd, breadcrumbLd } from "../lib/seo";

/* ================= ABOUT ================= */

export function AboutPage() {
  const { settings } = useSite();
  const a: AboutContent = { ...DEFAULT_ABOUT, ...(settings.about || {}) };
  usePageMeta({
    title: "About Paila Nepal — Our Story, Mission & Team",
    description: "A government-licensed trekking agency from Chabahil, Kathmandu since 2012. Meet the guides, our mission, vision and the philosophy behind every Paila Nepal trip.",
    path: "about",
    jsonLd: [
      ...(settings.faqs && settings.faqs.length ? [faqLd(settings.faqs)] : [faqLd(DEFAULT_FAQS)]),
      breadcrumbLd([{ name: "Home", path: "" }, { name: "About", path: "about" }]),
    ],
  });

  return (
    <div className="pb-24">
      <PageHero kicker={a.hero.kicker} title={accent(a.hero.title)} sub={a.hero.sub} />

      {/* story */}
      <section className="container-x grid lg:grid-cols-2 gap-12 lg:gap-16 items-center mt-4 mb-24">
        <Reveal>
          <div className="relative">
            <div className="rounded-lg overflow-hidden border border-line sheen">
              <img src={a.storyImage} alt="Boudhanath at dusk" loading="lazy" className="w-full aspect-[4/3] object-cover" />
            </div>
            <div className="absolute -bottom-6 -right-3 md:-right-6 card-dark px-5 py-4 shadow-2xl shadow-ink/60">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">{settings.license}</p>
            </div>
          </div>
        </Reveal>
        <div>
          <SectionHead kicker={a.storyKicker || "Our story"} title={accent(a.storyTitle)} />
          <Reveal delay={120}>
            <div className="mt-6 space-y-4 text-[15px] text-mist leading-relaxed">
              {a.storyParagraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </Reveal>
        </div>
      </section>

      {/* mission, vision & philosophy — a short trail between three cairns */}
      {(a.missionText || a.visionText || a.philosophyText) && (
        <section className="container-x py-20 md:py-24">
          <SectionHead kicker={a.mvKicker || "Mission, Vision & Philosophy"} title={accent("Why we lace up ::every morning.")} />
          <div className="relative mt-14 ml-7 md:ml-9 space-y-20 md:space-y-28">
            {/* the dotted trail joining the three cairns */}
            <span className="absolute left-0 top-10 bottom-10 border-l border-dashed border-line" aria-hidden="true" />
            {([
              { icon: "compass" as const, title: a.missionTitle || "Our mission", text: a.missionText || "", accentCls: "text-saffron", ring: "border-saffron/60", glow: "bg-saffron/12" },
              { icon: "mountain" as const, title: a.visionTitle || "Our vision", text: a.visionText || "", accentCls: "text-glacier", ring: "border-glacier/60", glow: "bg-glacier/12" },
              { icon: "route" as const, title: a.philosophyTitle || "Our philosophy", text: a.philosophyText || "", accentCls: "text-ok", ring: "border-sage/60", glow: "bg-sage/15" },
            ]).filter((b) => b.text).map((b, i) => (
              <Reveal key={b.title} delay={i * 140} className="relative">
                {/* trail knot — hangs midway in the gap above this cairn, marking each leg of the walk */}
                {i > 0 && (
                  <span className="absolute -left-[7px] md:-left-[9px] -top-10 md:-top-14 w-3.5 h-3.5 rotate-45 border border-line bg-ink" aria-hidden="true" />
                )}
                <div className="relative grid md:grid-cols-[120px_1fr] gap-6 md:gap-10 items-start group">
                  {/* cairn stamp on the trail */}
                  <span className={`relative -left-7 md:-left-9 w-14 h-14 md:w-[72px] md:h-[72px] rounded-full bg-pine border ${b.ring} flex items-center justify-center ${b.accentCls} shadow-lg shadow-ink/40`}>
                    <span className={`absolute inset-0 rounded-full ${b.glow} blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                    <Icon name={b.icon} className="relative w-6 h-6 md:w-7 md:h-7 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" />
                  </span>
                  <div className="pt-1">
                    <p className={`font-mono text-[11px] uppercase tracking-[0.28em] ${b.accentCls}`}>
                      {String(i + 1).padStart(2, "0")} · {b.title}
                    </p>
                    <p className="text-[15px] md:text-base leading-[1.8] text-mist mt-2.5 max-w-2xl group-hover:translate-x-1 transition-transform duration-500">
                      {b.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* values */}
      <section className="bg-pine border-y border-line py-20 md:py-24">
        <div className="container-x">
          <SectionHead kicker={a.valuesKicker || "What we won't compromise"} title={accent(a.valuesTitle)} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {a.values.map((v, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="group h-full card-dark p-6 hover:border-saffron/60 hover:-translate-y-1.5 transition-all duration-500">
                  <span className="w-12 h-12 rounded-md bg-pine2 border border-line flex items-center justify-center text-saffron group-hover:bg-saffron group-hover:text-coal group-hover:border-saffron transition-all duration-300">
                    <Icon name={(v.icon || "shield") as IconName} className="w-5 h-5" />
                  </span>
                  <h3 className="font-display font-bold text-lg text-snow mt-5">{v.title}</h3>
                  <p className="mt-2 text-sm text-fog leading-relaxed">{v.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* milestones — vertically divided: center spine, alternating sides */}
      <section className="py-20 md:py-24">
        <div className="container-x">
          <SectionHead kicker={a.timelineKicker || "Milestones"} title={accent(a.timelineTitle)} />
          <div className="relative mt-16">
            {/* the dividing spine — left on mobile, dead centre on desktop */}
            <span className="absolute left-[7px] md:left-1/2 md:-translate-x-1/2 top-1 bottom-1 border-l border-dashed border-line" aria-hidden="true" />
            <div className="space-y-14 md:space-y-20">
              {a.timeline.map((t, i) => (
                <Reveal key={t.y + i} delay={(i % 2) * 120}>
                  <div className="group relative md:grid md:grid-cols-2 md:gap-20">
                    {/* node on the spine */}
                    <span className="absolute left-[7px] md:left-1/2 -translate-x-1/2 top-3 w-4 h-4 rounded-full bg-ink border-2 border-saffron transition-all duration-300 group-hover:bg-saffron group-hover:scale-125" />
                    <div className={`pl-10 md:pl-0 ${i % 2 === 0 ? "md:col-start-1 md:text-right" : "md:col-start-2"}`}>
                      <p className="display text-4xl md:text-5xl leading-none text-snow/90 group-hover:text-saffron transition-colors duration-300 tabular-nums">{t.y}</p>
                      <h3 className="font-display font-bold text-xl text-snow mt-3">{t.t}</h3>
                      <p className={`mt-2 text-sm text-fog leading-relaxed max-w-md ${i % 2 === 0 ? "md:ml-auto" : ""}`}>{t.d}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* discover Nepal differently — the country as an altitude cross-section */}
      <ZoneSection a={a} />

      {/* team */}
      <section className="container-x pb-4">
        <SectionHead kicker={a.teamKicker || "The crew"} title={accent(a.teamTitle)} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {a.team.map((m, i) => (
            <Reveal key={i} delay={i * 100}>
              <div className="card-dark p-6 text-center hover:-translate-y-1.5 hover:border-saffron/50 transition-all duration-500 group h-full flex flex-col">
                {m.photo ? (
                  <span className="relative mx-auto w-24 h-24 rounded-full overflow-hidden border-2 group-hover:scale-105 transition-transform duration-500" style={{ borderColor: m.c }}>
                    <img src={m.photo} alt={m.n} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  </span>
                ) : (
                  <span className="mx-auto w-24 h-24 rounded-full flex items-center justify-center font-display font-bold text-2xl text-coal group-hover:scale-105 transition-transform duration-500"
                    style={{ background: m.c }}>
                    {m.n.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                  </span>
                )}
                <h3 className="font-display font-bold text-lg text-snow mt-5">{m.n}</h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-saffron mt-1">{m.r}</p>
                <p className="mt-3 text-sm text-fog leading-relaxed flex-1">{m.b}</p>
                {m.socials && m.socials.length > 0 && (
                  <div className="flex justify-center gap-2 mt-4 pt-4 border-t border-line/60">
                    {m.socials.filter((s) => s.url).map((s, k) => (
                      <a key={k} href={s.url} target="_blank" rel="noreferrer" aria-label={`${m.n} — ${s.icon}`} title={s.icon}
                        className="w-8 h-8 rounded-md border border-line flex items-center justify-center text-fog hover:text-coal hover:bg-saffron hover:border-saffron hover:-translate-y-1 transition-all duration-300">
                        <Icon name={(SOCIAL_ICONS.includes(s.icon) ? s.icon : "globe") as "globe"} className="w-4 h-4" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- discover Nepal differently ---------------- */

const ZONE_ICONS = ["mountain", "route", "compass", "flag", "globe", "users", "star", "heart"];

/* accent tones cycle down the altitude axis: glacier (high) → saffron (mid) → sage (low) */
const ZONE_TONES = [
  { rail: "text-glacier", ring: "border-glacier/60", edge: "bg-[#012871]", chip: "border-glacier/50 text-glacier hover:border-glacier hover:bg-glacier/10" },
  { rail: "text-saffron", ring: "border-saffron/60", edge: "bg-saffron", chip: "border-saffron/50 text-saffron hover:border-saffron hover:bg-saffron/10" },
  { rail: "text-ok", ring: "border-sage/60", edge: "bg-sage", chip: "border-sage/50 text-ok hover:border-sage hover:bg-sage/10" },
];

function ZoneSection({ a }: { a: AboutContent }) {
  const zones = a.zones || [];
  if (!zones.length) return null;
  return (
    <section className="relative py-20 md:py-24 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_90%_10%,color-mix(in_srgb,var(--t-glacier)_8%,transparent),transparent_60%)]" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHead kicker={a.zonesKicker || "Beyond the postcard"} title={accent(a.zonesTitle || "Discover Nepal ::Differently.")} />
        <div className="relative mt-14">
          {/* the altitude axis every band hangs from */}
          <span className="absolute left-[7px] top-3 bottom-3 border-l border-dashed border-line" aria-hidden="true" />
          <div className="space-y-6 md:space-y-8">
            {zones.map((z, i) => {
              const t = ZONE_TONES[i % ZONE_TONES.length];
              return (
                <Reveal key={z.title + i} delay={i * 110}>
                  <article className="group relative grid md:grid-cols-[140px_1fr] gap-4 md:gap-8">
                    {/* tick on the axis */}
                    <span className={`absolute left-[7px] -translate-x-1/2 top-8 w-3.5 h-3.5 rotate-45 border-2 bg-ink ${t.ring}`} aria-hidden="true" />
                    {/* rail: zone icon + altitude range */}
                    <div className="pl-8 md:pl-0 md:pr-2 flex md:flex-col items-center md:items-end gap-4 md:gap-3 md:text-right">
                      <span className={`w-12 h-12 shrink-0 rounded-md border ${t.ring} bg-pine flex items-center justify-center ${t.rail} transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6`}>
                        <Icon name={(ZONE_ICONS.includes(z.icon) ? z.icon : "mountain") as IconName} className="w-5 h-5" />
                      </span>
                      <span className={`font-mono text-[11px] tracking-[0.14em] whitespace-nowrap ${t.rail}`}>{z.range}</span>
                    </div>
                    {/* the band itself */}
                    <div className="pl-8 md:pl-0">
                      <div className="card-dark relative overflow-hidden p-6 md:p-7 transition-all duration-300 group-hover:translate-x-1.5 group-hover:border-line">
                        <span className={`absolute left-0 top-0 bottom-0 w-[3px] ${t.edge} transition-all duration-300 group-hover:w-[6px]`} aria-hidden="true" />
                        <h3 className="display text-2xl md:text-[1.7rem] text-snow">{z.title}</h3>
                        <p className="mt-2.5 text-[15px] text-fog leading-[1.75] max-w-2xl">{z.desc}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {z.tags.filter(Boolean).map((tag) => (
                            <Link key={tag} to={`/packages?category=${encodeURIComponent(tag)}`}
                              className={`inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1.5 rounded-md border transition-all duration-200 ${t.chip}`}>
                              {tag} <Icon name="arrowRight" className="w-3 h-3" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= CONTACT ================= */

export function ContactPage() {
  const { settings, packages } = useSite();
  const c: ContactContent = { ...DEFAULT_CONTACT, ...(settings.contact || {}) };
  usePageMeta({
    title: "Contact & Booking — Plan Your Nepal Trip",
    description: "Visit the Paila Nepal desk in Chabahil, Kathmandu or send a note. We reply within one working day with a free, no-pressure itinerary.",
    path: "contact",
  });
  const [form, setForm] = useState({ name: "", email: "", subject: "General question", message: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const mapSrc = toMapEmbed(c.mapEmbed || "");
  const mapLink = c.mapEmbed && /google\.[a-z.]+\/maps/i.test(c.mapEmbed)
    ? c.mapEmbed.replace(/[?&]output=embed/, "")
    : `https://www.google.com/maps/search/${encodeURIComponent(settings.address)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) { setErr("Name, email and a message are required."); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) { setErr("Please enter a valid email address."); return; }
    setErr(""); setBusy(true);
    try {
      const b = await createBooking({
        packageId: null, packageTitle: form.subject === "General question" ? "General inquiry" : form.subject,
        name: form.name.trim(), email: form.email.trim(), phone: "", country: "",
        travelDate: new Date().toISOString().slice(0, 10), travelers: 1, total: 0,
        notes: form.message.trim(), type: "inquiry",
      });
      setSent(b.ref);
      toast("Message sent — the Chabahil desk will reply within one working day.", "ok");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Couldn't send. Please WhatsApp or call us instead.");
    } finally {
      setBusy(false);
    }
  };

  const info: { icon: IconName; t: string; d: string; href?: string }[] = [
    { icon: "mapPin", t: "The desk", d: settings.address },
    { icon: "phone", t: "Call us", d: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` },
    { icon: "mail", t: "Email", d: settings.email, href: `mailto:${settings.email}` },
    { icon: "whatsapp", t: "WhatsApp", d: "Fastest for trail questions", href: `https://wa.me/${settings.whatsapp}` },
    { icon: "clock", t: "Office hours", d: settings.hours },
  ];

  return (
    <div className="pb-24">
      <PageHero kicker={c.hero.kicker} title={accent(c.hero.title)} sub={c.hero.sub} />
      <div className="container-x grid lg:grid-cols-[1fr_1.2fr] gap-10 items-start">
        {/* info + map */}
        <Reveal>
          <div className="space-y-4">
            {info.map((x) => {
              const inner = (
                <>
                  <span className="w-11 h-11 shrink-0 rounded-md bg-pine2 border border-line flex items-center justify-center text-saffron group-hover:bg-saffron group-hover:text-coal group-hover:border-saffron transition-all duration-300">
                    <Icon name={x.icon} className="w-5 h-5" />
                  </span>
                  <span>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-fog">{x.t}</span>
                    <span className="block text-sm md:text-[15px] text-mist mt-0.5">{x.d}</span>
                  </span>
                </>
              );
              return x.href ? (
                <a key={x.t} href={x.href} target={x.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
                  className="group flex items-center gap-4 card-dark p-4 hover:border-saffron/60 transition-all duration-300">
                  {inner}
                </a>
              ) : (
                <div key={x.t} className="group flex items-center gap-4 card-dark p-4">{inner}</div>
              );
            })}

            {/* map */}
            <div className="card-dark overflow-hidden group/map">
              <div className="relative h-60">
                {mapSrc ? (
                  <>
                    <div className="absolute inset-0 shimmer" />
                    <iframe
                      title="Paila Nepal — Chabahil, Kathmandu"
                      src={mapSrc}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="relative w-full h-full border-0 grayscale-[35%] group-hover/map:grayscale-0 transition-all duration-700"
                    />
                  </>
                ) : (
                  <div className="relative h-full bg-pine2 flex items-center justify-center">
                    <Icon name="mapPin" className="w-10 h-10 text-saffron" />
                  </div>
                )}
                <span className="absolute top-3 left-3 font-mono text-[9px] uppercase tracking-[0.24em] bg-ink/80 text-saffron border border-saffron/40 px-2.5 py-1.5 rounded pointer-events-none">
                  Chabahil · Kathmandu
                </span>
              </div>
              <div className="p-4 flex items-center justify-between gap-4">
                <p className="font-mono text-[11px] text-fog leading-snug">{c.mapNote}</p>
                <a href={mapLink} target="_blank" rel="noreferrer" className="shrink-0 flex items-center gap-2 font-display font-semibold text-sm text-saffron hover:text-snow transition-colors group/dir">
                  Get directions
                  <Icon name="navigation" className="w-4 h-4 transition-transform duration-300 group-hover/dir:translate-x-0.5 group-hover/dir:-translate-y-0.5" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        {/* form */}
        <Reveal delay={140}>
          {sent ? (
            <div className="card-dark p-8 pop-in">
              <span className="w-14 h-14 rounded-full bg-sage/15 border border-sage/50 flex items-center justify-center text-ok">
                <Icon name="check" className="w-7 h-7" />
              </span>
              <h3 className="display text-2xl text-snow mt-5">Message on its way!</h3>
              <p className="mt-2 text-sm text-fog leading-relaxed">
                Reference <span className="font-mono text-saffron font-bold">{sent}</span>. We'll reply within one working day — usually much faster.
              </p>
              <button onClick={() => { setSent(null); setForm({ name: "", email: "", subject: "General question", message: "" }); }} className="btn-line mt-6">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="card-dark p-6 md:p-8">
              <h2 className="display text-2xl text-snow mb-6">{c.formTitle}</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="label-dark">Name *</span>
                  <input className="input-dark" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
                </label>
                <label className="block">
                  <span className="label-dark">Email *</span>
                  <input className="input-dark" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="label-dark">About</span>
                  <div className="relative">
                    <select className="input-dark appearance-none pr-9 cursor-pointer" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                      <option>General question</option>
                      {packages.map((p) => <option key={p.id}>{p.title}</option>)}
                      <option>Group / custom itinerary</option>
                    </select>
                    <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
                  </div>
                </label>
                <label className="block sm:col-span-2">
                  <span className="label-dark">Message *</span>
                  <textarea rows={6} className="input-dark resize-none" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Dates, group size, dream peaks — tell us everything." />
                </label>
              </div>
              {err && (
                <p className="mt-4 flex items-start gap-2 text-sm text-[#e88b76] bg-flame/10 border border-flame/40 rounded-md px-3 py-2.5">
                  <Icon name="alert" className="w-4 h-4 shrink-0 mt-0.5" /> {err}
                </p>
              )}
              <button type="submit" disabled={busy} className="btn-solid mt-6 w-full sm:w-auto justify-center disabled:opacity-60 disabled:cursor-wait">
                {busy ? <><Spinner className="w-4 h-4" /> Sending…</> : <><Icon name="send" className="w-4 h-4" /> Send message</>}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </div>
  );
}

/* ================= 404 ================= */

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center pt-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_20%,var(--t-pine2)_0%,var(--t-ink)_65%)]" />
      <div className="relative text-center px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-saffron">Elevation unknown</p>
        <h1 className="display text-[26vw] md:text-[10rem] leading-none text-snow mt-2">4<span className="text-saffron">0</span>4</h1>
        <p className="display text-xl md:text-2xl text-mist mt-2">You've wandered off the marked trail.</p>
        <p className="mt-3 text-sm text-fog">The page you're after doesn't exist — but Nepal is full of things that do.</p>
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <Link to="/" className="btn-solid"><Icon name="compass" className="w-4 h-4" /> Back to base camp</Link>
          <Link to="/packages" className="btn-line">Browse trails</Link>
        </div>
      </div>
    </div>
  );
}
