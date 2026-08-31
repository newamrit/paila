import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { Spinner, toast } from "../components/shared";
import { PageHead } from "./Admin";
import { useSite } from "../App";
import { fetchSettings, updateSettings, uploadLogo, demoReset, DEFAULT_SECTIONS } from "../lib/data";
import type { Settings, VisibilityFlags } from "../lib/data";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card-dark p-6">
      <h3 className="display text-lg text-snow mb-5 flex items-center gap-3">
        <span className="w-1.5 h-5 bg-saffron rounded-full" /> {title}
      </h3>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button onClick={() => onChange(!on)} role="switch" aria-checked={on} aria-label={label}
      className={`shrink-0 w-11 h-6 rounded-full border transition-all duration-300 cursor-pointer relative ${on ? "bg-saffron border-saffron" : "bg-pine2 border-line"}`}>
      <span className={`absolute top-1/2 -translate-y-1/2 w-4.5 h-4.5 w-[18px] h-[18px] rounded-full transition-all duration-300 ${on ? "left-[22px] bg-coal" : "left-[3px] bg-fog"}`} />
    </button>
  );
}

type VisItem = { key: keyof VisibilityFlags; label: string; desc: string };
type VisGroup = { id: string; title: string; desc: string; tone: "saffron" | "glacier" | "flame"; items: VisItem[] };

const VIS_GROUPS: VisGroup[] = [
  {
    id: "header", title: "Header & navigation", tone: "saffron",
    desc: "What visitors see before they scroll. Hiding a page removes its links everywhere and makes the URL show the 404 trail map.",
    items: [
      { key: "ticker", label: "Announcement bar", desc: "Strip above the header — message, phone, email & hours." },
      { key: "pagePackages", label: "Packages page", desc: "Nav link, footer links and the /packages routes." },
      { key: "pageBlogs", label: "Blogs page", desc: "Nav link, footer links and the /blogs routes." },
      { key: "pageAbout", label: "About page", desc: "Nav link, footer link and the /about route." },
      { key: "pageContact", label: "Contact page", desc: "Nav link, footer link and the /contact route." },
      { key: "bookingCta", label: "“Book a Trip” button", desc: "The saffron button in the header (desktop & mobile)." },
    ],
  },
  {
    id: "home", title: "Homepage sections", tone: "glacier",
    desc: "Flip any homepage block on or off — the layout closes the gaps automatically.",
    items: [
      { key: "searchWidget", label: "Hero search widget", desc: "Floating search card under the hero." },
      { key: "marquee", label: "Destination ticker", desc: "Scrolling strip of trail names & altitudes." },
      { key: "featured", label: "Featured packages", desc: "Pinned routes grid." },
      { key: "programs", label: "Customized programs", desc: "School/college & corporate program rows." },
      { key: "whyUs", label: "Why choose us", desc: "Trust points plus the stats strip." },
      { key: "testimonials", label: "Testimonials", desc: "Traveller quotes with the ridge backdrop." },
      { key: "faq", label: "FAQ accordion", desc: "Good-questions block." },
      { key: "homeBlogs", label: "Blog preview", desc: "The three latest stories." },
      { key: "cta", label: "Call-to-action band", desc: "Saffron “start planning” band above the footer." },
    ],
  },
  {
    id: "footer", title: "Footer & floating", tone: "flame",
    desc: "The closing flourish — every element can be switched off independently.",
    items: [
      { key: "flags", label: "Prayer-flag strip", desc: "Fluttering flags along the top edge." },
      { key: "skyline", label: "Kathmandu skyline", desc: "Animated silhouette with twinkling windows." },
      { key: "footerSocials", label: "Social icons", desc: "Facebook, Instagram, YouTube & WhatsApp row." },
      { key: "whatsapp", label: "WhatsApp bubble", desc: "Floating chat button, bottom-right of every page." },
    ],
  },
];

const TONE = {
  saffron: { text: "text-saffron", bg: "bg-saffron", ring: "border-saffron/40", soft: "bg-saffron/10" },
  glacier: { text: "text-glacier", bg: "bg-glacier", ring: "border-glacier/40", soft: "bg-glacier/10" },
  flame: { text: "text-flame", bg: "bg-flame", ring: "border-flame/40", soft: "bg-flame/10" },
};

const WHY_ICONS = ["shield", "users", "heart", "phone", "compass", "globe", "flag", "route", "star", "check"];

export default function AdminSettings() {
  const { mode, refresh } = useSite();
  const [s, setS] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { fetchSettings().then(setS).catch((e) => toast(e instanceof Error ? e.message : "Load failed", "err")); }, []);

  const F = (patch: Partial<Settings>) => { setS((cur) => (cur ? { ...cur, ...patch } : cur)); setDirty(true); };
  const sec = useMemo<VisibilityFlags>(() => ({ ...DEFAULT_SECTIONS, ...(s?.sections || {}) }), [s]);

  const onLogoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("Please choose an image file (PNG, JPG, SVG or WebP).", "err"); return; }
    if (file.size > 1.5 * 1024 * 1024) { toast("Keep the logo under 1.5 MB.", "err"); return; }
    setUploading(true);
    try {
      const url = await uploadLogo(file);
      F({ logoUrl: url });
      toast("Logo ready — hit “Save changes” to publish it.", "ok");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Logo upload failed.", "err");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!s) return;
    setSaving(true);
    try {
      await updateSettings({ ...s, sections: sec });
      setDirty(false);
      refresh();
      toast("Settings saved — the website is already using them.", "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed.", "err");
    } finally {
      setSaving(false);
    }
  };

  if (!s) return <div className="flex justify-center py-20 text-fog"><Spinner className="w-8 h-8 text-saffron" /></div>;

  return (
    <div className="max-w-4xl">
      <PageHead title="Site settings" sub="Identity, contact details, hero copy, trust numbers — and what the whole website shows or hides.">
        <button onClick={save} disabled={saving || !dirty} className="btn-solid disabled:opacity-40 disabled:cursor-not-allowed">
          {saving ? <><Spinner className="w-4 h-4" /> Saving…</> : <><Icon name="check" className="w-4 h-4" /> {dirty ? "Save changes" : "All saved"}</>}
        </button>
      </PageHead>

      <div className="space-y-6">
        {/* brand logo */}
        <div className="card-dark p-6 border-saffron/40">
          <h3 className="display text-lg text-snow mb-1 flex items-center gap-3">
            <span className="w-1.5 h-5 bg-saffron rounded-full" /> Brand logo
          </h3>
          <p className="text-sm text-fog leading-relaxed mb-5">Replaces the built-in mark in the header, footer and the CMS. PNG or SVG with a transparent background works best.</p>
          <div className="flex flex-wrap items-center gap-5">
            <div className="w-24 h-24 rounded-md border border-line bg-pine2 flex items-center justify-center overflow-hidden">
              {s.logoUrl ? <img src={s.logoUrl} alt="Logo preview" className="max-w-full max-h-full object-contain p-2" /> : <Icon name="image" className="w-8 h-8 text-fog" />}
            </div>
            <div className="flex-1 min-w-[220px] space-y-3">
              <div className="flex flex-wrap gap-3">
                <label className={`btn-solid py-2.5 cursor-pointer ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
                  {uploading ? <Spinner className="w-4 h-4" /> : <Icon name="image" className="w-4 h-4" />}
                  {uploading ? "Uploading…" : s.logoUrl ? "Replace logo" : "Upload logo"}
                  <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" className="hidden" onChange={onLogoFile} disabled={uploading} />
                </label>
                {s.logoUrl && (
                  <button onClick={() => { F({ logoUrl: "" }); toast("Logo removed — save to revert to the built-in mark.", "info"); }}
                    className="btn-line py-2.5 border-flame/50 text-[#e88b76] hover:bg-flame/10">
                    <Icon name="trash" className="w-4 h-4" /> Remove
                  </button>
                )}
              </div>
              <input className="input-dark font-mono text-xs" value={s.logoUrl || ""} onChange={(e) => F({ logoUrl: e.target.value })} placeholder="…or paste an image URL" />
            </div>
          </div>
        </div>

        {/* announcement bar */}
        <div className="card-dark p-6">
          <div className="flex items-center justify-between gap-4 mb-1">
            <h3 className="display text-lg text-snow flex items-center gap-3">
              <span className="w-1.5 h-5 bg-saffron rounded-full" /> Announcement bar
            </h3>
            <Switch on={sec.ticker} onChange={(v) => F({ sections: { ...sec, ticker: v } })} label="Toggle announcement bar" />
          </div>
          <p className="text-sm text-fog leading-relaxed mb-4">The thin strip above the header. Phone, email and hours come from the Contact section below.</p>
          <input className="input-dark" value={s.tickerText || ""} onChange={(e) => F({ tickerText: e.target.value })} placeholder="BOOKINGS OPEN FOR SPRING…" />
          <div className={`mt-4 rounded-md border px-4 py-2.5 font-mono text-[11px] tracking-wider flex items-center gap-2 transition-opacity ${sec.ticker ? "border-saffron/50 bg-saffron/10 text-saffron" : "border-line bg-pine2 text-fog opacity-50"}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-saffron pulse-dot shrink-0" />
            <span className="truncate">{sec.ticker ? (s.tickerText || "Your announcement appears here") : "Bar hidden — visitors see the header at the very top"}</span>
          </div>
        </div>

        <Section title="Identity">
          <label className="block"><span className="label-dark">Site name</span><input className="input-dark" value={s.siteName} onChange={(e) => F({ siteName: e.target.value })} /></label>
          <label className="block"><span className="label-dark">Tagline</span><input className="input-dark" value={s.tagline} onChange={(e) => F({ tagline: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">License / registration line (footer)</span><input className="input-dark" value={s.license} onChange={(e) => F({ license: e.target.value })} /></label>
        </Section>

        <Section title="Homepage hero">
          <label className="block sm:col-span-2"><span className="label-dark">Kicker line</span><input className="input-dark" value={s.heroKicker} onChange={(e) => F({ heroKicker: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">Headline</span><input className="input-dark" value={s.heroTitle} onChange={(e) => F({ heroTitle: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">Intro paragraph</span><textarea rows={3} className="input-dark resize-y" value={s.heroSub} onChange={(e) => F({ heroSub: e.target.value })} /></label>
        </Section>

        <Section title="Contact — the Chabahil desk">
          <label className="block"><span className="label-dark">Phone</span><input className="input-dark" value={s.phone} onChange={(e) => F({ phone: e.target.value })} /></label>
          <label className="block"><span className="label-dark">WhatsApp (digits only, with country code)</span><input className="input-dark" value={s.whatsapp} onChange={(e) => F({ whatsapp: e.target.value })} /></label>
          <label className="block"><span className="label-dark">Email</span><input className="input-dark" value={s.email} onChange={(e) => F({ email: e.target.value })} /></label>
          <label className="block"><span className="label-dark">Office hours</span><input className="input-dark" value={s.hours} onChange={(e) => F({ hours: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">Address</span><input className="input-dark" value={s.address} onChange={(e) => F({ address: e.target.value })} /></label>
        </Section>

        <Section title="Social media">
          <label className="block"><span className="label-dark">Facebook URL</span><input className="input-dark" value={s.facebook} onChange={(e) => F({ facebook: e.target.value })} /></label>
          <label className="block"><span className="label-dark">Instagram URL</span><input className="input-dark" value={s.instagram} onChange={(e) => F({ instagram: e.target.value })} /></label>
          <label className="block"><span className="label-dark">YouTube URL</span><input className="input-dark" value={s.youtube} onChange={(e) => F({ youtube: e.target.value })} /></label>
        </Section>

        <Section title="Trust numbers">
          <label className="block"><span className="label-dark">Years in business</span><input type="number" min={0} className="input-dark" value={s.years} onChange={(e) => F({ years: +e.target.value })} /></label>
          <label className="block"><span className="label-dark">Travellers guided</span><input type="number" min={0} className="input-dark" value={s.trekkers} onChange={(e) => F({ trekkers: +e.target.value })} /></label>
          <label className="block"><span className="label-dark">Routes & departures</span><input type="number" min={0} className="input-dark" value={s.routes} onChange={(e) => F({ routes: +e.target.value })} /></label>
          <label className="block"><span className="label-dark">Success rate (%)</span><input type="number" min={0} max={100} className="input-dark" value={s.successRate} onChange={(e) => F({ successRate: +e.target.value })} /></label>
        </Section>

        <div className="card-dark p-6">
          <h3 className="display text-lg text-snow mb-5 flex items-center gap-3">
            <span className="w-1.5 h-5 bg-saffron rounded-full" /> Why-choose-us points
          </h3>
          <div className="space-y-4">
            {(s.whyPoints || []).map((w, i) => (
              <div key={i} className="grid sm:grid-cols-[150px_1fr] gap-3 p-4 rounded-md bg-pine2 border border-line">
                <div className="relative">
                  <select className="input-dark appearance-none pr-9 cursor-pointer" value={w.icon}
                    onChange={(e) => F({ whyPoints: (s.whyPoints || []).map((x, k) => (k === i ? { ...x, icon: e.target.value } : x)) })}>
                    {WHY_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                  <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
                </div>
                <div className="space-y-2.5">
                  <input className="input-dark" value={w.title} onChange={(e) => F({ whyPoints: (s.whyPoints || []).map((x, k) => (k === i ? { ...x, title: e.target.value } : x)) })} placeholder="Point title" />
                  <textarea rows={2} className="input-dark resize-none" value={w.desc} onChange={(e) => F({ whyPoints: (s.whyPoints || []).map((x, k) => (k === i ? { ...x, desc: e.target.value } : x)) })} placeholder="One or two sentences" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* visibility */}
        <div className="card-dark p-6 border-saffron/40">
          <h3 className="display text-xl text-snow flex items-center gap-3">
            <span className="w-1.5 h-6 bg-saffron rounded-full" /> Show / hide across the website
          </h3>
          <p className="text-sm text-fog leading-relaxed mt-1.5 mb-6">
            One switch per element, site-wide. Hiding a <em className="text-mist not-italic">page</em> removes its links from the header,
            mobile menu and footer — and the URL itself answers with the 404 trail map.
          </p>
          <div className="grid lg:grid-cols-3 gap-5 items-start">
            {VIS_GROUPS.map((g) => {
              const tone = TONE[g.tone];
              const onCount = g.items.filter((i) => sec[i.key]).length;
              const allOn = onCount === g.items.length;
              return (
                <div key={g.id} className={`rounded-lg border ${tone.ring} bg-pine2/50 overflow-hidden`}>
                  <div className="px-4 py-3.5 border-b border-line flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`display text-[15px] ${tone.text}`}>{g.title}</p>
                      <p className="text-[11px] text-fog leading-snug mt-0.5">{g.desc}</p>
                    </div>
                    <button
                      onClick={() => {
                        const next = { ...sec } as unknown as Record<string, boolean>;
                        g.items.forEach((i) => { next[i.key] = !allOn; });
                        F({ sections: next as unknown as VisibilityFlags });
                      }}
                      className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-2 rounded-md border transition-colors cursor-pointer ${allOn ? "border-line text-fog hover:text-snow hover:border-snow/40" : `${tone.text} ${tone.soft} border-transparent hover:brightness-125`}`}
                    >
                      {allOn ? "Hide all" : "Show all"}
                    </button>
                  </div>
                  <ul>
                    {g.items.map((m, i) => (
                      <li key={m.key} className={`flex items-center justify-between gap-3 px-4 py-3 transition-all duration-300 ${i > 0 ? "border-t border-line/60" : ""} ${sec[m.key] ? "" : "opacity-70"}`}>
                        <div className="min-w-0">
                          <p className={`font-display font-semibold text-sm transition-colors ${sec[m.key] ? "text-snow" : "text-fog line-through decoration-line"}`}>{m.label}</p>
                          <p className="text-[11px] text-fog mt-0.5 leading-snug">{m.desc}</p>
                        </div>
                        <Switch on={sec[m.key]} onChange={(v) => F({ sections: { ...sec, [m.key]: v } })} label={`Toggle ${m.label}`} />
                      </li>
                    ))}
                  </ul>
                  <div className={`px-4 py-2 border-t border-line/60 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] ${allOn ? tone.text : "text-fog"}`}>
                    <span>{onCount}/{g.items.length} visible</span>
                    <span className="flex gap-1">
                      {g.items.map((i) => (
                        <span key={i.key} className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${sec[i.key] ? tone.bg : "bg-line"}`} />
                      ))}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {mode === "demo" && (
          <div className="card-dark p-6 border-saffron/40">
            <h3 className="display text-lg text-saffron mb-2 flex items-center gap-2.5">
              <Icon name="alert" className="w-5 h-5" /> Demo data controls
            </h3>
            <p className="text-sm text-fog leading-relaxed max-w-xl">
              You're running without the PHP backend, so all changes live in this browser's storage.
              Reset to restore the original seed content (packages, blogs, bookings and settings).
            </p>
            <button onClick={() => { demoReset(); window.location.hash = "#/admin/login"; window.location.reload(); }}
              className="btn-line mt-4 border-flame/50 text-[#e88b76] hover:bg-flame/10">
              <Icon name="route" className="w-4 h-4" /> Reset demo data
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
