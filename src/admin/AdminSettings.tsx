import React, { useEffect, useState } from "react";
import { Icon } from "../components/Icons";
import { Spinner, toast, accent } from "../components/shared";
import { PageHead } from "./Admin";
import { useSite } from "../App";
import { fetchSettings, updateSettings, uploadLogo, demoReset, DEFAULT_SECTIONS, HERO_IMAGE_CHOICES, IMG, resolveMaintenance, DEFAULT_MAINTENANCE, DEFAULT_FAVICON } from "../lib/data";
import type { Settings, VisibilityFlags, MaintenanceConfig } from "../lib/data";

const WHY_ICONS = ["shield", "users", "heart", "phone", "compass", "globe", "flag", "route", "star", "check"];

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative w-11 h-6 shrink-0 rounded-full transition-colors duration-300 cursor-pointer ${on ? "bg-saffron" : "bg-line"}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-pine2 border border-line shadow transition-all duration-300 ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

function HeroImageControl({ s, F }: { s: Settings; F: (p: Partial<Settings>) => void }) {
  const isStatic = s.heroMode === "static";
  const current = s.heroImage || IMG.hero;
  const isPreset = HERO_IMAGE_CHOICES.some((c) => c.url === current);
  return (
    <div className="sm:col-span-2 mt-2 pt-5 border-t border-line/60">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">Hero backdrop</p>
          <p className="text-[12px] text-fog mt-0.5">Rotate through your top packages, or pin a single image.</p>
        </div>
        <div className="flex rounded-md border border-line overflow-hidden">
          {([["slider", "Rotating slider"], ["static", "Static image"]] as const).map(([mode, label]) => (
            <button key={mode} type="button" onClick={() => F({ heroMode: mode })}
              className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${s.heroMode === mode ? "bg-saffron text-coal font-bold" : "text-fog hover:text-snow hover:bg-pine2"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {isStatic && (
        <div className="fade-in">
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 mb-3">
            {HERO_IMAGE_CHOICES.map((c) => (
              <button key={c.url} type="button" onClick={() => F({ heroImage: c.url })} title={c.label}
                className={`relative rounded-md overflow-hidden border-2 transition-all cursor-pointer aspect-[4/3] group ${current === c.url ? "border-saffron scale-[1.04] shadow-lg shadow-saffron/20" : "border-line opacity-70 hover:opacity-100 hover:-translate-y-0.5"}`}>
                <img src={c.url} alt={c.label} className="w-full h-full object-cover" />
                {current === c.url && (
                  <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-saffron text-coal flex items-center justify-center">
                    <Icon name="check" className="w-3 h-3" />
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-ink/80 text-snow text-[9px] font-mono px-1 py-0.5 truncate opacity-0 group-hover:opacity-100 transition-opacity">{c.label}</span>
              </button>
            ))}
          </div>
          <label className="block">
            <span className="label-dark">Or paste a custom image URL {!isPreset && "(custom)"}</span>
            <input className="input-dark font-mono text-xs" value={isPreset ? "" : current} onChange={(e) => F({ heroImage: e.target.value })} placeholder="https://…/your-hero.jpg" />
          </label>
          {current && (
            <div className="mt-4 relative rounded-md overflow-hidden border border-line group">
              <img src={current} alt="Hero preview" className="w-full h-40 md:h-52 object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              <span className="absolute top-2 left-2 font-mono text-[9px] uppercase tracking-[0.2em] bg-ink/80 text-saffron px-2 py-1 rounded">Live preview</span>
            </div>
          )}
        </div>
      )}

      {!isStatic && (
        <p className="text-[12px] text-fog bg-pine2 border border-line rounded-md px-4 py-3">
          Slider mode shows your first three active package covers, crossfading every 6 seconds. To feature specific images, mark those packages as featured.
        </p>
      )}
    </div>
  );
}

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
      { key: "faq", label: "FAQ section", desc: "The accordion of common questions." },
      { key: "homeBlogs", label: "Blog preview", desc: "The three latest stories." },
      { key: "cta", label: "Call-to-action band", desc: "Saffron “start planning” band above the footer." },
    ],
  },
  {
    id: "footer", title: "Footer & floating", tone: "flame",
    desc: "The closing flourish and the floating helpers — every element can be switched off independently.",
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

export default function AdminSettings() {
  const { mode, refresh } = useSite();
  const [s, setS] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [favUploading, setFavUploading] = useState(false);

  useEffect(() => { fetchSettings().then(setS).catch((e) => toast(e instanceof Error ? e.message : "Load failed", "err")); }, []);

  const F = (patch: Partial<Settings>) => { setS((cur) => (cur ? { ...cur, ...patch } : cur)); setDirty(true); };
  const sec: VisibilityFlags = { ...DEFAULT_SECTIONS, ...(s?.sections || {}) };
  const maint: MaintenanceConfig = resolveMaintenance(s?.maintenance);
  const patchMaint = (p: Partial<MaintenanceConfig>) => { setS((cur) => (cur ? { ...cur, maintenance: { ...maint, ...p } } : cur)); setDirty(true); };

  const save = async () => {
    if (!s) return;
    setSaving(true);
    try {
      await updateSettings(s);
      setDirty(false);
      refresh();
      toast("Settings saved — the website is already using them.", "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed.", "err");
    } finally {
      setSaving(false);
    }
  };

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

  const onFaviconFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("Please choose an image file (ICO, PNG or SVG).", "err"); return; }
    if (file.size > 512 * 1024) { toast("Keep the favicon under 512 KB.", "err"); return; }
    setFavUploading(true);
    try {
      const url = await uploadLogo(file);
      F({ faviconUrl: url });
      toast("Favicon ready — hit “Save changes” to publish it.", "ok");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Favicon upload failed.", "err");
    } finally {
      setFavUploading(false);
    }
  };

  if (!s) return <div className="flex justify-center py-20 text-fog"><Spinner className="w-8 h-8 text-saffron" /></div>;

  return (
    <div className="max-w-4xl">
      <PageHead title="Site settings" sub="Identity, contact details, hero copy and whole-website visibility — changes go live the moment you save.">
        <button onClick={save} disabled={saving || !dirty} className="btn-solid disabled:opacity-40 disabled:cursor-not-allowed">
          {saving ? <><Spinner className="w-4 h-4" /> Saving…</> : <><Icon name="check" className="w-4 h-4" /> {dirty ? "Save changes" : "All saved"}</>}
        </button>
      </PageHead>

      <div className="space-y-6">
        {/* ---- maintenance mode ---- */}
        <div className={`card-dark overflow-hidden border ${maint.enabled ? "border-flame/60" : "border-line"}`}>
          <div className="hazard h-2.5" aria-hidden="true" style={{ opacity: maint.enabled ? 1 : 0.25, animationPlayState: maint.enabled ? "running" : "paused" }} />
          <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-[240px]">
                <h3 className="display text-lg text-snow flex items-center gap-3">
                  <span className={`w-1.5 h-5 rounded-full ${maint.enabled ? "bg-flame" : "bg-saffron"}`} /> Maintenance mode
                </h3>
                <p className="mt-1.5 text-sm text-fog leading-relaxed max-w-xl">
                  Flip the gate down and every public page shows the “trail closed” screen.
                  <span className="text-snow font-semibold"> The admin CMS stays reachable</span>, so you can switch it back the moment you're done.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1.5 rounded-full border flex items-center gap-1.5 ${maint.enabled ? "text-flame border-flame/60 bg-flame/10" : "text-ok border-sage/50 bg-sage/10"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${maint.enabled ? "bg-flame" : "bg-ok"} pulse-dot`} />
                  {maint.enabled ? "Site hidden" : "Site live"}
                </span>
                <Switch on={maint.enabled} onChange={(v) => patchMaint({ enabled: v })} label="Toggle maintenance mode" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mt-5">
              <label className="block">
                <span className="label-dark">Gate headline <span className="normal-case tracking-normal text-fog/60">(use :: for the accent)</span></span>
                <input className="input-dark" value={maint.title} onChange={(e) => patchMaint({ title: e.target.value })} placeholder={DEFAULT_MAINTENANCE.title} />
              </label>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-3 cursor-pointer">
                  <Switch on={maint.showContact} onChange={(v) => patchMaint({ showContact: v })} label="Show contact details on the gate" />
                  <span className="text-sm text-mist">Show phone, email &amp; WhatsApp on the gate</span>
                </label>
              </div>
              <label className="block sm:col-span-2">
                <span className="label-dark">Gate message</span>
                <textarea rows={3} className="input-dark resize-y" value={maint.message} onChange={(e) => patchMaint({ message: e.target.value })} placeholder={DEFAULT_MAINTENANCE.message} />
              </label>
            </div>

            {/* live mini-preview of the gate */}
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog mt-5 mb-2">Visitors will see</p>
            <div className="rounded-md border border-line bg-ink overflow-hidden">
              <div className="hazard h-2" aria-hidden="true" />
              <div className="px-6 py-5 text-center">
                <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.26em] text-flame border border-flame/50 bg-flame/10 rounded-full px-3 py-1">
                  <span className="w-1 h-1 rounded-full bg-flame pulse-dot" /> Trail closed
                </span>
                <p className="display text-xl text-snow mt-3">{accent(maint.title || DEFAULT_MAINTENANCE.title)}</p>
                <p className="text-[12px] text-fog mt-2 max-w-lg mx-auto leading-relaxed line-clamp-2">{maint.message || DEFAULT_MAINTENANCE.message}</p>
                {maint.showContact && (
                  <p className="font-mono text-[10px] text-fog mt-3">
                    ☎ {s.phone} · ✉ {s.email}
                  </p>
                )}
              </div>
              <div className="hazard h-2" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* ---- brand logo ---- */}
        <div className="card-dark p-6 border-saffron/40">
          <h3 className="display text-lg text-snow mb-1 flex items-center gap-3">
            <span className="w-1.5 h-5 bg-saffron rounded-full" /> Brand logo
          </h3>
          <p className="text-sm text-fog leading-relaxed mb-4">
            Replaces the built-in mark in the header, footer and admin panel. Transparent PNG or SVG works best.
          </p>
          {/* recommended spec — the logo renders at 36–56px, so 2–3× keeps it crisp on retina screens */}
          <div className="flex flex-wrap gap-2 mb-5">
            {([
              ["size", "200–400 px tall · square or landscape"],
              ["format", "SVG (sharpest) or PNG"],
              ["background", "transparent — it sits on dark & light"],
              ["weight", "under 1.5 MB · lighter loads faster"],
            ] as const).map(([k, v]) => (
              <span key={k} className="inline-flex items-center gap-2 font-mono text-[10px] px-2.5 py-1.5 rounded-md bg-pine2 border border-line text-fog">
                <span className="uppercase tracking-[0.18em] text-saffron/80">{k}</span>
                <span className="text-mist">{v}</span>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <div className="w-28 h-20 rounded-md border border-line bg-pine2 flex items-center justify-center overflow-hidden p-3">
              {s.logoUrl
                ? <img src={s.logoUrl} alt="Current logo" className="max-h-full max-w-full object-contain" />
                : <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">Default mark</span>}
            </div>
            <div className="flex flex-col items-start gap-2.5">
              <label className={`btn-line py-2.5 cursor-pointer ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
                {uploading ? <Spinner className="w-4 h-4" /> : <Icon name="image" className="w-4 h-4" />}
                {uploading ? "Uploading…" : s.logoUrl ? "Replace logo" : "Upload logo"}
                <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" className="hidden" onChange={onLogoFile} disabled={uploading} />
              </label>
              {s.logoUrl && (
                <button onClick={() => { F({ logoUrl: "" }); toast("Logo removed — save to revert to the default mark.", "info"); }}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e88b76] hover:underline cursor-pointer">
                  Remove logo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ---- favicon (browser tab icon) ---- */}
        <div className="card-dark p-6 border-glacier/40">
          <h3 className="display text-lg text-snow mb-1 flex items-center gap-3">
            <span className="w-1.5 h-5 bg-glacier rounded-full" /> Favicon — browser tab icon
          </h3>
          <p className="text-sm text-fog leading-relaxed mb-4">
            The small icon shown in the browser tab and bookmarks. Upload a file or paste a link — it swaps live the moment you save.
          </p>
          <div className="flex flex-wrap gap-2 mb-5">
            {([
              ["size", "64–128 px · square"],
              ["format", "ICO, PNG or SVG"],
              ["background", "solid or transparent — avoid fine detail"],
              ["weight", "under 512 KB"],
            ] as const).map(([k, v]) => (
              <span key={k} className="inline-flex items-center gap-2 font-mono text-[10px] px-2.5 py-1.5 rounded-md bg-pine2 border border-line text-fog">
                <span className="uppercase tracking-[0.18em] text-glacier/90">{k}</span>
                <span className="text-mist">{v}</span>
              </span>
            ))}
          </div>

          <div className="grid md:grid-cols-[260px_1fr] gap-6 items-start">
            {/* browser-tab preview */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog mb-2">Tab preview</p>
              <div className="rounded-t-lg rounded-b-md border border-line bg-ink/40 p-2">
                <div className="flex items-center gap-1.5 px-2 pt-1 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-flame/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-saffron/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-ok/70" />
                </div>
                <div className="flex items-center gap-2 px-2.5 py-2 rounded-md bg-pine2 border border-line max-w-[210px]">
                  <img src={(s.faviconUrl || "").trim() || DEFAULT_FAVICON} alt="Favicon preview" className="w-4 h-4 rounded-sm object-contain shrink-0" />
                  <span className="font-body text-[11px] text-mist truncate">Paila Nepal - Where your Nepal…</span>
                </div>
              </div>
            </div>

            {/* controls */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className={`btn-line py-2.5 cursor-pointer ${favUploading ? "opacity-60 pointer-events-none" : ""}`}>
                  {favUploading ? <Spinner className="w-4 h-4" /> : <Icon name="image" className="w-4 h-4" />}
                  {favUploading ? "Uploading…" : "Upload favicon"}
                  <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/x-icon" className="hidden" onChange={onFaviconFile} disabled={favUploading} />
                </label>
                {s.faviconUrl && (
                  <button onClick={() => { F({ faviconUrl: "" }); toast("Favicon removed — save to revert to the brand mark.", "info"); }}
                    className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e88b76] hover:underline cursor-pointer">
                    Reset to brand mark
                  </button>
                )}
              </div>
              <label className="block">
                <span className="label-dark">…or paste an image link</span>
                <input
                  className="input-dark font-mono text-xs"
                  value={s.faviconUrl || ""}
                  onChange={(e) => F({ faviconUrl: e.target.value })}
                  placeholder="https://yourdomain.com/favicon.png"
                />
              </label>
              <p className="text-[11px] text-fog leading-relaxed">
                Tip: reuse your uploaded logo if it's square — or keep the navy-and-orange brand mark.
              </p>
            </div>
          </div>
        </div>

        {/* ---- announcement bar ---- */}
        <div className="card-dark p-6 border-glacier/40">
          <div className="flex items-center justify-between gap-4 mb-1">
            <h3 className="display text-lg text-snow flex items-center gap-3">
              <span className="w-1.5 h-5 bg-glacier rounded-full" /> Announcement bar
            </h3>
            <Switch on={sec.ticker} onChange={(v) => F({ sections: { ...sec, ticker: v } })} label="Toggle announcement bar" />
          </div>
          <p className="text-sm text-fog leading-relaxed mb-4">The strip above the header. Fully dynamic — message, and the contact details beside it come from the section below.</p>
          <label className="block"><span className="label-dark">Message</span>
            <input className="input-dark" value={s.tickerText} onChange={(e) => F({ tickerText: e.target.value })} /></label>
          <div className={`mt-4 rounded-md border overflow-hidden transition-opacity duration-300 ${sec.ticker ? "border-line" : "opacity-40 border-line/50"}`}>
            <div className="bg-ink px-4 py-2.5 flex items-center gap-3 font-mono text-[11px] tracking-wider text-fog">
              <span className="w-1.5 h-1.5 rounded-full bg-saffron pulse-dot shrink-0" />
              <span className="text-mist truncate">{s.tickerText || "Your announcement…"}</span>
              <span className="ml-auto hidden sm:flex items-center gap-2 shrink-0"><Icon name="phone" className="w-3 h-3" /> {s.phone}</span>
            </div>
            <p className="bg-pine px-4 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-fog/70">Live preview {sec.ticker ? "· visible" : "· hidden"}</p>
          </div>
        </div>

        <Section title="Identity">
          <label className="block"><span className="label-dark">Site name</span><input className="input-dark" value={s.siteName} onChange={(e) => F({ siteName: e.target.value })} /></label>
          <label className="block"><span className="label-dark">Tagline</span><input className="input-dark" value={s.tagline} onChange={(e) => F({ tagline: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">License / registration line (footer + stamp)</span><input className="input-dark" value={s.license} onChange={(e) => F({ license: e.target.value })} /></label>
        </Section>

        <Section title="Homepage hero">
          <label className="block sm:col-span-2"><span className="label-dark">Kicker line</span><input className="input-dark" value={s.heroKicker} onChange={(e) => F({ heroKicker: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">Headline</span><input className="input-dark" value={s.heroTitle} onChange={(e) => F({ heroTitle: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">Intro paragraph</span><textarea rows={3} className="input-dark resize-y" value={s.heroSub} onChange={(e) => F({ heroSub: e.target.value })} /></label>
          <HeroImageControl s={s} F={F} />
        </Section>

        <Section title="Contact — the Chabahil desk">
          <label className="block"><span className="label-dark">Phone</span><input className="input-dark" value={s.phone} onChange={(e) => F({ phone: e.target.value })} /></label>
          <label className="block"><span className="label-dark">WhatsApp (digits, with country code)</span><input className="input-dark" value={s.whatsapp} onChange={(e) => F({ whatsapp: e.target.value })} /></label>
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
                    onChange={(e) => F({ whyPoints: s.whyPoints.map((x, k) => (k === i ? { ...x, icon: e.target.value } : x)) })}>
                    {WHY_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                  <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
                </div>
                <div className="space-y-2.5">
                  <input className="input-dark" value={w.title} onChange={(e) => F({ whyPoints: s.whyPoints.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)) })} placeholder="Point title" />
                  <textarea rows={2} className="input-dark resize-none" value={w.desc} onChange={(e) => F({ whyPoints: s.whyPoints.map((x, k) => (k === i ? { ...x, desc: e.target.value } : x)) })} placeholder="One or two sentences" />
                </div>
              </div>
            ))}
            <button onClick={() => F({ whyPoints: [...(s.whyPoints || []), { icon: "shield", title: "", desc: "" }] })}
              className="btn-line py-2 text-sm"><Icon name="plus" className="w-4 h-4" /> Add point</button>
          </div>
        </div>

        {/* ---- whole-website visibility ---- */}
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
                        const next = { ...sec };
                        g.items.forEach((i) => { (next as unknown as Record<string, boolean>)[i.key] = !allOn; });
                        F({ sections: next });
                      }}
                      className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-2 rounded-md border transition-colors cursor-pointer ${allOn ? "border-line text-fog hover:text-snow hover:border-snow/40" : `${tone.text} ${tone.soft} border-transparent hover:brightness-125`}`}
                    >
                      {allOn ? "Hide all" : "Show all"}
                    </button>
                  </div>
                  <ul>
                    {g.items.map((m, i) => (
                      <li key={m.key} className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors duration-300 ${i > 0 ? "border-t border-line/60" : ""} ${sec[m.key] ? "" : "opacity-70"}`}>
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
