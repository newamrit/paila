import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../components/Icons";
import { Spinner, StatusPill, toast } from "../components/shared";
import { PageHead, TableWrap, Th, Td } from "./Admin";
import { fetchBookings, fetchPackages, fetchBlogs, updateBookingStatus, fmtMoney, fmtDate } from "../lib/data";
import type { Booking, Package, Blog, BookingStatus } from "../lib/data";

export default function Dashboard() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [packages, setPackages] = useState<Package[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);

  const load = () => {
    Promise.all([fetchBookings(), fetchPackages(true), fetchBlogs(true)])
      .then(([b, p, bl]) => { setBookings(b); setPackages(p); setBlogs(bl); })
      .catch((e) => toast(e instanceof Error ? e.message : "Failed to load dashboard.", "err"));
  };
  useEffect(load, []);

  const stats = useMemo(() => {
    const b = bookings || [];
    return {
      pending: b.filter((x) => x.status === "pending").length,
      confirmed: b.filter((x) => x.status === "confirmed").length,
      revenue: b.filter((x) => x.status === "confirmed").reduce((s, x) => s + x.total, 0),
      inquiries: b.filter((x) => x.type === "inquiry").length,
    };
  }, [bookings]);

  const byPackage = useMemo(() => {
    const m = new Map<string, number>();
    (bookings || []).filter((b) => b.type === "booking").forEach((b) => m.set(b.packageTitle, (m.get(b.packageTitle) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [bookings]);
  const maxPkg = Math.max(1, ...byPackage.map(([, n]) => n));

  const quick = async (id: number, status: BookingStatus) => {
    try {
      await updateBookingStatus(id, status);
      setBookings((bs) => (bs || []).map((b) => (b.id === id ? { ...b, status } : b)));
      toast(`Booking marked ${status}.`, status === "cancelled" ? "info" : "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed.", "err");
    }
  };

  if (!bookings) {
    return <div className="flex items-center gap-4 py-24 justify-center text-fog"><Spinner className="w-7 h-7 text-saffron" /> Loading the ledger…</div>;
  }

  const cards = [
    { l: "Pending bookings", v: String(stats.pending), icon: "inbox" as const, tint: "text-saffron", ring: "border-saffron/40" },
    { l: "Confirmed trips", v: String(stats.confirmed), icon: "check" as const, tint: "text-[#7fc48f]", ring: "border-sage/50" },
    { l: "Confirmed revenue", v: fmtMoney(stats.revenue), icon: "heart" as const, tint: "text-saffron", ring: "border-saffron/40" },
    { l: "Open inquiries", v: String(stats.inquiries), icon: "mail" as const, tint: "text-glacier", ring: "border-glacier/40" },
  ];

  return (
    <div className="space-y-8">
      <PageHead title="Namaste — here's the desk." sub={`${packages.filter((p) => p.active).length} live packages · ${blogs.filter((b) => b.published).length} published stories · ${bookings.length} total bookings`} />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div key={c.l} className={`pop-in card-dark p-5 border ${c.ring} hover:-translate-y-1 transition-transform duration-300`} style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog">{c.l}</span>
              <Icon name={c.icon} className={`w-5 h-5 ${c.tint}`} />
            </div>
            <p className={`display text-3xl md:text-4xl mt-3 ${c.tint}`}>{c.v}</p>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="display text-xl text-snow">Latest bookings</h3>
            <Link to="/admin/bookings" className="font-mono text-[11px] uppercase tracking-[0.18em] text-saffron hover:underline">View all</Link>
          </div>
          <TableWrap>
            <thead className="bg-pine2/50">
              <tr><Th>Ref</Th><Th>Traveller</Th><Th>Route</Th><Th>Status</Th><Th className="text-right">Total</Th><Th></Th></tr>
            </thead>
            <tbody>
              {bookings.slice(0, 6).map((b) => (
                <tr key={b.id} className="hover:bg-pine2/40 transition-colors">
                  <Td className="font-mono text-xs text-saffron">{b.ref}</Td>
                  <Td><span className="text-snow font-semibold">{b.name}</span><span className="block text-xs text-fog">{b.country || b.email}</span></Td>
                  <Td className="max-w-[220px] truncate">{b.packageTitle}</Td>
                  <Td><StatusPill status={b.status} /></Td>
                  <Td className="text-right font-mono">{b.total ? fmtMoney(b.total) : "—"}</Td>
                  <Td>
                    {b.status === "pending" && (
                      <button onClick={() => quick(b.id, "confirmed")} className="text-xs font-semibold text-[#7fc48f] border border-sage/50 rounded px-2.5 py-1.5 hover:bg-sage/15 transition-colors cursor-pointer whitespace-nowrap">
                        Confirm
                      </button>
                    )}
                  </Td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr><Td className="py-10 text-center text-fog">No bookings yet — the trail is quiet.</Td><Td /><Td /><Td /><Td /><Td /></tr>
              )}
            </tbody>
          </TableWrap>
        </div>

        <div className="space-y-6">
          <div className="card-dark p-6">
            <h3 className="display text-xl text-snow mb-1">Demand by route</h3>
            <p className="text-xs text-fog mb-5">Bookings per package, all time</p>
            {byPackage.length === 0 ? (
              <p className="text-sm text-fog">No package bookings yet.</p>
            ) : (
              <ul className="space-y-4">
                {byPackage.map(([name, n], i) => (
                  <li key={name}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-mist font-semibold truncate pr-3">{name}</span>
                      <span className="font-mono text-saffron shrink-0">{n}</span>
                    </div>
                    <div className="h-2 rounded-full bg-pine2 border border-line overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-saffron to-flame rounded-full transition-all duration-700" style={{ width: `${(n / maxPkg) * 100}%`, transitionDelay: `${i * 100}ms` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card-dark p-6">
            <h3 className="display text-xl text-snow mb-4">Quick actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {([
                { to: "/admin/packages", icon: "plus", label: "New package" },
                { to: "/admin/blogs", icon: "doc", label: "Write a story" },
                { to: "/admin/settings", icon: "gear", label: "Site settings" },
                { to: "/", icon: "external", label: "View website" },
              ] as const).map((a) => (
                <Link key={a.label} to={a.to} className="flex flex-col items-center gap-2 p-4 rounded-md bg-pine2 border border-line hover:border-saffron hover:-translate-y-0.5 transition-all duration-300 group">
                  <Icon name={a.icon as "plus" | "doc" | "gear" | "external"} className="w-5 h-5 text-saffron group-hover:scale-110 transition-transform" />
                  <span className="font-display font-semibold text-sm text-snow">{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="card-dark p-6 border-saffron/40">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-saffron mb-2">Next departure watch</p>
            <p className="text-sm text-mist leading-relaxed">
              {stats.pending > 0
                ? `${stats.pending} pending booking${stats.pending === 1 ? "" : "s"} waiting on a reply. Travellers book 2.3× more often when answered within 24 hours.`
                : "All caught up — every booking has a status. Time to post a trail story?"}
            </p>
          </div>
        </div>
      </div>

      <p className="font-mono text-[10px] text-fog/60 tracking-widest uppercase">
        Last sync {fmtDate(new Date().toISOString())} · Data source: Paila API layer
      </p>
    </div>
  );
}
