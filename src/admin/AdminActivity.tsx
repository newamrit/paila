import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import type { IconName } from "../components/Icons";
import { Confirm, Spinner, toast } from "../components/shared";
import { PageHead } from "./Admin";
import { fetchActivityLogs, clearActivityLogs, activitiesToCsv, timeAgo, fmtDate } from "../lib/data";
import type { ActivityLog, ActivityKind } from "../lib/data";

/* kind → tone + icon */
const KIND_META: Record<ActivityKind, { label: string; icon: IconName; chip: string; edge: string }> = {
  auth:     { label: "Auth",     icon: "logout", chip: "text-glacier border-glacier/50 bg-glacier/10", edge: "border-l-glacier" },
  package:  { label: "Packages", icon: "box",    chip: "text-saffron border-saffron/50 bg-saffron/10", edge: "border-l-saffron" },
  blog:     { label: "Blogs",    icon: "doc",    chip: "text-flame border-flame/50 bg-flame/10",       edge: "border-l-flame" },
  booking:  { label: "Bookings", icon: "inbox",  chip: "text-ok border-sage/60 bg-sage/10",            edge: "border-l-sage" },
  gallery:  { label: "Gallery",  icon: "image",  chip: "text-flame border-flame/50 bg-flame/10",       edge: "border-l-flame" },
  settings: { label: "Settings", icon: "gear",   chip: "text-mist border-line bg-pine2",               edge: "border-l-line" },
};
const KINDS = Object.keys(KIND_META) as ActivityKind[];

function dayKey(iso: string): string {
  return new Date(iso).toDateString();
}
function dayLabel(iso: string): string {
  const d = new Date(iso);
  const today = new Date().toDateString();
  const yest = new Date(Date.now() - 86400_000).toDateString();
  if (d.toDateString() === today) return "Today";
  if (d.toDateString() === yest) return "Yesterday";
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export default function AdminActivity() {
  const [items, setItems] = useState<ActivityLog[] | null>(null);
  const [kind, setKind] = useState<"all" | ActivityKind>("all");
  const [q, setQ] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const load = () => fetchActivityLogs().then(setItems).catch((e) => toast(e instanceof Error ? e.message : "Load failed", "err"));
  useEffect(() => { load(); }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: (items || []).length };
    KINDS.forEach((k) => { c[k] = (items || []).filter((a) => a.kind === k).length; });
    return c;
  }, [items]);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (items || []).filter((a) => {
      if (kind !== "all" && a.kind !== kind) return false;
      if (n && ![a.action, a.target, a.user, a.ip, a.country].join(" ").toLowerCase().includes(n)) return false;
      return true;
    });
  }, [items, kind, q]);

  /* group by day, preserving newest-first order */
  const days = useMemo(() => {
    const map = new Map<string, ActivityLog[]>();
    filtered.forEach((a) => {
      const k = dayKey(a.at);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(a);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const exportCsv = () => {
    if (!filtered.length) { toast("Nothing to export in this view.", "info"); return; }
    const blob = new Blob([activitiesToCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paila-activity-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${filtered.length} entries to CSV.`, "ok");
  };

  const uniqueIps = useMemo(() => new Set((items || []).map((a) => a.ip).filter(Boolean)).size, [items]);

  return (
    <div>
      <PageHead title="Activity log" sub="Every action carried out at the desk — who did what, from which IP and country, and when.">
        <button onClick={exportCsv} className="btn-line py-2.5"><Icon name="download" className="w-4 h-4" /> Export CSV</button>
        <button onClick={() => setConfirmClear(true)} className="btn-line py-2.5 border-flame/50 text-flame hover:bg-flame/10">
          <Icon name="trash" className="w-4 h-4" /> Clear log
        </button>
      </PageHead>

      {/* summary strip */}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 mb-6 font-mono text-[11px] uppercase tracking-[0.18em] text-fog">
        <span><span className="text-snow display text-base mr-1.5">{counts.all}</span> entries</span>
        <span><span className="text-snow display text-base mr-1.5">{uniqueIps}</span> IP addresses</span>
        <span className="hidden sm:inline-flex items-center gap-2 text-ok"><span className="w-1.5 h-1.5 rounded-full bg-ok pulse-dot" /> live trail</span>
      </div>

      {/* filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex flex-wrap rounded-md border border-line overflow-hidden">
          <button onClick={() => setKind("all")}
            className={`px-4 py-2.5 font-display font-semibold text-sm transition-colors cursor-pointer ${kind === "all" ? "bg-saffron text-coal" : "text-fog hover:text-snow hover:bg-pine2"}`}>
            All <span className="font-mono text-[10px] opacity-70">({counts.all})</span>
          </button>
          {KINDS.map((k) => (
            <button key={k} onClick={() => setKind(k)}
              className={`px-4 py-2.5 font-display font-semibold text-sm transition-colors cursor-pointer ${kind === k ? "bg-saffron text-coal" : "text-fog hover:text-snow hover:bg-pine2"}`}>
              {KIND_META[k].label} <span className="font-mono text-[10px] opacity-70">({counts[k]})</span>
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[200px] max-w-xs ml-auto">
          <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search action, IP, country…" className="input-dark pl-10" />
        </div>
      </div>

      {!items ? (
        <div className="flex justify-center py-20 text-fog"><Spinner className="w-8 h-8 text-saffron" /></div>
      ) : filtered.length === 0 ? (
        <div className="card-dark flex flex-col items-center text-center py-16 px-6">
          <Icon name="route" className="w-12 h-12 text-fog mb-4" />
          <h3 className="display text-xl text-snow">No footprints here.</h3>
          <p className="mt-1.5 text-sm text-fog">Try a different filter, or go make some changes — they'll land here.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {days.map(([key, rows]) => (
            <section key={key}>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-2 h-2 rotate-45 bg-saffron" aria-hidden="true" />
                <h3 className="font-mono text-[11px] uppercase tracking-[0.24em] text-saffron">{dayLabel(rows[0].at)}</h3>
                <span className="flex-1 h-px bg-line/60" aria-hidden="true" />
                <span className="font-mono text-[10px] text-fog">{rows.length} action{rows.length === 1 ? "" : "s"}</span>
              </div>

              <div className="card-dark divide-y divide-line/60 overflow-hidden">
                {rows.map((a) => {
                  const m = KIND_META[a.kind];
                  return (
                    <div key={a.id} className={`group grid md:grid-cols-[86px_110px_1fr_auto] gap-x-4 gap-y-1.5 items-center px-4 py-3.5 border-l-2 border-l-transparent ${m.edge} hover:bg-pine2/50 transition-colors duration-200`}>
                      <span className="font-mono text-[11px] text-fog tabular-nums" title={new Date(a.at).toLocaleString()}>
                        {new Date(a.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                        <span className="hidden md:block text-fog/60 text-[10px]">{timeAgo(a.at)}</span>
                      </span>
                      <span className={`inline-flex items-center gap-1.5 w-fit font-mono text-[10px] uppercase tracking-[0.14em] font-bold px-2 py-1 rounded border ${m.chip}`}>
                        <Icon name={m.icon} className="w-3 h-3" /> {m.label}
                      </span>
                      <span className="min-w-0">
                        <span className="display block text-[15px] text-snow leading-tight">{a.action}</span>
                        {a.target && <span className="block text-[12px] text-fog truncate">{a.target}</span>}
                      </span>
                      <span className="flex flex-wrap items-center gap-2 md:justify-end">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist bg-pine2 border border-line rounded px-2 py-1 flex items-center gap-1.5">
                          <Icon name="users" className="w-3 h-3 text-fog" /> {a.user}
                        </span>
                        <span className="font-mono text-[11px] text-mist bg-pine2 border border-line rounded px-2 py-1" title="IP address">{a.ip}</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-glacier bg-glacier/10 border border-glacier/40 rounded px-2 py-1 flex items-center gap-1.5" title="Country">
                          <Icon name="globe" className="w-3 h-3" /> {a.country || "—"}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <Confirm
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onYes={async () => {
          try {
            await clearActivityLogs();
            setItems([]);
            toast("Activity log cleared.", "info");
          } catch (e) {
            toast(e instanceof Error ? e.message : "Clear failed.", "err");
          }
        }}
        title="Clear the activity log?"
        body="Every recorded action will be permanently removed. This cannot be undone — consider exporting to CSV first."
      />
    </div>
  );
}
