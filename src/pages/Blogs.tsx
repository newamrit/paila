import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Icon } from "../components/Icons";
import { BlogCard, PageHero, Reveal, Spinner, accent } from "../components/shared";
import { fetchBlogs, fetchBlogBySlug, fmtDate, DEFAULT_INTROS } from "../lib/data";
import { useSite } from "../App";
import type { Blog } from "../lib/data";
import { usePageMeta, articleLd, breadcrumbLd } from "../lib/seo";

/* ================= BLOG LIST ================= */

export function BlogsPage() {
  const { settings } = useSite();
  const intro = { ...DEFAULT_INTROS.blogs, ...(settings.pageIntros?.blogs || {}) };
  const [blogs, setBlogs] = useState<Blog[] | null>(null);
  usePageMeta({
    title: "Travel Blogs & Trekking Guides",
    description: "Trail journals from the Paila Nepal desk — packing lists, permit guides, altitude advice and food notes from Everest, Annapurna, Langtang and beyond.",
    path: "blogs",
  });
  const [cat, setCat] = useState("All");
  useEffect(() => { fetchBlogs().then(setBlogs).catch(() => setBlogs([])); }, []);

  const categories = useMemo(() => ["All", ...Array.from(new Set((blogs || []).map((b) => b.category)))], [blogs]);
  const filtered = useMemo(() => (blogs || []).filter((b) => cat === "All" || b.category === cat), [blogs, cat]);

  return (
    <div className="pb-24">
      <PageHero kicker={intro.kicker} title={accent(intro.title, "text-flame")} sub={intro.sub} />
      <div className="container-x">
        <Reveal>
          <div className="flex flex-wrap gap-2 mb-10">
            {categories.map((c) => (
              <button key={c} onClick={() => setCat(c)}
                className={`px-3.5 py-2 rounded-md font-mono text-[11px] uppercase tracking-[0.14em] border transition-all duration-300 cursor-pointer ${cat === c ? "bg-flame text-coal border-flame font-bold" : "border-line text-fog hover:border-flame hover:text-flame"}`}>
                {c}
              </button>
            ))}
          </div>
        </Reveal>
        {!blogs ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} className="card-dark aspect-[4/5] shimmer" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-dark flex flex-col items-center text-center py-20 px-6">
            <Icon name="doc" className="w-12 h-12 text-fog mb-4" />
            <h3 className="display text-2xl text-snow">No stories in this drawer yet.</h3>
            <p className="mt-2 text-sm text-fog">The guides are probably out on the trail writing the next one.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((b, i) => <BlogCard key={b.id} blog={b} delay={(i % 3) * 100} />)}
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= BLOG DETAIL ================= */

export function BlogDetailPage() {
  const { slug } = useParams();
  const [blog, setBlog] = useState<Blog | null | undefined>(undefined);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let live = true;
    setBlog(undefined);
    fetchBlogBySlug(slug || "").then((b) => { if (live) setBlog(b); });
    return () => { live = false; };
  }, [slug]);

  usePageMeta({
    title: blog?.title,
    description: blog?.excerpt || undefined,
    path: blog ? `blogs/${blog.slug}` : "blogs",
    image: blog?.image,
    type: "article",
    jsonLd: blog
      ? [
          ...articleLd(blog),
          breadcrumbLd([
            { name: "Home", path: "" },
            { name: "Blogs", path: "blogs" },
            { name: blog.title, path: `blogs/${blog.slug}` },
          ]),
        ]
      : undefined,
  });

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

  if (blog === undefined) {
    return <div className="min-h-[70vh] flex items-center justify-center"><Spinner className="w-9 h-9 text-saffron" /></div>;
  }
  if (blog === null) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <Icon name="doc" className="w-12 h-12 text-fog mb-4" />
        <h1 className="display text-3xl text-snow">That page of the journal is missing.</h1>
        <Link to="/blogs" className="btn-solid mt-6">All stories</Link>
      </div>
    );
  }

  const paragraphs = blog.content.split(/\n\n+/).filter(Boolean);

  return (
    <div className="pb-24">
      {/* reading progress */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-1">
        <div className="h-full bg-flame transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>

      <section className="relative pt-36 md:pt-44 pb-12 overflow-hidden">
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--t-pine2) 0%, var(--t-ink) 75%)" }} />
        <div className="container-x relative">
          <Reveal>
            <Link to="/blogs" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-fog hover:text-flame transition-colors">
              <Icon name="chevronLeft" className="w-4 h-4" /> Trail journal
            </Link>
            <div className="flex items-center gap-3 mt-5 mb-4">
              <span className="bg-flame text-coal px-2.5 py-1 rounded text-[10px] uppercase tracking-[0.16em] font-bold">{blog.category}</span>
              <span className="font-mono text-[11px] text-fog">{fmtDate(blog.createdAt)} · {blog.readMins} min read</span>
            </div>
            <h1 className="display text-3xl md:text-5xl leading-[1.05] max-w-4xl text-snow">{blog.title}</h1>
            <div className="flex items-center gap-3 mt-6">
              <span className="w-10 h-10 rounded-full bg-pine2 border border-line flex items-center justify-center font-display font-bold text-sm text-flame">
                {blog.author.split(" ").map((w) => w[0]).join("").slice(0, 2)}
              </span>
              <div>
                <p className="font-display font-bold text-snow text-sm">{blog.author}</p>
                <p className="font-mono text-[10px] text-fog uppercase tracking-[0.16em]">Paila desk team</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="container-x">
        <Reveal>
          <div className="rounded-lg overflow-hidden border border-line">
            <img src={blog.image} alt={blog.title} className="w-full aspect-[21/9] object-cover" />
          </div>
        </Reveal>
        <div className="max-w-3xl mx-auto mt-10">
          <Reveal>
            <p className="font-display text-xl md:text-2xl text-mist leading-relaxed border-l-2 border-flame pl-5 italic">{blog.excerpt}</p>
          </Reveal>
          <div className="mt-8 space-y-5">
            {paragraphs.map((p, i) => (
              <Reveal key={i} delay={Math.min(i * 60, 240)}>
                <p className="text-[15px] md:text-base text-mist leading-[1.85]">{p}</p>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="mt-12 card-dark p-6 md:p-7 flex flex-wrap items-center justify-between gap-5">
              <div>
                <p className="display text-xl text-snow">Walk this story yourself.</p>
                <p className="text-sm text-fog mt-1">The desk in Chabahil will shape it around your dates.</p>
              </div>
              <div className="flex gap-3">
                <Link to="/packages" className="btn-solid py-2.5">Browse packages</Link>
                <Link to="/contact" className="btn-line py-2.5">Ask a question</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
