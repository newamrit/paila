import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { Confirm, Modal, Spinner, StatusPill, DiffDots, toast } from "../components/shared";
import { PageHead, TableWrap, Th, Td, IconBtn } from "./Admin";
import { fetchPackages, savePackage, deletePackage, IMG, SCHOOL_COVER, CORPORATE_COVER, THAILAND_COVER, DUBAI_COVER, BALI_COVER, INDIA_COVER, fmtMoney, slugify, pkgRegion, pkgCustom } from "../lib/data";
import type { Package, ItineraryDay, Departure, PermitItem } from "../lib/data";

const CATEGORIES = ["Trekking", "Safari", "Adventure", "Culture", "School & College", "Corporate", "International Tour", "Day Tour"];
const DIFFICULTIES = ["Easy", "Moderate", "Challenging", "Hard"] as const;

export const IMAGE_CHOICES = [
  { label: "Everest", url: IMG.everest },
  { label: "Annapurna", url: IMG.annapurna },
  { label: "Langtang", url: IMG.langtang },
  { label: "Chitwan", url: IMG.chitwan },
  { label: "Pokhara", url: IMG.pokhara },
  { label: "Mustang", url: IMG.mustang },
  { label: "Boudhanath", url: IMG.boudhanath },
  { label: "Poon Hill", url: IMG.poonhill },
  { label: "Trail food", url: IMG.food },
  { label: "School cover", url: SCHOOL_COVER },
  { label: "Corporate cover", url: CORPORATE_COVER },
  { label: "Thailand", url: THAILAND_COVER },
  { label: "Dubai", url: DUBAI_COVER },
  { label: "Bali", url: BALI_COVER },
  { label: "India", url: INDIA_COVER },
];

interface FormState {
  id: number | null;
  title: string; category: string; region: "Domestic" | "International"; custom: boolean;
  durationDays: number; groupSize: number; price: number; onRequest: boolean;
  difficulty: Package["difficulty"]; maxAltitude: number; rating: number; reviews: number;
  short: string; description: string; highlights: string; includes: string; excludes: string;
  image: string; featured: boolean; active: boolean; slug: string;
  itinerary: ItineraryDay[]; departures: Departure[];
  permits: PermitItem[]; gallery: string[];
}

const emptyForm: FormState = {
  id: null, title: "", category: "Trekking", region: "Domestic", custom: false,
  durationDays: 7, groupSize: 10, price: 990, onRequest: false,
  difficulty: "Moderate", maxAltitude: 4000, rating: 5, reviews: 0,
  short: "", description: "", highlights: "", includes: "", excludes: "",
  image: IMAGE_CHOICES[0].url, featured: false, active: true, slug: "",
  itinerary: [{ day: 1, title: "", desc: "" }], departures: [],
  permits: [], gallery: [],
};

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export default function AdminPackages() {
  const [items, setItems] = useState<Package[] | null>(null);
  const [q, setQ] = useState("");
  const [rFilter, setRFilter] = useState<"All" | "Domestic" | "International" | "Custom">("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState<Package | null>(null);

  const load = () => fetchPackages(true).then(setItems).catch((e) => toast(e instanceof Error ? e.message : "Load failed", "err"));
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (items || []).filter((p) => {
      if (rFilter === "Custom") { if (!pkgCustom(p)) return false; }
      else if (rFilter !== "All" && pkgRegion(p) !== rFilter) return false;
      return !n || [p.title, p.category, p.slug].join(" ").toLowerCase().includes(n);
    });
  }, [items, q, rFilter]);

  const F = (patch: Partial<FormState>) => setForm((cur) => ({ ...cur, ...patch }));

  const openNew = () => { setForm(emptyForm); setOpen(true); };
  const openEdit = (p: Package) => {
    setForm({
      id: p.id, title: p.title, category: p.category, region: pkgRegion(p), custom: pkgCustom(p),
      durationDays: p.durationDays, groupSize: p.groupSize, price: p.price, onRequest: p.onRequest ?? false,
      difficulty: p.difficulty, maxAltitude: p.maxAltitude, rating: p.rating, reviews: p.reviews,
      short: p.short, description: p.description,
      highlights: p.highlights.join("\n"), includes: p.includes.join("\n"), excludes: p.excludes.join("\n"),
      image: p.image, featured: p.featured, active: p.active, slug: p.slug,
      itinerary: p.itinerary.length ? p.itinerary : [{ day: 1, title: "", desc: "" }],
      departures: p.departures || [],
      permits: p.permits || [], gallery: p.gallery || [],
    });
    setOpen(true);
  };

  const itinRow = (i: number, patch: Partial<ItineraryDay>) =>
    F({ itinerary: form.itinerary.map((d, k) => (k === i ? { ...d, ...patch } : d)) });
  const depRow = (i: number, patch: Partial<Departure>) =>
    F({ departures: form.departures.map((d, k) => (k === i ? { ...d, ...patch } : d)) });
  const permitRow = (i: number, patch: Partial<PermitItem>) =>
    F({ permits: form.permits.map((p, k) => (k === i ? { ...p, ...patch } : p)) });

  const save = async () => {
    if (!form.title.trim()) { toast("Title is required.", "err"); return; }
    setSaving(true);
    try {
      await savePackage({
        id: form.id ?? undefined,
        title: form.title.trim(),
        slug: form.slug.trim() ? slugify(form.slug) : slugify(form.title),
        category: form.category, region: form.region, custom: form.custom,
        durationDays: form.durationDays, groupSize: form.groupSize,
        price: form.onRequest ? 0 : form.price, onRequest: form.onRequest,
        difficulty: form.difficulty, maxAltitude: form.maxAltitude,
        rating: form.rating, reviews: form.reviews, short: form.short, description: form.description,
        highlights: lines(form.highlights), includes: lines(form.includes), excludes: lines(form.excludes),
        image: form.image, featured: form.featured, active: form.active,
        itinerary: form.itinerary.filter((d) => d.title.trim()),
        departures: form.departures.filter((d) => d.date),
        permits: form.permits.filter((p) => p.name.trim()),
        gallery: form.gallery.filter(Boolean),
      });
      toast(form.id ? "Package updated." : "Package created.", "ok");
      setOpen(false);
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed.", "err");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (p: Package, field: "featured" | "active") => {
    try {
      await savePackage({ id: p.id, [field]: !p[field] } as Partial<Package>);
      setItems((cur) => (cur || []).map((x) => (x.id === p.id ? { ...x, [field]: !x[field] } : x)));
      toast(`${p.title} ${field === "featured" ? (p.featured ? "unpinned from" : "pinned to") + " featured" : p.active ? "hidden from" : "shown on"} the site.`, "info");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed.", "err");
    }
  };

  return (
    <div>
      <PageHead title="Packages" sub="Every route the website sells. Pin featured ones, hide sold-out seasons, price in USD or mark On Request.">
        <button onClick={openNew} className="btn-solid"><Icon name="plus" className="w-4 h-4" /> New package</button>
      </PageHead>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="flex rounded-md border border-line overflow-hidden">
          {(["All", "Domestic", "International", "Custom"] as const).map((r) => (
            <button key={r} onClick={() => setRFilter(r)}
              className={`px-4 py-2.5 font-display font-semibold text-sm transition-colors cursor-pointer ${rFilter === r ? (r === "Domestic" ? "bg-sage text-coal" : r === "International" ? "bg-glacier text-coal" : r === "Custom" ? "bg-flame text-coal" : "bg-saffron text-coal") : "text-fog hover:text-snow hover:bg-pine2"}`}>
              {r}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[200px] max-w-xs ml-auto">
          <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search packages…" className="input-dark pl-10" />
        </div>
      </div>

      {!items ? (
        <div className="flex justify-center py-20 text-fog"><Spinner className="w-8 h-8 text-saffron" /></div>
      ) : (
        <TableWrap>
          <thead className="bg-pine2/50">
            <tr><Th>Package</Th><Th>Category</Th><Th>Region</Th><Th>Days</Th><Th>Price</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-pine2/40 transition-colors">
                <Td>
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt="" className="w-12 h-12 rounded-md object-cover border border-line shrink-0" />
                    <div className="min-w-0">
                      <p className="text-snow font-semibold flex items-center gap-2 truncate max-w-[260px]">
                        {p.title}
                        {p.featured && <Icon name="star" className="w-3.5 h-3.5 text-saffron shrink-0" />}
                      </p>
                      <p className="text-xs text-fog flex items-center gap-2">
                        <DiffDots level={p.difficulty} /> {p.difficulty}{p.maxAltitude > 0 ? ` · ${p.maxAltitude.toLocaleString("en-US")} m` : ""}
                      </p>
                    </div>
                  </div>
                </Td>
                <Td><span className="font-mono text-xs px-2 py-1 rounded bg-pine2 border border-line">{p.category}</span></Td>
                <Td>
                  <span className="inline-flex flex-col items-start gap-1">
                    {pkgRegion(p) === "International" ? (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded bg-glacier/15 border border-glacier/50 text-glacier">
                        <Icon name="globe" className="w-3 h-3" /> Intl
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded bg-sage/15 border border-sage/50 text-[#7fc48f]">
                        <Icon name="mountain" className="w-3 h-3" /> NP
                      </span>
                    )}
                    {pkgCustom(p) && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded bg-flame/15 border border-flame/50 text-flame">
                        <Icon name="users" className="w-3 h-3" /> Custom
                      </span>
                    )}
                  </span>
                </Td>
                <Td>{p.durationDays}</Td>
                <Td>
                  {p.onRequest
                    ? <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded bg-glacier/15 border border-glacier/50 text-glacier">On Request</span>
                    : <span className="font-mono">{fmtMoney(p.price)}</span>}
                </Td>
                <Td><StatusPill status={p.active ? "active" : "hidden"} /></Td>
                <Td>
                  <div className="flex justify-end gap-2">
                    <button onClick={() => toggle(p, "featured")} title={p.featured ? "Unpin from featured" : "Pin as featured"}
                      className={`w-9 h-9 rounded-md border flex items-center justify-center transition-all cursor-pointer ${p.featured ? "border-saffron text-saffron bg-saffron/10" : "border-line text-fog hover:text-saffron hover:border-saffron"}`}>
                      <Icon name="star" className="w-4 h-4" />
                    </button>
                    <button onClick={() => toggle(p, "active")} title={p.active ? "Hide from website" : "Show on website"}
                      className={`w-9 h-9 rounded-md border flex items-center justify-center transition-all cursor-pointer ${p.active ? "border-line text-fog hover:text-saffron hover:border-saffron" : "border-flame/60 text-flame bg-flame/10"}`}>
                      <Icon name={p.active ? "eye" : "eyeOff"} className="w-4 h-4" />
                    </button>
                    <IconBtn onClick={() => openEdit(p)} icon="edit" label="Edit" />
                    <IconBtn onClick={() => setDel(p)} icon="trash" label="Delete" danger />
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit package" : "New package"} wide>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block sm:col-span-2"><span className="label-dark">Title *</span>
            <input className="input-dark" value={form.title} onChange={(e) => F({ title: e.target.value, slug: form.id ? form.slug : slugify(e.target.value) })} placeholder="Everest Base Camp Trek" /></label>
          <label className="block"><span className="label-dark">Category</span>
            <div className="relative">
              <select className="input-dark appearance-none pr-9 cursor-pointer" value={form.category} onChange={(e) => F({ category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
            </div>
          </label>
          <label className="block"><span className="label-dark">Slug</span>
            <input className="input-dark font-mono text-xs" value={form.slug} onChange={(e) => F({ slug: e.target.value })} /></label>

          <div className="block">
            <span className="label-dark">Region</span>
            <div className="flex rounded-md border border-line overflow-hidden">
              {(["Domestic", "International"] as const).map((r) => (
                <button key={r} type="button" onClick={() => F({ region: r })}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-3 font-display font-semibold text-sm transition-colors cursor-pointer ${form.region === r ? (r === "Domestic" ? "bg-sage text-coal" : "bg-glacier text-coal") : "text-fog hover:text-snow hover:bg-pine2"}`}>
                  <Icon name={r === "Domestic" ? "mountain" : "globe"} className="w-4 h-4" /> {r}
                </button>
              ))}
            </div>
          </div>
          <label className="block"><span className="label-dark">Duration (days)</span>
            <input type="number" min={1} className="input-dark" value={form.durationDays} onChange={(e) => F({ durationDays: +e.target.value })} /></label>

          <div className="block sm:col-span-2">
            <span className="label-dark">Pricing</span>
            <div className="flex rounded-md border border-line overflow-hidden mb-2">
              {([{ v: false, l: "Fixed price" }, { v: true, l: "On Request" }] as const).map((o) => (
                <button key={String(o.v)} type="button" onClick={() => F({ onRequest: o.v })}
                  className={`flex-1 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${form.onRequest === o.v ? "bg-saffron text-coal font-bold" : "text-fog hover:text-snow hover:bg-pine2"}`}>
                  {o.l}
                </button>
              ))}
            </div>
            {form.onRequest ? (
              <p className="input-dark py-3 text-fog/80 text-sm">Visitors see “On Request” and the desk quotes them directly.</p>
            ) : (
              <input type="number" min={0} className="input-dark" value={form.price} onChange={(e) => F({ price: +e.target.value })} placeholder="USD per person" />
            )}
          </div>

          <label className="block"><span className="label-dark">Max group size</span>
            <input type="number" min={1} className="input-dark" value={form.groupSize} onChange={(e) => F({ groupSize: +e.target.value })} /></label>
          <label className="block"><span className="label-dark">Difficulty</span>
            <div className="relative">
              <select className="input-dark appearance-none pr-9 cursor-pointer" value={form.difficulty} onChange={(e) => F({ difficulty: e.target.value as Package["difficulty"] })}>
                {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
              </select>
              <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
            </div>
          </label>
          <label className="block"><span className="label-dark">Max altitude (m, 0 for sea-level tours)</span>
            <input type="number" min={0} className="input-dark" value={form.maxAltitude} onChange={(e) => F({ maxAltitude: +e.target.value })} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="label-dark">Rating (0–5)</span>
              <input type="number" min={0} max={5} step={0.1} className="input-dark" value={form.rating} onChange={(e) => F({ rating: +e.target.value })} /></label>
            <label className="block"><span className="label-dark">Reviews</span>
              <input type="number" min={0} className="input-dark" value={form.reviews} onChange={(e) => F({ reviews: +e.target.value })} /></label>
          </div>

          <label className="block sm:col-span-2"><span className="label-dark">Short description (card)</span>
            <textarea rows={2} className="input-dark resize-y" value={form.short} onChange={(e) => F({ short: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">Full description (detail page)</span>
            <textarea rows={4} className="input-dark resize-y" value={form.description} onChange={(e) => F({ description: e.target.value })} /></label>
          <label className="block"><span className="label-dark">Highlights — one per line</span>
            <textarea rows={4} className="input-dark resize-y font-mono text-xs" value={form.highlights} onChange={(e) => F({ highlights: e.target.value })} /></label>
          <div className="grid gap-4">
            <label className="block"><span className="label-dark">Includes — one per line</span>
              <textarea rows={3} className="input-dark resize-y font-mono text-xs" value={form.includes} onChange={(e) => F({ includes: e.target.value })} /></label>
            <label className="block"><span className="label-dark">Excludes — one per line</span>
              <textarea rows={3} className="input-dark resize-y font-mono text-xs" value={form.excludes} onChange={(e) => F({ excludes: e.target.value })} /></label>
          </div>

          <div className="sm:col-span-2">
            <span className="label-dark">Featured image</span>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-3">
              {IMAGE_CHOICES.map((c) => (
                <button key={c.label} type="button" onClick={() => F({ image: c.url })} title={c.label}
                  className={`relative rounded-md overflow-hidden border-2 transition-all cursor-pointer aspect-[4/3] ${form.image === c.url ? "border-saffron scale-[1.03]" : "border-line opacity-70 hover:opacity-100"}`}>
                  <img src={c.url} alt={c.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <input className="input-dark font-mono text-xs" value={form.image} onChange={(e) => F({ image: e.target.value })} placeholder="https://…/image.jpg" />
            {form.image && <img src={form.image} alt="preview" className="mt-3 h-24 rounded-md border border-line object-cover" />}
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <span className="label-dark mb-0">Day-by-day itinerary</span>
              <button type="button" onClick={() => F({ itinerary: [...form.itinerary, { day: form.itinerary.length + 1, title: "", desc: "" }] })}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-saffron hover:text-snow flex items-center gap-1.5 transition-colors cursor-pointer">
                <Icon name="plus" className="w-3.5 h-3.5" /> Add day
              </button>
            </div>
            <div className="space-y-2">
              {form.itinerary.map((d, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <span className="font-mono text-[11px] text-fog w-8 shrink-0">D{d.day}</span>
                  <input className="input-dark py-2.5" placeholder="Day title" value={d.title} onChange={(e) => itinRow(i, { title: e.target.value })} />
                  <input className="input-dark py-2.5 hidden md:block" placeholder="Description" value={d.desc} onChange={(e) => itinRow(i, { desc: e.target.value })} />
                  <button type="button" onClick={() => F({ itinerary: form.itinerary.filter((_, k) => k !== i).map((x, k) => ({ ...x, day: k + 1 })) })}
                    className="w-9 h-9 shrink-0 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove day">
                    <Icon name="trash" className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <span className="label-dark mb-0">Fixed group departures (optional)</span>
              <button type="button" onClick={() => F({ departures: [...form.departures, { date: "", seats: 10 }] })}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-saffron hover:text-snow flex items-center gap-1.5 transition-colors cursor-pointer">
                <Icon name="plus" className="w-3.5 h-3.5" /> Add date
              </button>
            </div>
            {form.departures.length === 0 ? (
              <p className="text-xs text-fog/80 bg-pine2 border border-line rounded-md px-4 py-3">No fixed departures — travellers pick any date in the booking form.</p>
            ) : (
              <div className="space-y-2">
                {form.departures.map((d, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input type="date" className="input-dark py-2.5" value={d.date} onChange={(e) => depRow(i, { date: e.target.value })} />
                    <input type="number" min={1} className="input-dark py-2.5 w-28" placeholder="Seats" value={d.seats} onChange={(e) => depRow(i, { seats: +e.target.value })} />
                    <span className="font-mono text-[11px] text-fog shrink-0">seats left</span>
                    <button type="button" onClick={() => F({ departures: form.departures.filter((_, k) => k !== i) })}
                      className="w-9 h-9 shrink-0 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove departure">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* permits */}
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <span className="label-dark mb-0">Permits & paperwork (shown as stamps on the package page)</span>
              <button type="button" onClick={() => F({ permits: [...form.permits, { name: "", note: "" }] })}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-saffron hover:text-snow flex items-center gap-1.5 transition-colors cursor-pointer">
                <Icon name="plus" className="w-3.5 h-3.5" /> Add permit
              </button>
            </div>
            {form.permits.length === 0 ? (
              <p className="text-xs text-fog/80 bg-pine2 border border-line rounded-md px-4 py-3">No permits listed — the section stays hidden on the package page.</p>
            ) : (
              <div className="space-y-2">
                {form.permits.map((p, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input className="input-dark py-2.5 flex-1" placeholder="Permit name — e.g. Sagarmatha National Park Entry" value={p.name} onChange={(e) => permitRow(i, { name: e.target.value })} />
                    <input className="input-dark py-2.5 flex-1" placeholder="Cost / note — e.g. NPR 3,000 · arranged by us" value={p.note} onChange={(e) => permitRow(i, { note: e.target.value })} />
                    <button type="button" onClick={() => F({ permits: form.permits.filter((_, k) => k !== i) })}
                      className="w-9 h-9 shrink-0 rounded-md border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center transition-colors cursor-pointer" aria-label="Remove permit">
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* gallery */}
          <div className="sm:col-span-2">
            <span className="label-dark">Gallery — field photos on the package page</span>
            {form.gallery.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-3">
                {form.gallery.map((g, i) => (
                  <div key={`${g}-${i}`} className="group relative rounded-md overflow-hidden border border-line aspect-[4/3]">
                    <img src={g} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => F({ gallery: form.gallery.filter((_, k) => k !== i) })}
                      className="absolute top-1 right-1 w-6 h-6 rounded-md bg-ink/85 border border-line text-fog hover:text-flame hover:border-flame flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer" aria-label="Remove photo">
                      <Icon name="x" className="w-3.5 h-3.5" />
                    </button>
                    {i === 0 && <span className="absolute bottom-1 left-1 font-mono text-[8px] uppercase tracking-widest bg-ink/85 text-saffron px-1.5 py-0.5 rounded-sm">cover slot</span>}
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {IMAGE_CHOICES.map((c) => (
                <button key={c.label} type="button" title={`Add ${c.label}`}
                  onClick={() => F({ gallery: [...form.gallery, c.url] })}
                  className="relative w-12 h-9 rounded overflow-hidden border border-line opacity-70 hover:opacity-100 hover:border-saffron hover:scale-105 transition-all cursor-pointer">
                  <img src={c.url} alt={c.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <input className="input-dark font-mono text-xs" placeholder="…or paste an image URL and press Enter"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const v = (e.target as HTMLInputElement).value.trim();
                  if (v) { F({ gallery: [...form.gallery, v] }); (e.target as HTMLInputElement).value = ""; }
                }
              }} />
          </div>

          <div className="sm:col-span-2 flex flex-wrap gap-x-8 gap-y-3 pt-1">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => F({ featured: e.target.checked })} className="w-4 h-4 accent-[#f35500]" />
              <span className="text-sm text-mist">Featured on homepage</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.custom} onChange={(e) => F({ custom: e.target.checked })} className="w-4 h-4 accent-[#c8452c]" />
              <span className="text-sm text-mist">
                Custom group package
                <span className="block text-[11px] text-fog mt-0.5">Groups it under “Custom Packages” (schools, colleges, corporate).</span>
              </span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.active} onChange={(e) => F({ active: e.target.checked })} className="w-4 h-4 accent-[#f35500]" />
              <span className="text-sm text-mist">Visible on website</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-line">
          <button onClick={() => setOpen(false)} className="btn-line py-2.5">Cancel</button>
          <button onClick={save} disabled={saving} className="btn-solid py-2.5 disabled:opacity-60 disabled:cursor-wait min-w-[150px] justify-center">
            {saving ? <><Spinner className="w-4 h-4" /> Saving…</> : <><Icon name="check" className="w-4 h-4" /> {form.id ? "Save changes" : "Create package"}</>}
          </button>
        </div>
      </Modal>

      <Confirm
        open={!!del}
        onClose={() => setDel(null)}
        onYes={async () => {
          if (!del) return;
          try {
            await deletePackage(del.id, del.title);
            toast(`${del.title} deleted.`, "info");
            load();
          } catch (e) {
            toast(e instanceof Error ? e.message : "Delete failed.", "err");
          }
        }}
        title="Delete package?"
        body={`“${del?.title}” will be removed from the website and the CMS. Bookings already received are kept. This cannot be undone.`}
      />
    </div>
  );
}
