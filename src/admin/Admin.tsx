import React, { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LogoMark } from "../components/Nav";
import { Icon } from "../components/Icons";
import { Modal, Spinner, toast } from "../components/shared";
import { useSite } from "../App";
import {
  login, logout, getToken, touchActivity, getIdleMs,
  SESSION_IDLE_LIMIT_MS, SESSION_WARN_MS, SESSION_EXPIRED_EVENT, SESSION_NOTICE_KEY,
  resolveMaintenance,
} from "../lib/data";

/* ---------------- session guard (30-min inactivity timeout) ---------------- */

function SessionGuard({ onLogout }: { onLogout: (msg?: string) => void }) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    const onExpired = () => {
      toast("Your session expired. Please sign in again.", "err");
      onLogout("Your session expired on the server.");
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);

    const EVENTS = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];
    const bump = () => touchActivity();
    EVENTS.forEach((ev) => window.addEventListener(ev, bump, { passive: true }));

    const tick = setInterval(() => {
      const idle = getIdleMs();
      if (idle >= SESSION_IDLE_LIMIT_MS) {
        onLogout("You were signed out after 30 minutes of inactivity.");
      } else if (SESSION_IDLE_LIMIT_MS - idle <= SESSION_WARN_MS) {
        setSecondsLeft(Math.ceil((SESSION_IDLE_LIMIT_MS - idle) / 1000));
      } else {
        setSecondsLeft(null);
      }
    }, 1000);

    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
      EVENTS.forEach((ev) => window.removeEventListener(ev, bump));
      clearInterval(tick);
    };
  }, [onLogout]);

  const stay = () => { touchActivity(); setSecondsLeft(null); toast("Session extended — welcome back.", "ok"); };

  return (
    <Modal open={secondsLeft !== null} onClose={stay} title="Still there?">
      <div className="text-center">
        <p className="display text-6xl text-saffron tabular-nums">{secondsLeft ?? 0}</p>
        <p className="mt-3 text-sm text-fog leading-relaxed">
          You've been idle for a while. For security, the CMS signs you out when the counter hits zero.
        </p>
        <div className="flex justify-center gap-3 mt-6">
          <button onClick={() => onLogout("You signed out of the CMS.")} className="btn-line py-2.5">Sign out</button>
          <button onClick={stay} className="btn-solid py-2.5"><Icon name="check" className="w-4 h-4" /> Keep me signed in</button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- admin area ---------------- */

export const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: "grid" as const, end: true },
  { to: "/admin/packages", label: "Packages", icon: "box" as const },
  { to: "/admin/bookings", label: "Bookings", icon: "inbox" as const },
  { to: "/admin/activity", label: "Activity log", icon: "clock" as const },
  { to: "/admin/blogs", label: "Blogs", icon: "doc" as const },
  { to: "/admin/gallery", label: "Gallery", icon: "image" as const },
  { to: "/admin/content", label: "Page content", icon: "edit" as const },
  { to: "/admin/settings", label: "Settings", icon: "gear" as const },
];

const TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/packages": "Packages",
  "/admin/bookings": "Bookings",
  "/admin/activity": "Activity log",
  "/admin/blogs": "Blogs",
  "/admin/gallery": "Gallery",
  "/admin/content": "Page content",
  "/admin/settings": "Settings",
};

export function AdminArea() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mode, settings } = useSite();
  const [authed] = useState(() => !!getToken());

  if (!authed) return <Navigate to="/admin/login" replace />;

  const doLogout = (msg?: string) => {
    logout();
    if (msg) { try { sessionStorage.setItem(SESSION_NOTICE_KEY, msg); } catch { /* ignore */ } }
    navigate("/admin/login", { replace: true });
  };

  const title = TITLES[location.pathname] || "CMS";
  const Brand = () =>
    settings.logoUrl ? (
      <img src={settings.logoUrl} alt="Paila Nepal" className="h-9 w-auto max-w-[150px] object-contain" />
    ) : (
      <>
        <LogoMark className="w-9 h-9 transition-transform duration-300 group-hover:-rotate-6" />
        <span className="font-display font-bold text-lg text-snow hidden sm:inline">Paila <span className="text-saffron">CMS</span></span>
      </>
    );

  return (
    <div className="min-h-screen bg-ink flex">
      <SessionGuard onLogout={doLogout} />

      <aside className="hidden lg:flex flex-col bg-pine border-r border-line sticky top-0 h-screen w-60 shrink-0">
        <Link to="/" className="flex items-center gap-3 px-6 h-[70px] border-b border-line group">
          <Brand />
        </Link>
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-md font-display font-semibold text-[15px] transition-all duration-200 ${
                  isActive ? "bg-saffron text-coal shadow-lg shadow-saffron/10" : "text-fog hover:text-snow hover:bg-pine2"
                }`
              }>
              <Icon name={item.icon} className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-line space-y-3">
          <div className="flex items-center justify-between px-2">
            <span className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] ${mode === "live" ? "text-[#7fc48f]" : "text-saffron"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${mode === "live" ? "bg-[#7fc48f]" : "bg-saffron"} pulse-dot`} />
              {mode === "live" ? "Live API" : "Demo data"}
            </span>
            <span className="font-mono text-[10px] text-fog">30m timeout</span>
          </div>
          <button onClick={() => doLogout()} className="w-full flex items-center gap-3 px-4 py-3 rounded-md font-display font-semibold text-[15px] text-fog hover:text-flame hover:bg-pine2 transition-all duration-200 cursor-pointer">
            <Icon name="logout" className="w-5 h-5" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-40 bg-ink/90 backdrop-blur-md border-b border-line">
          <div className="flex items-center gap-4 px-5 md:px-8 h-[70px]">
            <Link to="/" className="lg:hidden group"><Brand /></Link>
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-fog">Admin CMS</p>
              <h1 className="display text-xl text-snow truncate">{title}</h1>
            </div>
            <div className="ml-auto flex items-center gap-3">
              {resolveMaintenance(settings.maintenance).enabled && (
                <span className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-flame/60 bg-flame/10 font-mono text-[10px] uppercase tracking-[0.16em] text-flame">
                  <span className="w-1.5 h-1.5 rounded-full bg-flame pulse-dot" /> Maintenance on
                </span>
              )}
              <span className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md border font-mono text-[10px] uppercase tracking-[0.16em] ${mode === "live" ? "border-sage/60 text-[#7fc48f]" : "border-saffron/50 text-saffron"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${mode === "live" ? "bg-[#7fc48f]" : "bg-saffron"} pulse-dot`} />
                {mode === "live" ? "Live API" : "Demo mode"}
              </span>
              <Link to="/" className="w-9 h-9 rounded-md border border-line flex items-center justify-center text-fog hover:text-saffron hover:border-saffron transition-colors" title="View website">
                <Icon name="external" className="w-4 h-4" />
              </Link>
              <button onClick={() => doLogout()} className="w-9 h-9 rounded-md border border-line flex items-center justify-center text-fog hover:text-flame hover:border-flame transition-colors cursor-pointer" title="Sign out">
                <Icon name="logout" className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="lg:hidden flex gap-2 px-5 pb-3 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) =>
                  `shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-md font-display font-semibold text-sm transition-colors ${isActive ? "bg-saffron text-coal" : "text-fog bg-pine border border-line"}`
                }>
                <Icon name={item.icon} className="w-4 h-4" /> {item.label}
              </NavLink>
            ))}
          </div>
        </header>
        <main className="px-5 md:px-8 py-8 max-w-[1400px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/* ---------------- login ---------------- */

export function AdminLogin() {
  const navigate = useNavigate();
  const { mode, settings } = useSite();
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (getToken()) { navigate("/admin", { replace: true }); return; }
    try {
      const n = sessionStorage.getItem(SESSION_NOTICE_KEY);
      if (n) { setNotice(n); sessionStorage.removeItem(SESSION_NOTICE_KEY); }
    } catch { /* ignore */ }
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      await login(u, p);
      toast("Namaste! Welcome to the desk.", "ok");
      navigate("/admin", { replace: true });
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Login failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink relative overflow-hidden flex items-center justify-center px-5">
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_70%_10%,var(--t-pine2)_0%,var(--t-ink)_65%)] transition-colors duration-500" />
      <div className="absolute -right-20 -bottom-24 opacity-[0.08] pointer-events-none select-none" aria-hidden="true">
        <Icon name="mountain" className="w-[420px] h-[420px]" strokeWidth={0.6} />
      </div>

      <div className="relative w-full max-w-md pop-in">
        <Link to="/" className="flex items-center gap-3 w-fit mb-8">
          {settings.logoUrl ? (
            <img src={settings.logoUrl} alt="Paila Nepal" className="h-11 w-auto max-w-[200px] object-contain" />
          ) : (
            <>
              <LogoMark className="w-11 h-11" />
              <span className="font-display font-bold text-xl text-snow">Paila <span className="text-saffron">Nepal</span>
                <span className="block font-mono text-[9px] tracking-[0.3em] text-fog uppercase mt-0.5">Admin CMS</span>
              </span>
            </>
          )}
        </Link>

        <div className="card-dark p-7 md:p-8">
          <h1 className="display text-2xl text-snow">Sign in to the desk</h1>
          <p className="mt-1.5 text-sm text-fog">Manage packages, bookings, blogs and the whole website.</p>

          {notice && (
            <p className="mt-5 flex items-start gap-2 text-sm text-saffron bg-saffron/10 border border-saffron/40 rounded-md px-3 py-2.5">
              <Icon name="info" className="w-4 h-4 shrink-0 mt-0.5" /> {notice}
            </p>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="label-dark">Username</span>
              <input className="input-dark" value={u} onChange={(e) => setU(e.target.value)} placeholder="admin" autoFocus />
            </label>
            <label className="block">
              <span className="label-dark">Password</span>
              <input className="input-dark" type="password" value={p} onChange={(e) => setP(e.target.value)} placeholder="••••••••" />
            </label>
            {err && (
              <p className="flex items-start gap-2 text-sm text-[#e88b76] bg-flame/10 border border-flame/40 rounded-md px-3 py-2.5">
                <Icon name="alert" className="w-4 h-4 shrink-0 mt-0.5" /> {err}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-solid w-full justify-center disabled:opacity-60 disabled:cursor-wait">
              {busy ? <><Spinner className="w-4 h-4" /> Checking…</> : <><Icon name="logout" className="w-4 h-4" /> Enter the CMS</>}
            </button>
          </form>

          {mode === "demo" && (
            <p className="mt-5 text-center font-mono text-[11px] text-fog">
              Demo mode — sign in with <span className="text-saffron font-bold">admin</span> / <span className="text-saffron font-bold">admin123</span>
            </p>
          )}
        </div>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-fog/60">
          Sessions time out after 30 minutes of inactivity
        </p>
      </div>
    </div>
  );
}

/* ---------------- shared admin bits ---------------- */

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h2 className="display text-2xl md:text-3xl text-snow">{title}</h2>
        {sub && <p className="mt-1.5 text-sm text-fog max-w-xl">{sub}</p>}
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </div>
  );
}

export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="card-dark overflow-x-auto">
      <table className="w-full text-sm min-w-[760px]">{children}</table>
    </div>
  );
}

export function Th({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <th className={`text-left font-mono text-[10px] uppercase tracking-[0.18em] text-fog px-4 py-3.5 whitespace-nowrap ${className}`}>{children}</th>;
}

export function Td({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3.5 border-t border-line/60 text-mist align-middle ${className}`}>{children}</td>;
}

export function IconBtn({ onClick, icon, label, danger = false }: { onClick: () => void; icon: "edit" | "trash" | "eye"; label: string; danger?: boolean }) {
  return (
    <button onClick={onClick} title={label} aria-label={label}
      className={`w-9 h-9 rounded-md border flex items-center justify-center transition-all duration-200 cursor-pointer ${danger ? "border-line text-fog hover:text-flame hover:border-flame hover:bg-flame/10" : "border-line text-fog hover:text-saffron hover:border-saffron hover:bg-saffron/10"}`}>
      <Icon name={icon} className="w-4 h-4" />
    </button>
  );
}
