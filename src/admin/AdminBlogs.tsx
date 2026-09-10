import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { Confirm, Modal, Spinner, StatusPill, toast } from "../components/shared";
import { PageHead, TableWrap, Th, Td, IconBtn } from "./Admin";
import { fetchBlogs, saveBlog, deleteBlog, IMG, fmtDate, slugify } from "../lib/data";
import type { Blog } from "../lib/data";

const CATEGORIES = ["Gear", "Permits", "Food", "Altitude", "Culture", "Trail Notes"];
const BLOG_IMAGES = [IMG.food, IMG.everest, IMG.poonhill, IMG.mustang, IMG.langtang, IMG.chitwan, IMG.boudhanath, IMG.pokhara];

interface FormState {
  id: number | null;
  title: string; category: string; excerpt: string; content: string;
  image: string; author: string; published: boolean; slug: string;
}

const emptyForm: FormState = {
  id: null, title: "", category: "Trail Notes", excerpt: "", content: "",
  image: BLOG_IMAGES[0], author: "Paila Desk Team", published: true, slug: "",
};

export default function AdminBlogs() {
  const [items, setItems] = useState<Blog[] | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState<Blog | null>(null);

  const load = () => fetchBlogs(true).then(setItems).catch((e) => toast(e instanceof Error ? e.message : "Load failed", "err"));
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (items || []).filter((b) => !n || [b.title, b.category, b.author].join(" ").toLowerCase().includes(n));
  }, [items, q]);

  const F = (patch: Partial<FormState>) => setForm((cur) => ({ ...cur, ...patch }));

  const openEdit = (b: Blog) => {
    setForm({
      id: b.id, title: b.title, category: b.category, excerpt: b.excerpt, content: b.content,
      image: b.image, author: b.author, published: b.published, slug: b.slug,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.title.trim()) { toast("Title is required.", "err"); return; }
    setSaving(true);
    try {
      await saveBlog({
        id: form.id ?? undefined,
        title: form.title.trim(),
        slug: form.slug.trim() ? slugify(form.slug) : slugify(form.title),
        category: form.category, excerpt: form.excerpt, content: form.content,
        image: form.image, author: form.author, published: form.published,
      });
      toast(form.id ? "Story updated." : "Story published.", "ok");
      setOpen(false);
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed.", "err");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (b: Blog) => {
    try {
      await saveBlog({ id: b.id, published: !b.published });
      setItems((cur) => (cur || []).map((x) => (x.id === b.id ? { ...x, published: !x.published } : x)));
      toast(b.published ? "Moved to drafts." : "Published to the journal.", "info");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed.", "err");
    }
  };

  return (
    <div>
      <PageHead title="Blogs" sub="Trail journal stories. Drafts stay hidden until you publish them.">
        <button onClick={() => { setForm(emptyForm); setOpen(true); }} className="btn-solid"><Icon name="plus" className="w-4 h-4" /> New story</button>
      </PageHead>

      <div className="relative max-w-xs mb-5">
        <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stories…" className="input-dark pl-10" />
      </div>

      {!items ? (
        <div className="flex justify-center py-20 text-fog"><Spinner className="w-8 h-8 text-saffron" /></div>
      ) : (
        <TableWrap>
          <thead className="bg-pine2/50">
            <tr><Th>Story</Th><Th>Category</Th><Th>Author</Th><Th>Date</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="hover:bg-pine2/40 transition-colors">
                <Td>
                  <div className="flex items-center gap-3">
                    <img src={b.image} alt="" className="w-12 h-12 rounded-md object-cover border border-line shrink-0" />
                    <div className="min-w-0">
                      <p className="text-snow font-semibold truncate max-w-[300px]">{b.title}</p>
                      <p className="text-xs text-fog">{b.readMins} min read</p>
                    </div>
                  </div>
                </Td>
                <Td><span className="font-mono text-xs px-2 py-1 rounded bg-pine2 border border-line">{b.category}</span></Td>
                <Td className="text-sm">{b.author}</Td>
                <Td className="font-mono text-xs whitespace-nowrap">{fmtDate(b.createdAt)}</Td>
                <Td><StatusPill status={b.published ? "published" : "draft"} /></Td>
                <Td>
                  <div className="flex justify-end gap-2">
                    <button onClick={() => togglePublish(b)} title={b.published ? "Unpublish" : "Publish"}
                      className={`w-9 h-9 rounded-md border flex items-center justify-center transition-all cursor-pointer ${b.published ? "border-sage/60 text-[#7fc48f] bg-sage/10" : "border-line text-fog hover:text-saffron hover:border-saffron"}`}>
                      <Icon name={b.published ? "eye" : "eyeOff"} className="w-4 h-4" />
                    </button>
                    <IconBtn onClick={() => openEdit(b)} icon="edit" label="Edit" />
                    <IconBtn onClick={() => setDel(b)} icon="trash" label="Delete" danger />
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit story" : "New story"} wide>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block sm:col-span-2"><span className="label-dark">Title *</span>
            <input className="input-dark" value={form.title} onChange={(e) => F({ title: e.target.value, slug: form.id ? form.slug : slugify(e.target.value) })} placeholder="The honest packing list" /></label>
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
          <label className="block"><span className="label-dark">Author</span>
            <input className="input-dark" value={form.author} onChange={(e) => F({ author: e.target.value })} /></label>
          <label className="block"><span className="label-dark">Cover image</span>
            <div className="relative">
              <select className="input-dark appearance-none pr-9 cursor-pointer" value={BLOG_IMAGES.includes(form.image) ? form.image : "custom"} onChange={(e) => { if (e.target.value !== "custom") F({ image: e.target.value }); }}>
                {BLOG_IMAGES.map((u, i) => <option key={u} value={u}>Photo {i + 1}</option>)}
                {!BLOG_IMAGES.includes(form.image) && <option value="custom">Custom URL…</option>}
              </select>
              <Icon name="chevronDown" className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-fog pointer-events-none" />
            </div>
          </label>
          <label className="block sm:col-span-2"><span className="label-dark">Excerpt (card text)</span>
            <textarea rows={2} className="input-dark resize-y" value={form.excerpt} onChange={(e) => F({ excerpt: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">Content — blank line between paragraphs</span>
            <textarea rows={10} className="input-dark resize-y font-mono text-[13px] leading-relaxed" value={form.content} onChange={(e) => F({ content: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className="label-dark">Custom cover URL (optional)</span>
            <input className="input-dark font-mono text-xs" value={BLOG_IMAGES.includes(form.image) ? "" : form.image} onChange={(e) => F({ image: e.target.value || BLOG_IMAGES[0] })} placeholder="https://…" /></label>
          {form.image && <img src={form.image} alt="cover preview" className="sm:col-span-2 h-28 w-full object-cover rounded-md border border-line" />}
          <label className="flex items-center gap-3 cursor-pointer sm:col-span-2">
            <input type="checkbox" checked={form.published} onChange={(e) => F({ published: e.target.checked })} className="w-4 h-4 accent-[#f35500]" />
            <span className="text-sm text-mist">Published (visible on the website)</span>
          </label>
        </div>
        <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-line">
          <button onClick={() => setOpen(false)} className="btn-line py-2.5">Cancel</button>
          <button onClick={save} disabled={saving} className="btn-solid py-2.5 disabled:opacity-60 disabled:cursor-wait min-w-[150px] justify-center">
            {saving ? <><Spinner className="w-4 h-4" /> Saving…</> : <><Icon name="check" className="w-4 h-4" /> {form.id ? "Save changes" : "Publish story"}</>}
          </button>
        </div>
      </Modal>

      <Confirm
        open={!!del}
        onClose={() => setDel(null)}
        onYes={async () => {
          if (!del) return;
          try {
            await deleteBlog(del.id, del.title);
            toast(`“${del.title}” deleted.`, "info");
            load();
          } catch (e) {
            toast(e instanceof Error ? e.message : "Delete failed.", "err");
          }
        }}
        title="Delete story?"
        body={`“${del?.title}” will be removed from the journal. This cannot be undone.`}
      />
    </div>
  );
}
