import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { Confirm, Modal, Spinner, toast } from "../components/shared";
import { PageHead, TableWrap, Th, Td, IconBtn } from "./Admin";
import { fetchGallery, saveGalleryPhoto, deleteGalleryPhoto, uploadLogo, IMG, fmtDate } from "../lib/data";
import type { GalleryPhoto } from "../lib/data";

const LIBRARY = [
  { label: "Everest", url: IMG.everest },
  { label: "Annapurna", url: IMG.annapurna },
  { label: "Langtang", url: IMG.langtang },
  { label: "Chitwan", url: IMG.chitwan },
  { label: "Pokhara", url: IMG.pokhara },
  { label: "Mustang", url: IMG.mustang },
  { label: "Boudhanath", url: IMG.boudhanath },
  { label: "Poon Hill", url: IMG.poonhill },
  { label: "Trail food", url: IMG.food },
];

interface FormState {
  id: number | null;
  src: string;
  caption: string;
  tag: string;
}

const emptyForm: FormState = { id: null, src: "", caption: "", tag: "" };

export default function AdminGallery() {
  const [items, setItems] = useState<GalleryPhoto[] | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [del, setDel] = useState<GalleryPhoto | null>(null);

  const load = () => fetchGallery().then(setItems).catch((e) => toast(e instanceof Error ? e.message : "Load failed", "err"));
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (items || []).filter((p) => !n || [p.caption, p.tag].join(" ").toLowerCase().includes(n));
  }, [items, q]);

  const tagOptions = useMemo(() => Array.from(new Set((items || []).map((p) => p.tag).filter(Boolean))).sort(), [items]);

  const F = (patch: Partial<FormState>) => setForm((cur) => ({ ...cur, ...patch }));

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("Please choose an image file.", "err"); return; }
    if (file.size > 1.5 * 1024 * 1024) { toast("Keep the photo under 1.5 MB.", "err"); return; }
    setUploading(true);
    try {
      const url = await uploadLogo(file);
      F({ src: url });
      toast("Photo uploaded — add a caption and save.", "ok");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Upload failed.", "err");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!form.src.trim()) { toast("Add a photo first — upload, pick from the library, or paste a link.", "err"); return; }
    if (!form.caption.trim()) { toast("A caption is required.", "err"); return; }
    setSaving(true);
    try {
      await saveGalleryPhoto({
        id: form.id ?? undefined,
        src: form.src.trim(),
        caption: form.caption.trim(),
        tag: form.tag.trim(),
      });
      toast(form.id ? "Photo updated." : "Photo added to the gallery.", "ok");
      setOpen(false);
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed.", "err");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHead title="Gallery" sub="The photos on the public /gallery page. Add by direct upload or by link, with a caption and a tag.">
        <button onClick={() => { setForm(emptyForm); setOpen(true); }} className="btn-solid"><Icon name="plus" className="w-4 h-4" /> Add photo</button>
      </PageHead>

      <div className="relative max-w-xs mb-5">
        <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search photos…" className="input-dark pl-10" />
      </div>

      {!items ? (
        <div className="flex justify-center py-20 text-fog"><Spinner className="w-8 h-8 text-saffron" /></div>
      ) : (
        <TableWrap>
          <thead className="bg-pine2/50">
            <tr><Th>Photo</Th><Th>Caption</Th><Th>Tag</Th><Th>Added</Th><Th className="text-right">Actions</Th></tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-pine2/40 transition-colors">
                <Td><img src={p.src} alt={p.caption || p.tag} className="w-14 h-11 rounded-md object-cover border border-line" /></Td>
                <Td className="max-w-[300px]"><p className="text-snow font-semibold truncate">{p.caption}</p></Td>
                <Td>{p.tag ? <span className="font-mono text-xs px-2 py-1 rounded bg-pine2 border border-line">{p.tag}</span> : <span className="text-fog">—</span>}</Td>
                <Td className="font-mono text-xs whitespace-nowrap">{fmtDate(p.createdAt)}</Td>
                <Td>
                  <div className="flex justify-end gap-2">
                    <IconBtn onClick={() => { setForm({ id: p.id, src: p.src, caption: p.caption, tag: p.tag }); setOpen(true); }} icon="edit" label="Edit" />
                    <IconBtn onClick={() => setDel(p)} icon="trash" label="Delete" danger />
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit photo" : "Add photo"} wide>
        <div className="space-y-5">
          {/* the chosen photo */}
          <div className="flex flex-wrap items-start gap-5">
            <div className="w-44 h-32 rounded-md border border-line bg-pine2 overflow-hidden flex items-center justify-center shrink-0">
              {form.src
                ? <img src={form.src} alt="Selected" className="w-full h-full object-cover" />
                : <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog text-center px-3">No photo yet</span>}
            </div>
            <div className="flex-1 min-w-[220px] space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className={`btn-line py-2.5 cursor-pointer ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
                  {uploading ? <Spinner className="w-4 h-4" /> : <Icon name="image" className="w-4 h-4" />}
                  {uploading ? "Uploading…" : "Upload photo"}
                  <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" className="hidden" onChange={onFile} disabled={uploading} />
                </label>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">or pick / paste below</span>
              </div>
              <label className="block">
                <span className="label-dark">Direct image link</span>
                <input className="input-dark font-mono text-xs" value={form.src.startsWith("data:") ? "" : form.src}
                  onChange={(e) => F({ src: e.target.value })} placeholder="https://…" />
              </label>
            </div>
          </div>

          {/* library strip */}
          <div>
            <span className="label-dark">Built-in library</span>
            <div className="grid grid-cols-5 sm:grid-cols-9 gap-2">
              {LIBRARY.map((c) => (
                <button key={c.label} type="button" onClick={() => F({ src: c.url })} title={c.label}
                  className={`relative rounded-md overflow-hidden border-2 transition-all cursor-pointer aspect-[4/3] ${form.src === c.url ? "border-saffron scale-[1.04]" : "border-line opacity-70 hover:opacity-100"}`}>
                  <img src={c.url} alt={c.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block"><span className="label-dark">Caption *</span>
              <input className="input-dark" value={form.caption} onChange={(e) => F({ caption: e.target.value })} placeholder="Prayer flags over the Khumbu Icefall" /></label>
            <label className="block"><span className="label-dark">Tag (for filtering)</span>
              <input className="input-dark" list="gallery-tags" value={form.tag} onChange={(e) => F({ tag: e.target.value })} placeholder="Everest" />
              <datalist id="gallery-tags">{tagOptions.map((t) => <option key={t} value={t} />)}</datalist>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-line">
          <button onClick={() => setOpen(false)} className="btn-line py-2.5">Cancel</button>
          <button onClick={save} disabled={saving} className="btn-solid py-2.5 disabled:opacity-60 disabled:cursor-wait min-w-[150px] justify-center">
            {saving ? <><Spinner className="w-4 h-4" /> Saving…</> : <><Icon name="check" className="w-4 h-4" /> {form.id ? "Save changes" : "Add to gallery"}</>}
          </button>
        </div>
      </Modal>

      <Confirm
        open={!!del}
        onClose={() => setDel(null)}
        onYes={async () => {
          if (!del) return;
          try {
            await deleteGalleryPhoto(del.id, del.caption);
            toast("Photo removed from the gallery.", "info");
            load();
          } catch (e) {
            toast(e instanceof Error ? e.message : "Delete failed.", "err");
          }
        }}
        title="Delete photo?"
        body={`“${del?.caption || "This photo"}” will be removed from the public gallery. This cannot be undone.`}
      />
    </div>
  );
}
