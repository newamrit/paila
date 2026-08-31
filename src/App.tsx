import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Icon } from "./components/Icons";
import { Nav, Footer } from "./components/Nav";
import { Toaster } from "./components/shared";
import { UIProvider } from "./lib/ui";
import { fetchSettings, fetchPackages, getMode, DEFAULT_SECTIONS, seedSettings } from "./lib/data";
import type { Settings, Package, Mode, VisibilityFlags } from "./lib/data";
import Home from "./pages/Home";
import { PackagesPage, PackageDetailPage } from "./pages/Tours";
import { BlogsPage, BlogDetailPage } from "./pages/Blogs";
import { AboutPage, ContactPage, NotFoundPage } from "./pages/InfoPages";
import { AdminLogin, AdminArea } from "./admin/Admin";
import AdminDashboard from "./admin/Dashboard";
import AdminPackages from "./admin/AdminPackages";
import AdminBookings from "./admin/AdminBookings";
import AdminBlogs from "./admin/AdminBlogs";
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

/* ---------------- public layout ---------------- */

function PublicLayout({ children }: { children: React.ReactNode }) {
  const { settings, packages } = useSite();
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

/* ---------------- error boundary (never render a silent white screen) ---------------- */

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: "100vh", background: "var(--t-ink)", color: "var(--t-snow)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "Spline Sans Mono, monospace" }}>
          <div style={{ maxWidth: 560, width: "100%", border: "1px solid var(--t-line)", borderRadius: 8, padding: 28, background: "var(--t-pine)" }}>
            <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.28em", textTransform: "uppercase", color: "var(--t-flame)" }}>Trail blocked — something broke</p>
            <h1 style={{ fontFamily: "Bricolage Grotesque, sans-serif", fontSize: 26, margin: "12px 0 8px" }}>The site hit a runtime error</h1>
            <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 12, lineHeight: 1.6, color: "var(--t-fog)", background: "var(--t-ink)", border: "1px solid var(--t-line)", borderRadius: 6, padding: 14, margin: "14px 0" }}>
              {String(this.state.error?.message || this.state.error)}
              {"\n\n"}{this.state.error?.stack?.split("\n").slice(0, 6).join("\n")}
            </pre>
            <button onClick={() => { this.setState({ error: null }); window.location.reload(); }}
              style={{ cursor: "pointer", background: "var(--t-saffron)", color: "#0b161d", border: 0, borderRadius: 6, padding: "10px 18px", fontWeight: 700, fontFamily: "Bricolage Grotesque, sans-serif" }}>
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
            <Route path="/about" element={<GatedPage flag="pageAbout"><AboutPage /></GatedPage>} />
            <Route path="/contact" element={<GatedPage flag="pageContact"><ContactPage /></GatedPage>} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminArea />}>
              <Route index element={<AdminDashboard />} />
              <Route path="packages" element={<AdminPackages />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="blogs" element={<AdminBlogs />} />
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
