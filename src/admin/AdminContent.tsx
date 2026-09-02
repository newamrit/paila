import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { Spinner, toast } from "../components/shared";
import { PageHead } from "./Admin";
import { useSite } from "../App";
import {
  fetchSettings, updateSettings, uploadLogo,
  DEFAULT_ABOUT, DEFAULT_CONTACT, DEFAULT_INTROS, DEFAULT_TESTIMONIALS, DEFAULT_CTA,
  DEFAULT_HOME_HEADINGS, DEFAULT_MARQUEE_ITEMS, DEFAULT_FAQS,
  DEFAULT_FOOTER_BLURB, DEFAULT_FOOTER_CREDIT, DEFAULT_CTA_LABEL, DEFAULT_MAP_EMBED, toMapEmbed,
  DEFAULT_STAMP_TEXT, resolveStampText,
  DEFAULT_LABELS, SOCIAL_ICONS,
} from "../lib/data";
import type {
  Settings, AboutContent, ContactContent, PageIntros, Testimonial, HomeHeadings, Faq,
  ValueItem, Milestone, TeamMember, PageIntro, SiteLabels, Zone,
} from "../lib/data";

const TABS = [
  { id: "about", label: "About page", icon: "compass" as const },
  { id: "contact", label: "Contact page", icon: "mapPin" as const },
  { id: "home", label: "Homepage", icon: "globe" as const },
  { id: "faqs", label: "FAQs", icon: "doc" as const },
  { id: "intros", label: "Page intros", icon: "edit" as const },
  { id: "footer", label: "Footer & labels", icon: "flag" as const },
  { id: "labels", label: "Site labels", icon: "edit" as const },
];

/* Grouped, human-readable map of every editable site label. */
const LABEL_GROUPS: { title: string; fields: { key: keyof SiteLabels; label: string }[] }[] = [
  {
    title: "Navigation menu",
    fields: [
      { key: "navHome", label: "Home link" },
      { key: "navPackages", label: "Packages link" },
      { key: "navBlogs", label: "Blogs link" },
      { key: "navAbout", label: "About link" },
      { key: "navContact", label: "Contact link" },
    ],
  },
  {
    title: "Hero section",
    fields: [
      { key: "heroExploreBtn", label: "Primary hero button" },
      { key: "heroStoryBtn", label: "Secondary hero button" },
    ],
  },
  {
    title: "Search widget",
    fields: [
      { key: "searchPlaceholder", label: "Search placeholder" },
      { key: "searchFindBtn", label: "Search button" },
      { key: "searchEmpty", label: "No-results message" },
    ],
  },
  {
    title: "Section buttons",
    fields: [
      { key: "allPackagesBtn", label: "Featured “All packages” button" },
      { key: "customQuoteBtn", label: "Programs “custom quote” button" },
      { key: "askAnythingBtn", label: "FAQ “ask us” button" },
    ],
  },
  {
    title: "Stats captions",
    fields: [
      { key: "statYears", label: "Years caption" },
      { key: "statTravellers", label: "Travellers caption" },
      { key: "statRoutes", label: "Routes caption" },
      { key: "statSuccess", label: "Success caption" },
    ],
  },
  {
    title: "Footer headings",
    fields: [
      { key: "footerExplore", label: "Explore column" },
      { key: "footerTrails", label: "Top trails column" },
      { key: "footerFindUs", label: "Find us column" },
    ],
  },
];

const VALUE_ICONS = ["shield", "users", "heart", "phone", "compass", "globe", "flag", "route", "star", "check"];
const TEAM_COLORS = ["#F35500", "#012871", "#C8452C", "#4C7C59", "#8FB8C9"];
const ZONE_ICONS = ["mountain", "route", "compass", "flag", "globe", "users", "star", "heart"];

const HEADINGS_META: { key: keyof HomeHeadings; label: string }[] = [
  { key: "featured", label: "Featured trails" },
  { key: "programs", label: "Customized programs" },
  { key: "whyUs", label: "Why choose us" },
  { key: "testimonials", label: "Testimonials" },
  { key: "faq", label: "FAQ" },
  { key: "homeBlogs", label: "Blog preview" },
];

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="card-dark p-6">
      <h3 className="display text-lg text-snow flex items-center gap-3">
        <span className="w-1.5 h-5 bg-saffron rounded-full" /> {title}
      </h3>
      {hint && <p className="mt-1.5 mb-5 text-[12px] text-fog leading-relaxed">{hint}</p>}
      {!hint && <div className="mb-5" />}
      {children}
    </div>
  );
}

/** Tiny upload button that pushes an image through the logo uploader and returns its URL. */
function UploadBtn({ onDone, label = "Upload" }: { onDone: (url: string) => void; label?: string }) {
  const [busy, setBusy] = useState(false);
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("Please choose an image file (PNG, JPG, SVG or WebP).", "err"); return; }
    if (file.size > 1.5 * 1024 * 1024) { toast("Keep it under 1.5 MB.", "err"); return; }
    setBusy(true);
    try {
      const url = await uploadLogo(file);
      onDone(url);
      toast("Image ready — hit “Save changes” to publish.", "ok");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Upload failed.", "err");
    } finally {
      setBusy(false);
    }
  };
  return (
    <label className={`btn-line py-2 text-sm cursor-pointer shrink-0 ${busy ? "opacity-60 pointer-events-none" : ""}`}>
      {busy ? <Spinner className="w-4 h-4" /> : <Icon name="image" className="w-4 h-4" />} {busy ? "Uploading…" : label}
      <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" className="hidden" onChange={onFile} disabled={busy} />
    </label>
  );
}

/** Ring-text editor for the rotating stamp, with a live spinning preview. */
function StampTextEditor({ settings, onChange }: { settings: Settings; onChange: (v: string) => void }) {
  const value = settings.stampText ?? "";
  const resolved = resolveStampText({ ...settings, stampText: value || DEFAULT_STAMP_TEXT });
  return (
    <div className="flex flex-wrap items-center gap-6">
      {/* live preview — an actual spinning ring */}
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full spin-slow" aria-hidden="true">
          <defs>
            <path id="stampPreviewCircle" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
          </defs>
          <circle cx="100" cy="100" r="92" fill="none" stroke="var(--t-line)" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="56" fill="none" stroke="var(--t-saffron)" strokeWidth="1" strokeDasharray="3 4" opacity="0.8" />
          <text fontFamily="Spline Sans Mono, monospace" fontSize="11" letterSpacing="2.2" fill="var(--t-fog)">
            <textPath href="#stampPreviewCircle">{resolved + " "}</textPath>
          </text>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {settings.stampLogo || settings.logoUrl ? (
            <img src={(settings.stampLogo || settings.logoUrl) as string} alt="" className="w-16 h-16 object-contain rounded-full" />
          ) : (
            <svg viewBox="0 0 64 64" className="w-16 h-16" aria-hidden="true">
              <path d="M8 50 26 18l10 17 8-12 12 27Z" fill="none" stroke="var(--t-saffron)" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="46" cy="16" r="6" fill="var(--t-saffron)" />
            </svg>
          )}
        </div>
      </div>

      <div className="flex-1 min-w-[260px] space-y-3">
        <label className="block">
          <span className="label-dark">Ring text</span>
          <input
            className="input-dark font-mono text-xs"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={DEFAULT_STAMP_TEXT}
          />
        </label>
        <p className="text-[12px] text-fog leading-relaxed">
          Leave empty to use the default. Tokens keep it truthful automatically:{" "}
          <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-pine2 border border-line text-saffron">{"{name}"}</code> inserts the site name,{" "}
          <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-pine2 border border-line text-saffron">{"{year}"}</code> inserts the founding year
          (computed from “years in business” under Settings → Trust numbers).
        </p>
        {value && (
          <button
            onClick={() => { onChange(""); toast("Stamp text reset to the default — save to publish.", "info"); }}
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e88b76] hover:underline cursor-pointer"
          >
            Reset to default
          </button>
        )}
      </div>
    </div>
  );
}

function IntroFields({ v, on }: { v: PageIntro; on: (p: Partial<PageIntro>) => void }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="block"><span className="label-dark">Kicker</span>
        <input className="input-dark" value={v.kicker} onChange={(e) => on({ kicker: e.target.value })} /></label>
      <label className="block"><span className="label-dark">Title <span className="normal-case tracking-normal text-fog/60">(use :: to start the accent)</span></span>
        <input className="input-dark" value={v.title} onChange={(e) => on({ title: e.target.value })} /></label>
      <label className="block sm:col-span-2"><span className="label-dark">Intro paragraph</span>
        <textarea rows={3} className="input-dark resize-y" value={v.sub} onChange={(e) => on({ sub: e.target.value })} /></label>
    </div>
  );
}

function StampEmblemCard({ value, fallback, onChange }: { value: string; fallback: string; onChange: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const shown = value || fallback;
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("Please choose an image file (PNG, JPG, SVG or WebP).", "err"); return; }
    if (file.size > 1.5 * 1024 * 1024) { toast("Keep the emblem under 1.5 MB.", "err"); return; }
    setBusy(true);
    try {
      const url = await uploadLogo(file);
      onChange(url);
      toast("Emblem ready — hit “Save changes” to publish it.", "ok");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Upload failed.", "err");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative w-24 h-24 shrink-0">
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full spin-slow" aria-hidden="true">
          <circle cx="50" cy="50" r="47" fill="none" stroke="var(--t-line)" strokeWidth="1.5" />
          <circle cx="50" cy="50" r="28" fill="none" stroke="var(--t-saffron)" strokeWidth="1" strokeDasharray="3 4" opacity="0.8" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {shown
            ? <img src={shown} alt="Stamp emblem preview" className="w-12 h-12 object-contain rounded-full" />
            : <Icon name="image" className="w-7 h-7 text-fog" />}
        </div>
      </div>
      <div className="flex-1 min-w-[220px] space-y-3">
        <p className="text-[12px] text-fog leading-relaxed">
          {value
            ? "A custom emblem is set for the stamp."
            : fallback
              ? "No dedicated emblem yet — the stamp currently uses your brand logo. Upload one to override it."
              : "No emblem uploaded — the stamp shows the default Paila mark (and will use your brand logo if one is set under Settings)."}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className={`btn-line py-2 text-sm cursor-pointer ${busy ? "opacity-60 pointer-events-none" : ""}`}>
            {busy ? <Spinner className="w-4 h-4" /> : <Icon name="image" className="w-4 h-4" />}
            {busy ? "Uploading…" : value ? "Replace emblem" : "Upload emblem"}
            <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" className="hidden" onChange={onFile} disabled={busy} />
          </label>
          {value && (
            <button onClick={() => { onChange(""); toast("Emblem removed — save to apply.", "info"); }}
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e88b76] hover:underline cursor-pointer">
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminContent() {
  const { refresh } = useSite();
  const [s, setS] = useState<Settings | null>(null);
  const [tab, setTab] = useState("about");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => { fetchSettings().then(setS).catch((e) => toast(e instanceof Error ? e.message : "Load failed", "err")); }, []);

  const about: AboutContent = useMemo(() => ({ ...DEFAULT_ABOUT, ...(s?.about || {}) }), [s]);
  const contact: ContactContent = useMemo(() => ({ ...DEFAULT_CONTACT, ...(s?.contact || {}) }), [s]);
  const intros: PageIntros = useMemo(() => {
    const stored = (s?.pageIntros || {}) as Partial<PageIntros>;
    return {
      packages: { ...DEFAULT_INTROS.packages, ...(stored.packages || {}) },
      blogs: { ...DEFAULT_INTROS.blogs, ...(stored.blogs || {}) },
      gallery: { ...DEFAULT_INTROS.gallery, ...(stored.gallery || {}) },
    };
  }, [s]);
  const testimonials: Testimonial[] = useMemo(() => (s?.testimonials && s.testimonials.length ? s.testimonials : DEFAULT_TESTIMONIALS), [s]);
  const faqs: Faq[] = useMemo(() => (s?.faqs && s.faqs.length ? s.faqs : DEFAULT_FAQS), [s]);
  const headings: HomeHeadings = useMemo(() => ({ ...DEFAULT_HOME_HEADINGS, ...(s?.homeHeadings || {}) }), [s]);
  const marqueeItems = useMemo(() => (s?.marqueeItems && s.marqueeItems.length ? s.marqueeItems : DEFAULT_MARQUEE_ITEMS), [s]);
  const cta = useMemo(() => ({ ...DEFAULT_CTA, ...(s?.cta || {}) }), [s]);

  if (!s) return <div className="flex justify-center py-20 text-fog"><Spinner className="w-8 h-8 text-saffron" /></div>;

  const patch = (p: Partial<Settings>) => { setS((cur) => (cur ? { ...cur, ...p } : cur)); setDirty(true); };
  const setAbout = (p: Partial<AboutContent>) => patch({ about: { ...about, ...p } });
  const setContact = (p: Partial<ContactContent>) => patch({ contact: { ...contact, ...p } });
  const setIntros = (p: Partial<PageIntros>) => patch({ pageIntros: { ...intros, ...p } });
  const setCta = (p: Partial<{ title: string; sub: string }>) => patch({ cta: { ...cta, ...p } });
  const setFaqs = (arr: Faq[]) => patch({ faqs: arr });
  const setTestimonials = (arr: Testimonial[]) => patch({ testimonials: arr });
  const setHeading = (key: keyof HomeHeadings, p: Partial<PageIntro>) =>
    patch({ homeHeadings: { ...headings, [key]: { ...headings[key], ...p } } });
  const setMarquee = (arr: string[]) => patch({ marqueeItems: arr });

  const footerBlurb = s.footerBlurb ?? DEFAULT_FOOTER_BLURB;
  const footerCredit = s.footerCredit ?? DEFAULT_FOOTER_CREDIT;
  const ctaLabel = s.ctaLabel ?? DEFAULT_CTA_LABEL;

  const save = async () => {
    setSaving(true);
    try {
      await updateSettings({ ...s, about, contact, pageIntros: intros, testimonials, faqs, homeHeadings: headings, marqueeItems, cta });
      setDirty(false);
      refresh();
      toast("Page content saved — live on the website.", "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed.", "err");
    } finally {
      setSaving(false);
    }
  };

  const setParagraphs = (arr: string[]) => setAbout({ storyParagraphs: arr });
  const setValues = (arr: ValueItem[]) => setAbout({ values: arr });
  const setTimeline = (arr: Milestone[]) => setAbout({ timeline: arr });
  const setTeam = (arr: TeamMember[]) => setAbout({ team: arr });

  return (
    <div className="max-w-4xl">
      <PageHead title="Page content" sub="Edit the copy on every public page. Titles accept :: to start the saffron accent.">
        <button onClick={save} disabled={saving || !dirty} className="btn-solid disabled:opacity-40 disabled:cursor-not-allowed">
          {saving ? <><Spinner className="w-4 h-4" /> Saving…</> : <><Icon name="check" className="w-4 h-4" /> {dirty ? "Save changes" : "All saved"}</>}
        </button>
      </PageHead>

      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-md font-display font-semibold text-sm border transition-all duration-200 cursor-pointer ${tab === t.id ? "bg-saffron text-coal border-saffron" : "border-line text-fog hover:text-snow hover:border-saffron/50"}`}>
            <Icon name={t.icon} className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {/* ============ ABOUT ============ */}
      {tab === "about" && (
        <div className="space-y-6">
          <Card title="Hero"><IntroFields v={about.hero} on={(p) => setAbout({ hero: { ...about.hero, ...p } })} /></Card>

          <Card title="Our story" hint="The image, headline and paragraphs shown beside it.">
            <div className="grid sm:grid-cols-[1fr_140px] gap-4 items-start">
              <div>
                <label className="block"><span className="label-dark">Section kicker</span>
                  <input className="input-dark" value={about.storyKicker || "Our story"} onChange={(e) => setAbout({ storyKicker: e.target.value })} /></label>
                <label className="block mt-4"><span className="label-dark">Story image URL</span>
                  <input className="input-dark font-mono text-xs" value={about.storyImage} onChange={(e) => setAbout({ storyImage: e.target.value })} /></label>
              </div>
              <div className="rounded-md overflow-hidden border border-line h-[92px]">
                <img src={about.storyImage} alt="" className="w-full h-full object-cover" />
              </div>
            </div>
            <label className="block mt-4"><span className="label-dark">Story title <span className="normal-case tracking-normal text-fog/60">(use :: for accent)</span></span>
              <input className="input-dark" value={about.storyTitle} onChange={(e) => setAbout({ storyTitle: e.target.value })} /></label>
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="label-dark mb-0">Paragraphs</span>
                <button onClick={() => setParagraphs([...about.storyParagraphs, ""])}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-saffron hover:text-snow flex items-center gap-1.5 transition-colors cursor-pointer">
                  <Icon name="plus" className="w-3.5 h-3.5" /> Add paragraph
                </button>
              </div>
              <div className="space-y-2">
                {about.storyParagraphs.map((p, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <textarea rows={3} className="input-dark resize-y" value={p}
                      onChange={(e) => setParagraphs(about.storyParagraphs.map((x, k) => (k === i ? e.target.value : x)))} />
                    <button onClick={() => setParagraphs(about.storyParagraphs.filter((_, k) => k !== i))}
                      className="w-9 h-9 mt-1 shrink-0 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove paragraph">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card title="Mission, Vision & Philosophy" hint="Three statements joined by a dotted trail on the About page. Use :: in the section title for the saffron accent.">
            <label className="block mb-4"><span className="label-dark">Section kicker</span>
              <input className="input-dark" value={about.mvKicker || "Mission, Vision & Philosophy"} onChange={(e) => setAbout({ mvKicker: e.target.value })} /></label>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 rounded-md bg-pine2 border border-saffron/40">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-saffron mb-3 flex items-center gap-2"><Icon name="compass" className="w-4 h-4" /> Mission</p>
                <label className="block"><span className="label-dark">Heading</span>
                  <input className="input-dark" value={about.missionTitle || ""} onChange={(e) => setAbout({ missionTitle: e.target.value })} /></label>
                <label className="block mt-3"><span className="label-dark">Statement</span>
                  <textarea rows={5} className="input-dark resize-y" value={about.missionText || ""} onChange={(e) => setAbout({ missionText: e.target.value })} /></label>
              </div>
              <div className="p-4 rounded-md bg-pine2 border border-glacier/40">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-glacier mb-3 flex items-center gap-2"><Icon name="mountain" className="w-4 h-4" /> Vision</p>
                <label className="block"><span className="label-dark">Heading</span>
                  <input className="input-dark" value={about.visionTitle || ""} onChange={(e) => setAbout({ visionTitle: e.target.value })} /></label>
                <label className="block mt-3"><span className="label-dark">Statement</span>
                  <textarea rows={5} className="input-dark resize-y" value={about.visionText || ""} onChange={(e) => setAbout({ visionText: e.target.value })} /></label>
              </div>
              <div className="p-4 rounded-md bg-pine2 border border-sage/40">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ok mb-3 flex items-center gap-2"><Icon name="route" className="w-4 h-4" /> Philosophy</p>
                <label className="block"><span className="label-dark">Heading</span>
                  <input className="input-dark" value={about.philosophyTitle || ""} onChange={(e) => setAbout({ philosophyTitle: e.target.value })} /></label>
                <label className="block mt-3"><span className="label-dark">Statement</span>
                  <textarea rows={5} className="input-dark resize-y" value={about.philosophyText || ""} onChange={(e) => setAbout({ philosophyText: e.target.value })} /></label>
              </div>
            </div>
          </Card>

          <Card title="Values" hint="The “what we won't compromise” cards.">
            <label className="block mb-4"><span className="label-dark">Section kicker</span>
              <input className="input-dark" value={about.valuesKicker || ""} onChange={(e) => setAbout({ valuesKicker: e.target.value })} /></label>
            <label className="block mb-4"><span className="label-dark">Section title</span>
              <input className="input-dark" value={about.valuesTitle} onChange={(e) => setAbout({ valuesTitle: e.target.value })} /></label>
            <div className="space-y-3">
              {about.values.map((v, i) => (
                <div key={i} className="grid sm:grid-cols-[130px_1fr_1fr_36px] gap-2 p-3 rounded-md bg-pine2 border border-line items-center">
                  <select className="input-dark py-2.5 cursor-pointer" value={v.icon}
                    onChange={(e) => setValues(about.values.map((x, k) => (k === i ? { ...x, icon: e.target.value } : x)))}>
                    {VALUE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                  <input className="input-dark py-2.5" placeholder="Title" value={v.title}
                    onChange={(e) => setValues(about.values.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)))} />
                  <input className="input-dark py-2.5" placeholder="Description" value={v.desc}
                    onChange={(e) => setValues(about.values.map((x, k) => (k === i ? { ...x, desc: e.target.value } : x)))} />
                  <button onClick={() => setValues(about.values.filter((_, k) => k !== i))}
                    className="w-9 h-9 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove value">
                    <Icon name="trash" className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button onClick={() => setValues([...about.values, { icon: "shield", title: "", desc: "" }])}
                className="btn-line py-2 text-sm"><Icon name="plus" className="w-4 h-4" /> Add value</button>
            </div>
          </Card>

          <Card title="Timeline" hint="Milestones on the vertical line.">
            <label className="block mb-4"><span className="label-dark">Section kicker</span>
              <input className="input-dark" value={about.timelineKicker || ""} onChange={(e) => setAbout({ timelineKicker: e.target.value })} /></label>
            <label className="block mb-4"><span className="label-dark">Section title</span>
              <input className="input-dark" value={about.timelineTitle} onChange={(e) => setAbout({ timelineTitle: e.target.value })} /></label>
            <div className="space-y-3">
              {about.timeline.map((m, i) => (
                <div key={i} className="grid sm:grid-cols-[90px_1fr_1fr_36px] gap-2 p-3 rounded-md bg-pine2 border border-line items-center">
                  <input className="input-dark py-2.5 font-mono text-xs" placeholder="Year" value={m.y}
                    onChange={(e) => setTimeline(about.timeline.map((x, k) => (k === i ? { ...x, y: e.target.value } : x)))} />
                  <input className="input-dark py-2.5" placeholder="Title" value={m.t}
                    onChange={(e) => setTimeline(about.timeline.map((x, k) => (k === i ? { ...x, t: e.target.value } : x)))} />
                  <input className="input-dark py-2.5" placeholder="Description" value={m.d}
                    onChange={(e) => setTimeline(about.timeline.map((x, k) => (k === i ? { ...x, d: e.target.value } : x)))} />
                  <button onClick={() => setTimeline(about.timeline.filter((_, k) => k !== i))}
                    className="w-9 h-9 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove milestone">
                    <Icon name="trash" className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button onClick={() => setTimeline([...about.timeline, { y: "2026", t: "", d: "" }])}
                className="btn-line py-2 text-sm"><Icon name="plus" className="w-4 h-4" /> Add milestone</button>
            </div>
          </Card>

          <Card title="Discover Nepal Differently" hint="The altitude cross-section below the milestones — one band per altitude zone, linked to matching package categories.">
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <label className="block"><span className="label-dark">Section kicker</span>
                <input className="input-dark" value={about.zonesKicker || ""} onChange={(e) => setAbout({ zonesKicker: e.target.value })} placeholder="Beyond the postcard" /></label>
              <label className="block"><span className="label-dark">Section title <span className="normal-case tracking-normal text-fog/60">(use :: for the accent)</span></span>
                <input className="input-dark" value={about.zonesTitle || ""} onChange={(e) => setAbout({ zonesTitle: e.target.value })} placeholder="Discover Nepal ::Differently." /></label>
            </div>
            <div className="space-y-3">
              {(about.zones || []).map((z, i) => (
                <div key={i} className="p-4 rounded-md bg-pine2 border border-line space-y-2.5">
                  <div className="grid sm:grid-cols-[150px_1fr_140px_36px] gap-2 items-center">
                    <input className="input-dark py-2.5 font-mono text-xs" placeholder="Altitude range" value={z.range}
                      onChange={(e) => setAbout({ zones: (about.zones || []).map((x, k) => (k === i ? { ...x, range: e.target.value } : x)) })} />
                    <input className="input-dark py-2.5" placeholder="Zone title" value={z.title}
                      onChange={(e) => setAbout({ zones: (about.zones || []).map((x, k) => (k === i ? { ...x, title: e.target.value } : x)) })} />
                    <select className="input-dark py-2.5 cursor-pointer" value={ZONE_ICONS.includes(z.icon) ? z.icon : "mountain"}
                      onChange={(e) => setAbout({ zones: (about.zones || []).map((x, k) => (k === i ? { ...x, icon: e.target.value } : x)) })}>
                      {ZONE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                    </select>
                    <button onClick={() => setAbout({ zones: (about.zones || []).filter((_, k) => k !== i) })}
                      className="w-9 h-9 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove zone">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea rows={2} className="input-dark resize-y" placeholder="Zone description" value={z.desc}
                    onChange={(e) => setAbout({ zones: (about.zones || []).map((x, k) => (k === i ? { ...x, desc: e.target.value } : x)) })} />
                  <label className="block"><span className="label-dark">Linked package categories — comma separated</span>
                    <input className="input-dark py-2.5 font-mono text-xs" placeholder="Trekking, Adventure" value={(z.tags || []).join(", ")}
                      onChange={(e) => setAbout({ zones: (about.zones || []).map((x, k) => (k === i ? { ...x, tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) } : x)) })} />
                  </label>
                </div>
              ))}
              <button
                onClick={() => setAbout({ zones: [...(about.zones || []), { range: "100 – 1,000 m", title: "", icon: "compass", desc: "", tags: [] }] })}
                className="btn-line py-2 text-sm"><Icon name="plus" className="w-4 h-4" /> Add altitude zone</button>
            </div>
          </Card>

          <Card title="Team" hint="The crew cards with avatar initials.">
            <label className="block mb-4"><span className="label-dark">Section kicker</span>
              <input className="input-dark" value={about.teamKicker || ""} onChange={(e) => setAbout({ teamKicker: e.target.value })} /></label>
            <label className="block mb-4"><span className="label-dark">Section title</span>
              <input className="input-dark" value={about.teamTitle} onChange={(e) => setAbout({ teamTitle: e.target.value })} /></label>
            <div className="space-y-3">
              {about.team.map((m, i) => (
                <div key={i} className="p-3 rounded-md bg-pine2 border border-line space-y-2">
                  <div className="grid sm:grid-cols-[1fr_1fr_150px_36px] gap-2 items-center">
                    <input className="input-dark py-2.5" placeholder="Name" value={m.n}
                      onChange={(e) => setTeam(about.team.map((x, k) => (k === i ? { ...x, n: e.target.value } : x)))} />
                    <input className="input-dark py-2.5" placeholder="Role" value={m.r}
                      onChange={(e) => setTeam(about.team.map((x, k) => (k === i ? { ...x, r: e.target.value } : x)))} />
                    <div className="flex gap-1.5">
                      {TEAM_COLORS.map((col) => (
                        <button key={col} onClick={() => setTeam(about.team.map((x, k) => (k === i ? { ...x, c: col } : x)))}
                          className={`w-7 h-7 rounded-md border-2 transition-transform cursor-pointer ${m.c === col ? "border-snow scale-110" : "border-transparent opacity-60 hover:opacity-100"}`}
                          style={{ background: col }} aria-label={`Avatar color ${col}`} />
                      ))}
                    </div>
                    <button onClick={() => setTeam(about.team.filter((_, k) => k !== i))}
                      className="w-9 h-9 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove member">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                  <input className="input-dark py-2.5" placeholder="Short bio" value={m.b}
                    onChange={(e) => setTeam(about.team.map((x, k) => (k === i ? { ...x, b: e.target.value } : x)))} />

                  {/* photo */}
                  <div className="flex items-center gap-3">
                    <span className="relative w-12 h-12 shrink-0 rounded-full overflow-hidden border-2" style={{ borderColor: m.c }}>
                      {m.photo ? (
                        <img src={m.photo} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="w-full h-full flex items-center justify-center font-display font-bold text-sm text-coal" style={{ background: m.c }}>
                          {(m.n || "?").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </span>
                    <input className="input-dark py-2.5 font-mono text-xs flex-1" placeholder="Photo URL (or upload) — leave empty for initials" value={m.photo || ""}
                      onChange={(e) => setTeam(about.team.map((x, k) => (k === i ? { ...x, photo: e.target.value } : x)))} />
                    <UploadBtn label="Photo" onDone={(url) => setTeam(about.team.map((x, k) => (k === i ? { ...x, photo: url } : x)))} />
                  </div>

                  {/* socials */}
                  <div className="rounded-md bg-ink/40 border border-line/60 p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">Social links</span>
                      <button onClick={() => setTeam(about.team.map((x, k) => (k === i ? { ...x, socials: [...(x.socials || []), { icon: "instagram", url: "" }] } : x)))}
                        className="font-mono text-[10px] uppercase tracking-[0.14em] text-saffron hover:text-snow flex items-center gap-1 transition-colors cursor-pointer">
                        <Icon name="plus" className="w-3 h-3" /> Add
                      </button>
                    </div>
                    {(m.socials || []).length === 0 ? (
                      <p className="text-[11px] text-fog/70">No social links yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {(m.socials || []).map((s, j) => (
                          <div key={j} className="flex gap-2 items-center">
                            <select className="input-dark py-2 w-32 cursor-pointer" value={SOCIAL_ICONS.includes(s.icon) ? s.icon : "globe"}
                              onChange={(e) => setTeam(about.team.map((x, k) => (k === i ? { ...x, socials: (x.socials || []).map((y, z) => (z === j ? { ...y, icon: e.target.value } : y)) } : x)))}>
                              {SOCIAL_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                            </select>
                            <input className="input-dark py-2 font-mono text-xs flex-1" placeholder="https://…" value={s.url}
                              onChange={(e) => setTeam(about.team.map((x, k) => (k === i ? { ...x, socials: (x.socials || []).map((y, z) => (z === j ? { ...y, url: e.target.value } : y)) } : x)))} />
                            <button onClick={() => setTeam(about.team.map((x, k) => (k === i ? { ...x, socials: (x.socials || []).filter((_, z) => z !== j) } : x)))}
                              className="w-9 h-9 shrink-0 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove link">
                              <Icon name="trash" className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <button onClick={() => setTeam([...about.team, { n: "", r: "", b: "", c: TEAM_COLORS[0] }])}
                className="btn-line py-2 text-sm"><Icon name="plus" className="w-4 h-4" /> Add member</button>
            </div>
          </Card>
        </div>
      )}

      {/* ============ CONTACT ============ */}
      {tab === "contact" && (
        <div className="space-y-6">
          <Card title="Hero"><IntroFields v={contact.hero} on={(p) => setContact({ hero: { ...contact.hero, ...p } })} /></Card>

          <Card title="Location map" hint="Paste any Google Maps link — a place link, a search URL, or an embed code — and it is converted into a live map automatically. Leave it empty to show the illustrated map instead.">
            <label className="block"><span className="label-dark">Google Maps link / embed URL</span>
              <input className="input-dark font-mono text-xs" value={contact.mapEmbed || ""} onChange={(e) => setContact({ mapEmbed: e.target.value })}
                placeholder="https://www.google.com/maps/place/…" /></label>
            <div className="flex flex-wrap items-center gap-4 mt-4">
              <button onClick={() => { setContact({ mapEmbed: DEFAULT_MAP_EMBED }); toast("Pointed at Chabahil, Kathmandu — save to publish.", "ok"); }}
                className="btn-line py-2 text-sm"><Icon name="mapPin" className="w-4 h-4" /> Use Chabahil location</button>
              {contact.mapEmbed ? (
                <button onClick={() => { setContact({ mapEmbed: "" }); toast("Map removed — the illustrated map will show. Save to publish.", "info"); }}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e88b76] hover:underline cursor-pointer">
                  Remove map
                </button>
              ) : null}
            </div>
            {toMapEmbed(contact.mapEmbed || "") && (
              <div className="mt-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog mb-2">Live preview</p>
                <div className="rounded-md overflow-hidden border border-line">
                  <iframe title="Map preview" src={toMapEmbed(contact.mapEmbed || "")} loading="lazy" className="w-full h-52 border-0 grayscale-[30%]" />
                </div>
              </div>
            )}
          </Card>

          <Card title="Details">
            <label className="block"><span className="label-dark">Map caption</span>
              <input className="input-dark" value={contact.mapNote} onChange={(e) => setContact({ mapNote: e.target.value })} /></label>
            <label className="block mt-4"><span className="label-dark">Form heading</span>
              <input className="input-dark" value={contact.formTitle} onChange={(e) => setContact({ formTitle: e.target.value })} /></label>
          </Card>
        </div>
      )}

      {/* ============ HOMEPAGE ============ */}
      {tab === "home" && (
        <div className="space-y-6">
          <Card title="Rotating stamp — Why choose us" hint="The registration stamp on the Why-choose-us block: edit the circular text and the centre emblem. Changes preview live as you type.">
            <StampTextEditor settings={s} onChange={(v) => patch({ stampText: v })} />
            <div className="mt-6 pt-5 border-t border-line/60">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog mb-3">Centre emblem</p>
              <StampEmblemCard value={s.stampLogo || ""} fallback={s.logoUrl || ""} onChange={(url) => patch({ stampLogo: url })} />
            </div>
          </Card>

          <Card title="Section headings" hint="Kicker, title and intro line for each homepage block. Use :: in the title to start the saffron accent.">
            <div className="space-y-5">
              {HEADINGS_META.map((h) => (
                <div key={h.key} className="p-4 rounded-md bg-pine2 border border-line">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-saffron mb-3">{h.label}</p>
                  <IntroFields v={headings[h.key]} on={(p) => setHeading(h.key, p)} />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Destination ticker" hint="The scrolling strip below the hero — one item per line.">
            <textarea rows={6} className="input-dark resize-y font-mono text-xs"
              value={marqueeItems.join("\n")}
              onChange={(e) => setMarquee(e.target.value.split("\n"))} />
          </Card>

          <Card title="Call-to-action band" hint="The saffron band above the footer.">
            <label className="block"><span className="label-dark">Title (use :: for the accent)</span>
              <input className="input-dark" value={cta.title} onChange={(e) => setCta({ title: e.target.value })} /></label>
            <label className="block mt-4"><span className="label-dark">Supporting line</span>
              <textarea rows={2} className="input-dark resize-y" value={cta.sub} onChange={(e) => setCta({ sub: e.target.value })} /></label>
          </Card>

          <Card title="Testimonials" hint="Traveller quotes shown in the rotating carousel.">
            <div className="space-y-3">
              {testimonials.map((t, i) => (
                <div key={i} className="p-3 rounded-md bg-pine2 border border-line space-y-2">
                  <textarea rows={3} className="input-dark resize-y" placeholder="Quote" value={t.q}
                    onChange={(e) => setTestimonials(testimonials.map((x, k) => (k === i ? { ...x, q: e.target.value } : x)))} />
                  <div className="grid sm:grid-cols-[1fr_1fr_90px_36px] gap-2 items-center">
                    <input className="input-dark py-2.5" placeholder="Name" value={t.n}
                      onChange={(e) => setTestimonials(testimonials.map((x, k) => (k === i ? { ...x, n: e.target.value } : x)))} />
                    <input className="input-dark py-2.5" placeholder="Country · trip" value={t.c}
                      onChange={(e) => setTestimonials(testimonials.map((x, k) => (k === i ? { ...x, c: e.target.value } : x)))} />
                    <select className="input-dark py-2.5 cursor-pointer" value={t.r}
                      onChange={(e) => setTestimonials(testimonials.map((x, k) => (k === i ? { ...x, r: +e.target.value } : x)))}>
                      {[5, 4, 3].map((n) => <option key={n} value={n}>{n} ★</option>)}
                    </select>
                    <button onClick={() => setTestimonials(testimonials.filter((_, k) => k !== i))}
                      className="w-9 h-9 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove quote">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              <button onClick={() => setTestimonials([...testimonials, { q: "", n: "", c: "", r: 5 }])}
                className="btn-line py-2 text-sm"><Icon name="plus" className="w-4 h-4" /> Add quote</button>
            </div>
          </Card>
        </div>
      )}

      {/* ============ FAQS ============ */}
      {tab === "faqs" && (
        <div className="space-y-6">
          <Card title="Frequently asked questions" hint="These appear in the accordion on the homepage. Question on top, answer below.">
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <div key={i} className="p-3 rounded-md bg-pine2 border border-line space-y-2">
                  <div className="flex gap-2 items-center">
                    <span className="font-mono text-[10px] text-fog shrink-0 w-6">Q{i + 1}</span>
                    <input className="input-dark py-2.5" placeholder="Question" value={f.q}
                      onChange={(e) => setFaqs(faqs.map((x, k) => (k === i ? { ...x, q: e.target.value } : x)))} />
                    <button onClick={() => setFaqs(faqs.filter((_, k) => k !== i))}
                      className="w-9 h-9 shrink-0 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove question">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea rows={3} className="input-dark resize-y" placeholder="Answer" value={f.a}
                    onChange={(e) => setFaqs(faqs.map((x, k) => (k === i ? { ...x, a: e.target.value } : x)))} />
                </div>
              ))}
              <button onClick={() => setFaqs([...faqs, { q: "", a: "" }])}
                className="btn-line py-2 text-sm"><Icon name="plus" className="w-4 h-4" /> Add question</button>
            </div>
          </Card>
        </div>
      )}

      {/* ============ PAGE INTROS ============ */}
      {tab === "intros" && (
        <div className="space-y-6">
          <Card title="Packages page hero"><IntroFields v={intros.packages} on={(p) => setIntros({ packages: { ...intros.packages, ...p } })} /></Card>
          <Card title="Gallery page hero"><IntroFields v={intros.gallery} on={(p) => setIntros({ gallery: { ...intros.gallery, ...p } })} /></Card>
          <Card title="Blogs page hero"><IntroFields v={intros.blogs} on={(p) => setIntros({ blogs: { ...intros.blogs, ...p } })} /></Card>
        </div>
      )}

      {/* ============ FOOTER & LABELS ============ */}
      {tab === "footer" && (
        <div className="space-y-6">
          <Card title="Footer" hint="The short paragraph under the logo and the closing credit line. Use ♥ in the credit to get the flame-coloured heart.">
            <label className="block"><span className="label-dark">Footer blurb</span>
              <textarea rows={3} className="input-dark resize-y" value={footerBlurb} onChange={(e) => patch({ footerBlurb: e.target.value })} /></label>
            <label className="block mt-4"><span className="label-dark">Credit line</span>
              <input className="input-dark" value={footerCredit} onChange={(e) => patch({ footerCredit: e.target.value })} /></label>
          </Card>
          <Card title="Header booking button" hint="The label of the saffron button in the navigation bar.">
            <label className="block"><span className="label-dark">Button label</span>
              <input className="input-dark" value={ctaLabel} onChange={(e) => patch({ ctaLabel: e.target.value })} /></label>
          </Card>
        </div>
      )}

      {/* ============ SITE LABELS ============ */}
      {tab === "labels" && (
        <div className="space-y-6">
          <Card title="Site labels" hint="Every piece of hard-coded copy on the public site — navigation, hero buttons, search, section buttons, stats and footer headings. Leave a field empty to fall back to its default. The {count} token in “All packages” is replaced with the live package count.">
            {LABEL_GROUPS.map((g) => (
              <div key={g.title} className="mb-6 last:mb-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-saffron mb-3">{g.title}</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {g.fields.map((f) => (
                    <label key={f.key} className="block">
                      <span className="label-dark">{f.label}</span>
                      <input
                        className="input-dark"
                        value={s.labels?.[f.key] ?? ""}
                        placeholder={DEFAULT_LABELS[f.key]}
                        onChange={(e) => patch({ labels: { ...(s.labels || {}), [f.key]: e.target.value } })}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}
