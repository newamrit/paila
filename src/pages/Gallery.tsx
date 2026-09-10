import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { PageHero, Reveal, Spinner, accent } from "../components/shared";
import { fetchGallery, DEFAULT_INTROS } from "../lib/data";
import type { GalleryPhoto } from "../lib/data";
import { useSite } from "../App";

export default function GalleryPage() {
  const { settings } = useSite();
  const intro = { ...DEFAULT_INTROS.gallery, ...(settings.pageIntros?.gallery || {}) };
  const [photos, setPhotos] = useState<GalleryPhoto[] | null>(null);
  const [tag, setTag] = useState("All");
  const [lightbox, setLightbox] = useState(-1);

  useEffect(() => { fetchGallery().then(setPhotos).catch(() => setPhotos([])); }, []);

  const tags = useMemo(() => ["All", ...Array.from(new Set((photos || []).map((p) => p.tag).filter(Boolean)))], [photos]);
  const filtered = useMemo(() => (photos || []).filter((p) => tag === "All" || p.tag === tag), [photos, tag]);

  return (
    <div className="pb-24">
      <PageHero kicker={intro.kicker} title={accent(intro.title)} sub={intro.sub} />

      <div className="container-x">
        {/* tag filters */}
        <Reveal>
          <div className="flex flex-wrap items-center gap-2 mb-10">
            {tags.map((t) => {
              const n = t === "All" ? (photos || []).length : (photos || []).filter((p) => p.tag === t).length;
              return (
                <button key={t} onClick={() => setTag(t)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md font-mono text-[11px] uppercase tracking-[0.14em] border transition-all duration-300 cursor-pointer ${tag === t ? "bg-flame text-coal border-flame font-bold" : "border-line text-fog hover:border-flame hover:text-flame"}`}>
                  {t}
                  <span className={`font-bold ${tag === t ? "text-coal/70" : "text-fog/60"}`}>{n}</span>
                </button>
              );
            })}
            <span className="ml-auto font-mono text-[11px] uppercase tracking-[0.2em] text-fog hidden sm:block">
              {filtered.length} frame{filtered.length === 1 ? "" : "s"}
            </span>
          </div>
        </Reveal>

        {!photos ? (
          <div className="flex justify-center py-24 text-fog"><Spinner className="w-9 h-9 text-saffron" /></div>
        ) : filtered.length === 0 ? (
          <div className="card-dark flex flex-col items-center text-center py-20 px-6">
            <Icon name="image" className="w-12 h-12 text-fog mb-4" />
            <h3 className="display text-2xl text-snow">No photos in this frame yet.</h3>
            <p className="mt-2 text-sm text-fog">The guides are out shooting — check back soon, or add photos from the CMS.</p>
          </div>
        ) : (
          /* masonry via CSS columns */
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 [&>*]:mb-5">
            {filtered.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 90} className="break-inside-avoid">
                <button
                  onClick={() => setLightbox(i)}
                  className="group relative block w-full overflow-hidden rounded-lg border border-line text-left cursor-zoom-in transition-all duration-300 hover:border-saffron/70 hover:-translate-y-1"
                  aria-label={`Open photo: ${p.caption || p.tag}`}
                >
                  <img src={p.src} alt={p.caption || p.tag} loading="lazy" className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                  {/* caption scrim */}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/45 to-transparent p-4 pt-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    {p.tag && (
                      <span className="inline-block font-mono text-[9px] uppercase tracking-[0.2em] text-coal bg-saffron font-bold px-2 py-0.5 rounded-sm mb-1.5">{p.tag}</span>
                    )}
                    <span className="block display text-[15px] text-[#f1f5f2] leading-snug">{p.caption}</span>
                  </span>
                  {/* corner zoom hint */}
                  <span className="absolute top-3 right-3 w-8 h-8 rounded-md bg-ink/60 backdrop-blur-sm border border-line/50 flex items-center justify-center text-[#f1f5f2] opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
                    <Icon name="search" className="w-4 h-4" />
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* lightbox */}
      <Lightbox photos={filtered} index={lightbox} onClose={() => setLightbox(-1)} onNav={setLightbox} />
    </div>
  );
}

/* ---------------- lightbox ---------------- */

function Lightbox({ photos, index, onClose, onNav }: {
  photos: GalleryPhoto[]; index: number; onClose: () => void; onNav: (i: number) => void;
}) {
  useEffect(() => {
    if (index < 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onNav((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [index, photos.length, onClose, onNav]);

  if (index < 0 || !photos.length) return null;
  const p = photos[index];

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-10 fade-in">
      <div className="absolute inset-0 bg-ink/92 backdrop-blur-md" onClick={onClose} />
      <div className="relative max-w-5xl w-full pop-in">
        <img key={index} src={p.src} alt={p.caption || p.tag} className="fade-in w-full max-h-[72vh] object-contain rounded-md border border-line shadow-2xl shadow-ink" />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            {p.tag && <span className="inline-block font-mono text-[9px] uppercase tracking-[0.2em] text-coal bg-saffron font-bold px-2 py-0.5 rounded-sm mb-1.5">{p.tag}</span>}
            <p className="display text-lg text-snow leading-snug">{p.caption}</p>
            <p className="font-mono text-[11px] text-fog mt-1">
              <span className="text-saffron">{String(index + 1).padStart(2, "0")}</span> / {String(photos.length).padStart(2, "0")}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button onClick={() => onNav((index - 1 + photos.length) % photos.length)} aria-label="Previous photo"
              className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer">
              <Icon name="chevronLeft" className="w-4 h-4" />
            </button>
            <button onClick={() => onNav((index + 1) % photos.length)} aria-label="Next photo"
              className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors cursor-pointer">
              <Icon name="chevronRight" className="w-4 h-4" />
            </button>
            <button onClick={onClose} aria-label="Close gallery"
              className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-flame hover:border-flame transition-colors cursor-pointer">
              <Icon name="x" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
