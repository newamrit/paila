import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Icon } from "./Icons";
import { useUI } from "../lib/ui";
import type { Currency } from "../lib/ui";
import { useSite } from "../App";
import { DEFAULT_SECTIONS, DEFAULT_FOOTER_BLURB, DEFAULT_FOOTER_CREDIT, DEFAULT_CTA_LABEL, pkgRegion, pkgCustom, resolveLabels } from "../lib/data";
import type { Settings, VisibilityFlags } from "../lib/data";

/* ---------------- logo ---------------- */

export function LogoMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="10" fill="#012871" />
      <circle cx="34" cy="13" r="5" fill="#F35500" />
      <path d="M5 38 18 13l8 13.5L32 18l11 20Z" fill="#F1F5F2" />
      <path d="M18 13l3.6 6-3.6 2.8-3.6-2.8Z" fill="#F35500" />
      <path d="M24 22.5 26 26.5 24 28.5l-2-2Z" fill="#12242E" opacity=".35" />
    </svg>
  );
}

export function Logo({ logoUrl }: { logoUrl?: string }) {
  return (
    <Link to="/" className="flex items-center gap-3 group" aria-label="Paila Nepal — home">
      {logoUrl ? (
        <img src={logoUrl} alt="Paila Nepal" className="h-12 md:h-[54px] w-auto max-w-[220px] object-contain transition-transform duration-300 group-hover:-rotate-2 drop-shadow-sm" />
      ) : (
        <>
          <LogoMark className="w-12 h-12 md:w-[54px] md:h-[54px] transition-transform duration-300 group-hover:-rotate-6 drop-shadow-sm" />
          <span className="leading-none">
            <span className="block font-display font-bold text-[22px] md:text-2xl tracking-tight text-snow">
              Paila<span className="text-saffron"> Nepal</span>
            </span>
            <span className="block font-mono text-[9px] tracking-[0.34em] uppercase mt-1 text-fog">
              Treks · Tours · Safaris
            </span>
          </span>
        </>
      )}
    </Link>
  );
}

/* ---------------- prayer flags ---------------- */

const FLAG_COLORS = ["#012871", "#F1F5F2", "#C8452C", "#4C7C59", "#F35500"];

export function PrayerFlags({ className = "" }: { className?: string }) {
  return (
    <div className={`overflow-hidden select-none ${className}`} aria-hidden="true">
      <div className="flex">
        {Array.from({ length: 40 }).map((_, i) => (
          <svg key={i} viewBox="0 0 26 30" className="w-6 md:w-7 shrink-0" style={{ marginTop: i % 2 ? 2 : 0 }}>
            <path
              d="M2 2h22v18l-11 6L2 20Z"
              fill={FLAG_COLORS[i % 5]}
              opacity="0.92"
              className="flag-flutter"
              style={{ animationDelay: `${(i % 7) * 0.22}s`, transformOrigin: "13px 2px" }}
            />
          </svg>
        ))}
      </div>
    </div>
  );
}

/* ---------------- marquee ---------------- */

export function Marquee({ items }: { items: string[] }) {
  const row = items.map((t, i) => (
    <span key={i} className="inline-flex items-center gap-6 md:gap-10 pr-6 md:pr-10">
      <span className="font-display font-semibold text-sm md:text-base text-snow/85 whitespace-nowrap">{t}</span>
      <Icon name="mountain" className="w-4 h-4 text-saffron shrink-0" />
    </span>
  ));
  return (
    <div className="relative bg-pine border-y border-line py-3.5 overflow-hidden">
      <div className="marquee-track flex w-max">{row}{row}</div>
    </div>
  );
}

/* ---------------- currency & theme controls ---------------- */

export function CurrencySwitch({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useUI();
  const opts: { id: Currency; label: string }[] = [
    { id: "USD", label: "$ USD" },
    { id: "NPR", label: "\u0930\u0942 NPR" },
  ];
  return (
    <div className={`flex rounded-md border border-line overflow-hidden ${className}`} role="group" aria-label="Currency">
      {opts.map((o) => (
        <button
          key={o.id}
          onClick={() => setCurrency(o.id)}
          aria-pressed={currency === o.id}
          className={`px-2.5 py-1.5 font-mono text-[11px] tracking-wide transition-all duration-300 cursor-pointer ${
            currency === o.id ? "bg-saffron text-coal font-bold" : "text-fog hover:text-snow hover:bg-pine2"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useUI();
  const light = theme === "light";
  return (
    <button
      onClick={toggleTheme}
      role="switch"
      aria-checked={light}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      title={light ? "Dark mode" : "Light mode"}
      className={`w-9 h-9 shrink-0 rounded-md border flex items-center justify-center transition-all duration-300 cursor-pointer hover:-translate-y-0.5 ${
        light
          ? "border-saffron/70 bg-saffron/15 text-saffron shadow-sm shadow-saffron/20 hover:bg-saffron/25"
          : "border-line text-fog hover:text-saffron hover:border-saffron"
      } ${className}`}
    >
      <span key={theme} className="pop-in block">
        <Icon name={light ? "moon" : "sun"} className={`w-4 h-4 transition-transform duration-500 ${light ? "-rotate-12" : "rotate-12"}`} />
      </span>
    </button>
  );
}

/* ---------------- navigation ---------------- */

export function visibleLinks(settings?: Settings) {
  const vis: VisibilityFlags = { ...DEFAULT_SECTIONS, ...(settings?.sections || {}) };
  const L = resolveLabels(settings?.labels);
  const all = [
    { to: "/", label: L.navHome, show: true },
    { to: "/packages", label: L.navPackages, show: vis.pagePackages },
    { to: "/gallery", label: L.navGallery, show: vis.pageGallery },
    { to: "/blogs", label: L.navBlogs, show: vis.pageBlogs },
    { to: "/about", label: L.navAbout, show: vis.pageAbout },
    { to: "/contact", label: L.navContact, show: vis.pageContact },
  ];
  return all.filter((l) => l.show);
}

export function Nav({ settings }: { settings: Settings }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { packages } = useSite();
  const vis: VisibilityFlags = { ...DEFAULT_SECTIONS, ...(settings.sections || {}) };
  const links = visibleLinks(settings);
  const live = packages.filter((p) => p.active);
  const counts = {
    all: live.length,
    domestic: live.filter((p) => pkgRegion(p) === "Domestic").length,
    international: live.filter((p) => pkgRegion(p) === "International").length,
    custom: live.filter(pkgCustom).length,
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* ticker */}
      {vis.ticker && (
        <div className={`hidden md:block bg-ink border-b border-line/60 transition-all duration-500 ${scrolled ? "h-0 opacity-0 overflow-hidden border-0" : ""}`}>
          <div className="container-x flex items-center justify-between py-2 font-mono text-[11px] tracking-wider text-fog">
            <span className="flex items-center gap-2 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-saffron pulse-dot shrink-0" />
              {settings.tickerText}
            </span>
            <span className="flex items-center gap-6 shrink-0">
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-saffron transition-colors">
                <Icon name="phone" className="w-3.5 h-3.5" /> {settings.phone}
              </a>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 hover:text-saffron transition-colors">
                <Icon name="mail" className="w-3.5 h-3.5" /> {settings.email}
              </a>
            </span>
          </div>
        </div>
      )}

      {/* main bar */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? "bg-pine/95 backdrop-blur-md border-b border-line shadow-lg shadow-ink/40" : "bg-gradient-to-b from-ink/80 to-transparent"} ${!scrolled && vis.ticker ? "md:top-[33px]" : ""}`}>
        <nav className="container-x flex items-center justify-between h-[76px]">
          <Logo logoUrl={settings.logoUrl} />
          <ul className="hidden lg:flex items-center gap-1">
            {links.map((l) =>
              l.to === "/packages" ? (
                <li key={l.to} className="relative group/dd">
                  <NavLink
                    to={l.to}
                    className={({ isActive }) =>
                      `relative flex items-center gap-1.5 px-4 py-2 font-display font-semibold text-[15px] transition-colors after:absolute after:left-4 after:right-4 after:-bottom-0.5 after:h-0.5 after:bg-saffron after:scale-x-0 after:transition-transform after:duration-300 after:origin-left group-hover/dd:after:scale-x-100 ${isActive ? "text-saffron after:scale-x-100" : "text-snow/85 hover:text-snow"}`
                    }
                  >
                    {l.label}
                    <Icon name="chevronDown" className="w-3.5 h-3.5 transition-transform duration-300 group-hover/dd:rotate-180 text-fog group-hover/dd:text-saffron" />
                  </NavLink>
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 opacity-0 invisible translate-y-2 group-hover/dd:opacity-100 group-hover/dd:visible group-hover/dd:translate-y-0 transition-all duration-300 z-50">
                    <div className="w-[320px] rounded-lg bg-pine border border-line shadow-2xl shadow-ink/70 p-2">
                      <p className="px-3 pt-2 pb-1.5 font-mono text-[9px] uppercase tracking-[0.26em] text-fog">Browse the collection</p>
                      {([
                        { to: "/packages", icon: "compass" as const, label: "All routes", hint: "Every trail we run", n: counts.all, tone: "text-saffron" },
                        { to: "/packages?view=domestic", icon: "mountain" as const, label: "Domestic · Nepal", hint: "Treks & tours within Nepal", n: counts.domestic, tone: "text-ok" },
                        { to: "/packages?view=international", icon: "globe" as const, label: "International", hint: "Outbound from Kathmandu", n: counts.international, tone: "text-glacier" },
                        { to: "/packages?view=custom", icon: "users" as const, label: "Custom Packages", hint: "Schools, colleges & corporate", n: counts.custom, tone: "text-flame" },
                      ]).map((r) => (
                        <Link key={r.to} to={r.to}
                          className="group/row flex items-center gap-3.5 px-3 py-3 rounded-md hover:bg-pine2 transition-colors duration-200">
                          <span className={`w-10 h-10 shrink-0 rounded-md bg-ink border border-line flex items-center justify-center ${r.tone} group-hover/row:scale-110 transition-transform duration-200`}>
                            <Icon name={r.icon} className="w-4 h-4" />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="display block text-[15px] text-snow group-hover/row:text-saffron transition-colors leading-tight">{r.label}</span>
                            <span className="block text-[11px] text-fog mt-0.5">{r.hint}</span>
                          </span>
                          <span className="font-mono text-[11px] text-fog tabular-nums group-hover/row:text-saffron transition-colors">{r.n}</span>
                          <Icon name="arrowRight" className="w-3.5 h-3.5 text-fog opacity-0 -translate-x-1 group-hover/row:opacity-100 group-hover/row:translate-x-0 group-hover/row:text-saffron transition-all duration-200" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </li>
              ) : (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end={l.to === "/"}
                    className={({ isActive }) =>
                      `relative px-4 py-2 font-display font-semibold text-[15px] transition-colors after:absolute after:left-4 after:right-4 after:-bottom-0.5 after:h-0.5 after:bg-saffron after:scale-x-0 after:transition-transform after:duration-300 after:origin-left hover:after:scale-x-100 ${isActive ? "text-saffron after:scale-x-100" : "text-snow/85 hover:text-snow"}`
                    }
                  >
                    {l.label}
                  </NavLink>
                </li>
              )
            )}
          </ul>
          <div className="flex items-center gap-2.5">
            <div className="hidden md:block">
              <CurrencySwitch />
            </div>
            <ThemeToggle />
            {vis.bookingCta && vis.pageContact && (
              <Link to="/contact" className="btn-solid hidden sm:inline-flex py-2.5">
                {settings.ctaLabel || DEFAULT_CTA_LABEL} <Icon name="arrowRight" className="w-4 h-4" />
              </Link>
            )}
            <button onClick={() => setOpen(true)} className="lg:hidden p-2 text-snow hover:text-saffron transition-colors" aria-label="Open menu">
              <Icon name="menu" className="w-7 h-7" />
            </button>
          </div>
        </nav>
      </header>

      {/* mobile overlay */}
      <div className={`fixed inset-0 z-[90] lg:hidden transition-all duration-500 ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
        <div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
        <div className={`absolute right-0 top-0 h-full w-[86%] max-w-sm bg-pine border-l border-line flex flex-col transition-transform duration-500 ${open ? "translate-x-0" : "translate-x-full"}`}>
          <div className="flex items-center justify-between p-5 border-b border-line">
            <Logo logoUrl={settings.logoUrl} />
            <button onClick={() => setOpen(false)} className="p-2 text-fog hover:text-saffron transition-colors" aria-label="Close menu">
              <Icon name="x" className="w-6 h-6" />
            </button>
          </div>
          <ul className="flex-1 flex flex-col py-6 px-5 gap-1 overflow-y-auto">
            {links.map((l, i) => (
              <React.Fragment key={l.to}>
                <li className={open ? "pop-in" : ""} style={{ animationDelay: `${i * 70}ms` }}>
                  <NavLink
                    to={l.to}
                    end={l.to === "/"}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-4 rounded-md font-display font-bold text-2xl ${isActive ? "bg-pine2 text-saffron" : "text-snow hover:bg-pine2/60"}`
                    }
                  >
                    {l.label}
                    <Icon name="arrowUpRight" className="w-5 h-5 opacity-50" />
                  </NavLink>
                </li>
                {l.to === "/packages" && (
                  <li className="pl-6 flex flex-col gap-1 pb-2">
                    {[
                      { to: "/packages?view=domestic", label: "Domestic · Nepal", icon: "mountain" as const, tone: "text-[#7fc48f]" },
                      { to: "/packages?view=international", label: "International", icon: "globe" as const, tone: "text-glacier" },
                      { to: "/packages?view=custom", label: "Custom Packages", icon: "users" as const, tone: "text-flame" },
                    ].map((s) => (
                      <Link key={s.to} to={s.to} className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-display font-semibold text-fog hover:text-snow hover:bg-pine2/60 transition-colors">
                        <Icon name={s.icon} className={`w-4 h-4 ${s.tone}`} /> {s.label}
                      </Link>
                    ))}
                  </li>
                )}
              </React.Fragment>
            ))}
            {vis.bookingCta && vis.pageContact && (
              <li className="mt-4 px-4">
                <Link to="/contact" className="btn-solid w-full justify-center text-lg">{settings.ctaLabel || DEFAULT_CTA_LABEL}</Link>
              </li>
            )}
          </ul>
          <div className="px-5 pt-5 border-t border-line flex items-center gap-3">
            <CurrencySwitch className="flex-1 [&>button]:flex-1" />
            <ThemeToggle />
          </div>
          <div className="p-5 space-y-2 font-mono text-xs text-fog">
            <p className="flex items-center gap-2"><Icon name="mapPin" className="w-4 h-4 text-saffron" /> Chabahil, Kathmandu</p>
            <p className="flex items-center gap-2"><Icon name="phone" className="w-4 h-4 text-saffron" /> {settings.phone}</p>
            <p className="flex items-center gap-2"><Icon name="mail" className="w-4 h-4 text-saffron" /> {settings.email}</p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------------- Kathmandu skyline ---------------- */

export function KathmanduSkyline() {
  return (
    <div className="relative overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 1440 260"
        role="img"
        aria-label="Silhouette of the Kathmandu skyline — Dharahara, Swayambhunath, Taleju and Boudhanath"
        className="block w-full min-w-[760px] h-auto mx-auto select-none"
      >
        <circle cx="800" cy="204" r="92" style={{ fill: "var(--t-saffron)" }} opacity="0.13" />
        <circle cx="800" cy="204" r="56" style={{ fill: "var(--t-saffron)" }} opacity="0.11" />
        <path opacity="0.55" style={{ fill: "var(--sky-ridge)" }}
          d="M0 208 L70 158 L140 190 L232 128 L318 180 L410 142 L520 194 L628 134 L740 188 L842 152 L950 196 L1062 140 L1170 188 L1276 156 L1380 194 L1440 172 L1440 260 L0 260 Z" />
        <g strokeWidth="1.6" fill="none" opacity="0.5" strokeLinecap="round" style={{ stroke: "var(--sky-bird)" }}>
          <path d="M318 84 q6 -6 12 0 q6 -6 12 0" />
          <path d="M356 68 q5 -5 10 0 q5 -5 10 0" />
          <path d="M1226 92 q6 -6 12 0 q6 -6 12 0" />
        </g>
        <g style={{ fill: "var(--sky-fill)" }}>
          <rect x="0" y="196" width="40" height="64" />
          <rect x="36" y="210" width="30" height="50" />
          <path d="M64 260 V214 L86 194 L108 214 V260 Z" />
          <rect x="104" y="218" width="34" height="42" />
          <rect x="134" y="200" width="28" height="60" />
          <rect x="140" y="190" width="8" height="12" />
          <rect x="158" y="214" width="34" height="46" />
          <path d="M188 260 V218 L207 200 L226 218 V260 Z" />
          <path d="M236 260 Q262 214 300 206 Q338 214 364 260 Z" />
          <path d="M272 206 A28 28 0 0 1 328 206 Z" />
          <rect x="286" y="166" width="28" height="16" />
          <path d="M289 166 L311 166 L300 122 Z" />
          <rect x="298.5" y="108" width="3" height="14" />
          <circle cx="300" cy="104" r="4" />
          <rect x="398" y="248" width="64" height="12" />
          <rect x="404" y="238" width="52" height="22" />
          <path d="M416 238 L420 100 L440 100 L444 238 Z" />
          <rect x="411" y="104" width="38" height="8" />
          <rect x="417" y="82" width="26" height="22" />
          <path d="M420 82 L440 82 L430 44 Z" />
          <rect x="428.8" y="26" width="2.4" height="18" />
          <circle cx="430" cy="22" r="4" />
          <rect x="548" y="246" width="204" height="14" />
          <rect x="560" y="236" width="180" height="24" />
          <rect x="598" y="198" width="104" height="38" />
          <path d="M568 198 L732 198 L710 176 L590 176 Z" />
          <rect x="614" y="152" width="72" height="24" />
          <path d="M588 152 L712 152 L694 132 L606 132 Z" />
          <rect x="628" y="110" width="44" height="22" />
          <path d="M604 110 L696 110 L680 92 L620 92 Z" />
          <rect x="646" y="76" width="8" height="16" />
          <circle cx="650" cy="70" r="5" />
          <circle cx="650" cy="61" r="4" />
          <circle cx="650" cy="53" r="3" />
          <rect x="649" y="38" width="2" height="15" />
          <circle cx="650" cy="35" r="2.5" />
          <rect x="748" y="216" width="32" height="44" />
          <rect x="776" y="206" width="26" height="54" />
          <rect x="772" y="200" width="34" height="8" />
          <rect x="852" y="234" width="226" height="26" />
          <rect x="870" y="218" width="190" height="16" />
          <rect x="888" y="202" width="154" height="16" />
          <path d="M888 202 A77 60 0 0 1 1042 202 Z" />
          <rect x="943" y="116" width="44" height="26" />
          <path d="M946 116 L984 116 L965 52 Z" />
          <path d="M952 52 L978 52 L972 44 L958 44 Z" />
          <circle cx="965" cy="36" r="4.5" />
          <rect x="964" y="18" width="2" height="18" />
          <circle cx="965" cy="16" r="2.5" />
          <rect x="1140" y="240" width="70" height="20" />
          <rect x="1152" y="210" width="46" height="30" />
          <path d="M1146 210 L1204 210 L1196 192 L1154 192 Z" />
          <path d="M1154 192 L1196 192 L1189 176 L1161 176 Z" />
          <path d="M1161 176 L1189 176 L1183 162 L1167 162 Z" />
          <path d="M1167 162 L1183 162 L1175 122 Z" />
          <circle cx="1175" cy="116" r="3.5" />
          <rect x="1174" y="102" width="2" height="14" />
          <path d="M1262 260 A28 26 0 0 1 1318 260 Z" />
          <rect x="1280" y="222" width="20" height="12" />
          <path d="M1283 222 L1297 222 L1290 186 Z" />
          <circle cx="1290" cy="182" r="3" />
          <rect x="1330" y="212" width="38" height="48" />
          <path d="M1364 260 V218 L1384 200 L1404 218 V260 Z" />
          <rect x="1400" y="206" width="40" height="54" />
          <rect x="1408" y="196" width="9" height="12" />
        </g>
        <g style={{ fill: "var(--t-ink)" }}>
          <rect x="952" y="96" width="26" height="2.5" />
          <rect x="956" y="80" width="18" height="2.5" />
          <rect x="960" y="66" width="11" height="2" />
          <path d="M290.5 173 q3.5 -3.5 7 0 q-3.5 3 -7 0 Z" />
          <path d="M302.5 173 q3.5 -3.5 7 0 q-3.5 3 -7 0 Z" />
          <path d="M298 176 L302 176 L300 181 Z" />
          <circle cx="300" cy="169.5" r="1.2" />
          <path d="M948 124 q4.5 -4.5 9 0 q-4.5 4 -9 0 Z" />
          <path d="M963 124 q4.5 -4.5 9 0 q-4.5 4 -9 0 Z" />
          <path d="M962.5 130 L967.5 130 L965 136 Z" />
          <circle cx="965" cy="120.5" r="1.4" />
          <path d="M640 236 v-16 a10 10 0 0 1 20 0 v16 Z" />
          <path d="M1168 240 v-12 a7 7 0 0 1 14 0 v12 Z" />
        </g>
        <g style={{ fill: "var(--t-saffron)" }}>
          <path className="flag-flutter" style={{ animationDelay: "0.2s" }} d="M300 100 L318 106 L300 112 Z" />
          <path className="flag-flutter" style={{ animationDelay: "0.9s" }} d="M965 20 L983 26 L965 32 Z" />
          <path className="flag-flutter" style={{ animationDelay: "1.5s" }} d="M1290 176 L1304 181 L1290 186 Z" />
        </g>
        <g style={{ fill: "var(--t-saffron)" }}>
          <rect className="twinkle" style={{ animationDelay: "0s" }} x="14" y="212" width="4" height="7" />
          <rect className="twinkle" style={{ animationDelay: "0.6s" }} x="48" y="224" width="4" height="7" />
          <rect className="twinkle" style={{ animationDelay: "1.2s" }} x="116" y="230" width="4" height="6" />
          <rect className="twinkle" style={{ animationDelay: "0.3s" }} x="168" y="228" width="4" height="7" />
          <rect className="twinkle" style={{ animationDelay: "0.4s" }} x="428" y="132" width="4" height="9" />
          <rect className="twinkle" style={{ animationDelay: "1s" }} x="428" y="164" width="4" height="9" />
          <rect className="twinkle" style={{ animationDelay: "0.2s" }} x="606" y="208" width="5" height="9" />
          <rect className="twinkle" style={{ animationDelay: "1.3s" }} x="646" y="208" width="5" height="9" />
          <rect className="twinkle" style={{ animationDelay: "0.8s" }} x="688" y="208" width="5" height="9" />
          <rect className="twinkle" style={{ animationDelay: "0.7s" }} x="1414" y="220" width="4" height="7" />
        </g>
      </svg>
    </div>
  );
}

/* ---------------- footer ---------------- */

export function Footer({ settings, packages }: { settings: Settings; packages: { slug: string; title: string }[] }) {
  const vis: VisibilityFlags = { ...DEFAULT_SECTIONS, ...(settings.sections || {}) };
  const L = resolveLabels(settings.labels);
  const explore = [...visibleLinks(settings).slice(1)];
  const blurb = settings.footerBlurb ?? DEFAULT_FOOTER_BLURB;
  const credit = settings.footerCredit ?? DEFAULT_FOOTER_CREDIT;
  const creditParts = credit.split("♥");
  return (
    <footer className="relative bg-ink border-t border-line overflow-hidden">
      {vis.flags && <PrayerFlags className="opacity-70" />}
      {vis.skyline && (
        <>
          <KathmanduSkyline />
          <div className="container-x -mt-5 md:-mt-7 relative z-10 hidden sm:flex justify-start">
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-fog/60">
              Dharahara · Swayambhunath · Taleju · Boudhanath — the skyline from our Chabahil rooftop
            </p>
          </div>
        </>
      )}
      <div className="container-x pt-10 pb-8 relative">
        <p className="font-display font-bold text-[19vw] md:text-[11rem] leading-[0.85] tracking-tighter text-outline select-none absolute -top-4 md:top-0 right-0 whitespace-nowrap pointer-events-none" aria-hidden="true">
          PAILA
        </p>
        <div className="relative flex flex-wrap gap-x-12 gap-y-12">
          <div className="min-w-[260px] flex-[1.4]">
            <Logo logoUrl={settings.logoUrl} />
            <p className="mt-5 text-sm text-fog leading-relaxed max-w-xs">{blurb}</p>
            {vis.footerSocials && (
              <div className="flex gap-2.5 mt-6">
                {([["facebook", settings.facebook], ["instagram", settings.instagram], ["youtube", settings.youtube], ["whatsapp", `https://wa.me/${settings.whatsapp}`]] as const).map(([n, href]) => (
                  <a key={n} href={href} target="_blank" rel="noreferrer" aria-label={n}
                    className="w-10 h-10 rounded-md border border-line flex items-center justify-center text-fog hover:text-coal hover:bg-saffron hover:border-saffron transition-all duration-300 hover:-translate-y-1">
                    <Icon name={n} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="min-w-[160px] flex-1">
            <h4 className="kicker mb-5">{L.footerExplore}</h4>
            <ul className="space-y-3 text-sm">
              {explore.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-mist hover:text-saffron transition-colors inline-flex items-center gap-2 group">
                    <span className="w-1 h-1 bg-saffron/60 rounded-full group-hover:w-3 transition-all duration-300" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {vis.pagePackages && (
            <div className="min-w-[190px] flex-1">
              <h4 className="kicker mb-5">{L.footerTrails}</h4>
              <ul className="space-y-3 text-sm">
                {packages.slice(0, 5).map((p) => (
                  <li key={p.slug}>
                    <Link to={`/packages/${p.slug}`} className="text-mist hover:text-saffron transition-colors">{p.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="min-w-[220px] flex-1">
            <h4 className="kicker mb-5">{L.footerFindUs}</h4>
            <ul className="space-y-3.5 text-sm text-mist">
              <li className="flex gap-3"><Icon name="mapPin" className="w-4 h-4 text-saffron shrink-0 mt-0.5" /> {settings.address}</li>
              <li className="flex gap-3"><Icon name="phone" className="w-4 h-4 text-saffron shrink-0" /> {settings.phone}</li>
              <li className="flex gap-3"><Icon name="mail" className="w-4 h-4 text-saffron shrink-0" /> {settings.email}</li>
              <li className="flex gap-3"><Icon name="clock" className="w-4 h-4 text-saffron shrink-0" /> {settings.hours}</li>
            </ul>
          </div>
        </div>
        <div className="relative mt-12 pt-6 border-t border-line flex flex-col md:flex-row items-center justify-between gap-3 font-mono text-[11px] text-fog/80 tracking-wide">
          <p>© {new Date().getFullYear()} {settings.siteName} · {settings.license}</p>
          <p>{creditParts[0]}<span className="text-flame">♥</span>{creditParts.slice(1).join("♥")}</p>
        </div>
      </div>
    </footer>
  );
}
