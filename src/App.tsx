import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Icon } from "./components/Icons";
import { Nav, Footer, PrayerFlags } from "./components/Nav";
import { Toaster, accent } from "./components/shared";
import { UIProvider } from "./lib/ui";
import { fetchSettings, fetchPackages, getMode, DEFAULT_SECTIONS, seedSettings, resolveMaintenance, DEFAULT_FAVICON } from "./lib/data";
import type { Settings, Package, Mode, VisibilityFlags, MaintenanceConfig } from "./lib/data";
import Home from "./pages/Home";
import { PackagesPage, PackageDetailPage } from "./pages/Tours";
import { BlogsPage, BlogDetailPage } from "./pages/Blogs";
import GalleryPage from "./pages/Gallery";
import { AboutPage, ContactPage, NotFoundPage } from "./pages/InfoPages";
import { AdminLogin, AdminArea } from "./admin/Admin";
import AdminDashboard from "./admin/Dashboard";
import AdminPackages from "./admin/AdminPackages";
import AdminBookings from "./admin/AdminBookings";
import AdminBlogs from "./admin/AdminBlogs";
import AdminGallery from "./admin/AdminGallery";
import AdminActivity from "./admin/AdminActivity";
import AdminSettings from "./admin/AdminSettings";
import AdminContent from "./admin/AdminContent";

/* ---------------- site context ---------------- */

interface SiteCtx {
  settings: Settings;
  packages: Package[];
  mode: Mode | null;
  loading: boolean;
  refresh: () => void;
}

const Ctx = createContext<SiteCtx>({ settings: seedSettings, packages: [], mode: null, loading: true, refresh: () => {} });
export const useSite = () => useContext(Ctx);

function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(seedSettings);
  const [packages, setPackages] = useState<Package[]>([]);
  const [mode, setMode] = useState<Mode | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [m, s, p] = await Promise.all([getMode(), fetchSettings(), fetchPackages()]);
      setMode(m);
      setSettings(s);
      setPackages(p);
    } catch {
      setMode("demo");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* browser-tab icon — live-swapped whenever the CMS saves a new favicon */
  useEffect(() => {
    const url = (settings.faviconUrl || "").trim() || DEFAULT_FAVICON;
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = url;
  }, [settings.faviconUrl]);

  /* remember the brand logo so the next page-load's boot animation can use it.
     Skip very large base64 payloads (demo mode) to stay within localStorage quota. */
  useEffect(() => {
    try {
      const url = (settings.logoUrl || "").trim();
      if (url && url.length < 900 * 1024) localStorage.setItem("paila_boot_logo", url);
      else localStorage.removeItem("paila_boot_logo");
    } catch { /* storage unavailable — boot falls back to the default mark */ }
  }, [settings.logoUrl]);

  return <Ctx.Provider value={{ settings, packages, mode, loading, refresh: load }}>{children}</Ctx.Provider>;
}

/* ---------------- scroll restore ---------------- */

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [pathname]);
  return null;
}

/* ---------------- back-to-top with progress ring ---------------- */

function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        setVisible(h.scrollTop > 500);
        setProgress(max > 0 ? h.scrollTop / max : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);
  const C = 2 * Math.PI * 20;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={`group fixed bottom-24 right-5 z-[80] transition-all duration-500 cursor-pointer ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"}`}
    >
      <span className="relative w-12 h-12 rounded-full bg-pine border border-line shadow-xl shadow-ink/50 flex items-center justify-center text-fog group-hover:text-saffron group-hover:border-saffron group-hover:-translate-y-1 transition-all duration-300">
        <svg viewBox="0 0 44 44" className="absolute inset-0 w-full h-full -rotate-90">
          <circle cx="22" cy="22" r="20" fill="none" stroke="var(--t-line)" strokeWidth="2.5" />
          <circle cx="22" cy="22" r="20" fill="none" stroke="var(--t-saffron)" strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - progress)} className="transition-[stroke-dashoffset] duration-150" />
        </svg>
        <Icon name="chevronUp" className="w-5 h-5 relative" />
      </span>
      <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-fog opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
        Base camp
      </span>
    </button>
  );
}

/* ---------------- whatsapp bubble ---------------- */

function WhatsAppBubble() {
  const { settings } = useSite();
  const vis: VisibilityFlags = { ...DEFAULT_SECTIONS, ...(settings.sections || {}) };
  if (!vis.whatsapp) return null;
  return (
    <a
      href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent("Namaste! I have a question about a Paila Nepal trip.")}`}
      target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-[80] group flex items-center gap-0 hover:gap-3 bg-[#3d7a4e] text-[#f1f5f2] rounded-full pl-3.5 hover:pl-4 pr-3.5 py-3 shadow-xl shadow-ink/50 transition-all duration-300 hover:-translate-y-1"
    >
      <span className="max-w-0 overflow-hidden group-hover:max-w-[140px] whitespace-nowrap font-display font-bold text-sm transition-all duration-300 order-first">
        Ask the desk
      </span>
      <Icon name="whatsapp" className="w-6 h-6" />
      <span className="absolute -top-1 -left-1 w-3 h-3 rounded-full bg-saffron pulse-dot" />
    </a>
  );
}

/* ---------------- maintenance gate (trail-closed screen) ---------------- */

function MaintenanceScreen({ config, settings }: { config: MaintenanceConfig; settings: Settings }) {
  const { refresh } = useSite();
  // poll settings so the gate lifts on its own the moment the CMS flips it off
  useEffect(() => {
    const t = setInterval(() => refresh(), 15000);
    return () => clearInterval(t);
  }, [refresh]);
  return (
    <div className="min-h-screen bg-ink text-snow relative overflow-hidden flex flex-col">
      <PrayerFlags className="opacity-70" />
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_srgb,var(--t-saffron)_7%,transparent),transparent_65%)]" aria-hidden="true" />
      <p className="absolute right-0 top-10 font-display font-bold text-[24vw] md:text-[13rem] leading-none text-outline select-none pointer-events-none" aria-hidden="true">
        PAILA
      </p>
      {/* Nepali brand watermark, left edge — reads bottom-up like a prayer-wheel spine */}
      <p className="absolute left-1 md:left-5 top-1/2 -translate-y-1/2 font-display font-bold text-[22vw] md:text-[9rem] leading-none text-outline select-none pointer-events-none [writing-mode:vertical-rl] rotate-180" aria-hidden="true">
        पाइला
      </p>

      <div className="flex-1 flex items-center justify-center px-5 py-16 relative">
        <div className="w-full max-w-xl pop-in">
          <div className="card-dark overflow-hidden shadow-2xl shadow-ink/50 hover:shadow-saffron/10 transition-shadow duration-500">
            <div className="hazard h-3.5" aria-hidden="true" />
            <div className="p-8 md:p-10 text-center">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-flame border border-flame/50 bg-flame/10 rounded-full px-3.5 py-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-flame pulse-dot" /> Trail closed · scheduled maintenance
              </span>
              <h1 className="display text-3xl md:text-5xl leading-[1.05] mt-6">{accent(config.title)}</h1>
              <p className="mt-5 text-[15px] text-fog leading-relaxed">{config.message}</p>

              {config.showContact && (
                <div className="mt-8 pt-6 border-t border-line/70">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fog mb-4">Need us meanwhile?</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="btn-line py-2.5 text-sm">
                      <Icon name="phone" className="w-4 h-4" /> {settings.phone}
                    </a>
                    <a href={`mailto:${settings.email}`} className="btn-line py-2.5 text-sm">
                      <Icon name="mail" className="w-4 h-4" /> {settings.email}
                    </a>
                    {settings.whatsapp && (
                      <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer" className="btn-line py-2.5 text-sm border-sage/60 hover:border-sage">
                        <Icon name="whatsapp" className="w-4 h-4" /> WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-8 flex items-center justify-center gap-2.5 font-mono text-[11px] text-fog">
                <span className="w-1.5 h-1.5 rounded-full bg-ok pulse-dot shrink-0" />
                We'll be back on the trail shortly — this page checks for you.
              </div>
            </div>
            <div className="hazard h-3.5" aria-hidden="true" />
          </div>

          <div className="mt-6 flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.2em] text-fog/70">
            <span>© {new Date().getFullYear()} {settings.siteName}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- public layout ---------------- */

function PublicLayout({ children }: { children: React.ReactNode }) {
  const { settings, packages } = useSite();
  const maint = resolveMaintenance(settings.maintenance);
  if (maint.enabled) return <MaintenanceScreen config={maint} settings={settings} />;
  return (
    <div className="min-h-screen flex flex-col">
      <Nav settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} packages={packages.map((p) => ({ slug: p.slug, title: p.title }))} />
      <WhatsAppBubble />
      <BackToTop />
    </div>
  );
}

/* ---------------- page gate (CMS visibility) ---------------- */

function GatedPage({ flag, children }: { flag: keyof VisibilityFlags; children: React.ReactNode }) {
  const { settings } = useSite();
  const vis: VisibilityFlags = { ...DEFAULT_SECTIONS, ...(settings.sections || {}) };
  if (!vis[flag]) return <PublicLayout><NotFoundPage /></PublicLayout>;
  return <PublicLayout>{children}</PublicLayout>;
}

/* ---------------- error boundary (never a silent white screen) ---------------- */

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: "100vh", background: "#0b161d", color: "#f1f5f2", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "ui-monospace, monospace" }}>
          <div style={{ maxWidth: 620, textAlign: "center" }}>
            <p style={{ color: "#f35500", letterSpacing: "0.3em", fontSize: 11, textTransform: "uppercase" }}>Trail blocked</p>
            <h1 style={{ fontFamily: "Bricolage Grotesque, sans-serif", fontSize: 34, margin: "12px 0" }}>Something slipped on the scree.</h1>
            <pre style={{ background: "#12242e", border: "1px solid #284754", borderRadius: 8, padding: 16, fontSize: 12, textAlign: "left", overflow: "auto", color: "#e88b76" }}>
              {this.state.error.message}
            </pre>
            <button onClick={() => window.location.reload()} style={{ marginTop: 18, background: "#f35500", color: "#0b161d", border: 0, borderRadius: 6, padding: "10px 22px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              Reload the page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ---------------- app ---------------- */

export default function App() {
  useEffect(() => {
    (window as unknown as { __PAILA_READY__?: boolean }).__PAILA_READY__ = true;
    const boot = document.getElementById("boot");
    if (boot) boot.remove();
  }, []);
  return (
    <ErrorBoundary>
      <SiteProvider>
        <UIProvider>
          <div className="grain">
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
              <Route path="/packages" element={<GatedPage flag="pagePackages"><PackagesPage /></GatedPage>} />
              <Route path="/packages/:slug" element={<GatedPage flag="pagePackages"><PackageDetailPage /></GatedPage>} />
              <Route path="/blogs" element={<GatedPage flag="pageBlogs"><BlogsPage /></GatedPage>} />
              <Route path="/blogs/:slug" element={<GatedPage flag="pageBlogs"><BlogDetailPage /></GatedPage>} />
              <Route path="/gallery" element={<GatedPage flag="pageGallery"><GalleryPage /></GatedPage>} />
              <Route path="/about" element={<GatedPage flag="pageAbout"><AboutPage /></GatedPage>} />
              <Route path="/contact" element={<GatedPage flag="pageContact"><ContactPage /></GatedPage>} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminArea />}>
                <Route index element={<AdminDashboard />} />
                <Route path="packages" element={<AdminPackages />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="blogs" element={<AdminBlogs />} />
                <Route path="gallery" element={<AdminGallery />} />
                <Route path="activity" element={<AdminActivity />} />
                <Route path="content" element={<AdminContent />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
              <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
            </Routes>
            <Toaster />
          </div>
        </UIProvider>
      </SiteProvider>
    </ErrorBoundary>
  );
}
