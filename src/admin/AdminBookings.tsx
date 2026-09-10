import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icons";
import { Confirm, Modal, Spinner, StatusPill, toast } from "../components/shared";
import { PageHead, TableWrap, Th, Td, IconBtn } from "./Admin";
import { fetchBookings, updateBookingStatus, deleteBooking, bookingsToCsv, fmtMoney, fmtDate } from "../lib/data";
import type { Booking, BookingStatus } from "../lib/data";

const TABS: { id: "all" | BookingStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "confirmed", label: "Confirmed" },
  { id: "cancelled", label: "Cancelled" },
];

export default function AdminBookings() {
  const [items, setItems] = useState<Booking[] | null>(null);
  const [tab, setTab] = useState<"all" | BookingStatus>("all");
  const [type, setType] = useState<"all" | "booking" | "inquiry">("all");
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState<Booking | null>(null);
  const [del, setDel] = useState<Booking | null>(null);

  const load = () => fetchBookings().then(setItems).catch((e) => toast(e instanceof Error ? e.message : "Load failed", "err"));
  useEffect(() => { load(); }, []);

  const counts = useMemo(() => {
    const base = (items || []).filter((b) => (type === "all" ? true : b.type === type));
    return {
      all: base.length,
      pending: base.filter((b) => b.status === "pending").length,
      confirmed: base.filter((b) => b.status === "confirmed").length,
      cancelled: base.filter((b) => b.status === "cancelled").length,
    };
  }, [items, type]);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (items || []).filter((b) => {
      if (tab !== "all" && b.status !== tab) return false;
      if (type !== "all" && b.type !== type) return false;
      if (n && ![b.name, b.ref, b.packageTitle, b.email, b.country].join(" ").toLowerCase().includes(n)) return false;
      return true;
    });
  }, [items, tab, type, q]);

  const setStatus = async (b: Booking, status: BookingStatus) => {
    try {
      await updateBookingStatus(b.id, status, `${b.ref} · ${b.name}`);
      setItems((cur) => (cur || []).map((x) => (x.id === b.id ? { ...x, status } : x)));
      setDetail((d) => (d && d.id === b.id ? { ...d, status } : d));
      toast(`${b.ref} → ${status}.`, status === "cancelled" ? "info" : "ok");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed.", "err");
    }
  };

  const exportCsv = () => {
    if (!filtered.length) { toast("Nothing to export in this view.", "info"); return; }
    const blob = new Blob([bookingsToCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paila-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${filtered.length} rows to CSV.`, "ok");
  };

  return (
    <div>
      <PageHead title="Bookings" sub="Every request from the website lands here. Answer fast — the trail fills quickly.">
        <button onClick={exportCsv} className="btn-line"><Icon name="download" className="w-4 h-4" /> Export CSV</button>
      </PageHead>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="flex rounded-md border border-line overflow-hidden">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 font-display font-semibold text-sm transition-colors cursor-pointer ${tab === t.id ? "bg-saffron text-coal" : "text-fog hover:text-snow hover:bg-pine2"}`}>
              {t.label} <span className="font-mono text-[10px] opacity-70">({counts[t.id]})</span>
            </button>
          ))}
        </div>
        <div className="flex rounded-md border border-line overflow-hidden">
          {([["all", "All types"], ["booking", "Bookings"], ["inquiry", "Inquiries"]] as const).map(([v, l]) => (
            <button key={v} onClick={() => setType(v)}
              className={`px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${type === v ? "bg-glacier text-coal" : "text-fog hover:text-snow hover:bg-pine2"}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[200px] max-w-xs ml-auto">
          <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-fog" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ref, name, route…" className="input-dark pl-10" />
        </div>
      </div>

      {!items ? (
        <div className="flex justify-center py-20 text-fog"><Spinner className="w-8 h-8 text-saffron" /></div>
      ) : filtered.length === 0 ? (
        <div className="card-dark flex flex-col items-center text-center py-16 px-6">
          <Icon name="inbox" className="w-10 h-10 text-fog mb-3" />
          <h3 className="display text-xl text-snow">No bookings in this view.</h3>
          <p className="mt-1.5 text-sm text-fog">Adjust the filters, or go publish a tempting package.</p>
        </div>
      ) : (
        <TableWrap>
          <thead className="bg-pine2/50">
            <tr><Th>Ref</Th><Th>Traveller</Th><Th>Route</Th><Th>Departure</Th><Th>Pax</Th><Th className="text-right">Total</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="hover:bg-pine2/40 transition-colors">
                <Td>
                  <button onClick={() => setDetail(b)} className="font-mono text-xs text-saffron hover:underline cursor-pointer">{b.ref}</button>
                  {b.type === "inquiry" && <span className="block font-mono text-[9px] uppercase tracking-widest text-glacier mt-0.5">inquiry</span>}
                </Td>
                <Td>
                  <span className="text-snow font-semibold">{b.name}</span>
                  <span className="block text-xs text-fog truncate max-w-[190px]">{b.email}</span>
                </Td>
                <Td className="max-w-[210px] truncate">{b.packageTitle}</Td>
                <Td className="font-mono text-xs whitespace-nowrap">{fmtDate(b.travelDate)}</Td>
                <Td>{b.travelers}</Td>
                <Td className="text-right font-mono">{b.total ? fmtMoney(b.total) : "—"}</Td>
                <Td><StatusPill status={b.status} /></Td>
                <Td>
                  <div className="flex justify-end gap-2">
                    {b.status === "pending" && (
                      <>
                        <button onClick={() => setStatus(b, "confirmed")} className="text-xs font-bold text-[#7fc48f] border border-sage/50 rounded-md px-2.5 py-2 hover:bg-sage/15 transition-colors cursor-pointer whitespace-nowrap">Confirm</button>
                        <button onClick={() => setStatus(b, "cancelled")} className="text-xs font-bold text-[#e88b76] border border-flame/50 rounded-md px-2.5 py-2 hover:bg-flame/15 transition-colors cursor-pointer whitespace-nowrap">Cancel</button>
                      </>
                    )}
                    {b.status === "confirmed" && (
                      <button onClick={() => setStatus(b, "cancelled")} className="text-xs font-bold text-[#e88b76] border border-flame/50 rounded-md px-2.5 py-2 hover:bg-flame/15 transition-colors cursor-pointer whitespace-nowrap">Cancel</button>
                    )}
                    {b.status === "cancelled" && (
                      <button onClick={() => setStatus(b, "pending")} className="text-xs font-bold text-saffron border border-saffron/50 rounded-md px-2.5 py-2 hover:bg-saffron/15 transition-colors cursor-pointer whitespace-nowrap">Reopen</button>
                    )}
                    <IconBtn onClick={() => setDetail(b)} icon="eye" label="Details" />
                    <IconBtn onClick={() => setDel(b)} icon="trash" label="Delete" danger />
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `Booking ${detail.ref}` : ""}>
        {detail && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <StatusPill status={detail.status} />
              <span className="font-mono text-[11px] text-fog">Received {fmtDate(detail.createdAt)}</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
              {([
                ["Traveller", detail.name],
                ["Email", detail.email],
                ["Phone", detail.phone || "—"],
                ["Country", detail.country || "—"],
                ["Route", detail.packageTitle],
                ["Departure", fmtDate(detail.travelDate)],
                ["Travellers", String(detail.travelers)],
                ["Estimated total", detail.total ? fmtMoney(detail.total) : "—"],
              ] as const).map(([k, v]) => (
                <div key={k}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fog">{k}</p>
                  <p className="text-mist mt-0.5">{v}</p>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fog">Notes</p>
              <p className="mt-1.5 text-sm text-mist bg-pine2 border border-line rounded-md p-4 leading-relaxed">{detail.notes || "No notes provided."}</p>
            </div>
            <div className="flex flex-wrap justify-end gap-3 mt-6 pt-5 border-t border-line">
              <a href={`mailto:${detail.email}?subject=${encodeURIComponent(`Your Paila Nepal booking ${detail.ref}`)}`} className="btn-line py-2.5">
                <Icon name="mail" className="w-4 h-4" /> Email traveller
              </a>
              {detail.status === "pending" && (
                <button onClick={() => setStatus(detail, "confirmed")} className="btn-solid bg-sage text-snow hover:opacity-85 py-2.5">
                  <Icon name="check" className="w-4 h-4" /> Confirm booking
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Confirm
        open={!!del}
        onClose={() => setDel(null)}
        onYes={async () => {
          if (!del) return;
          try {
            await deleteBooking(del.id, `${del.ref} · ${del.name}`);
            setItems((cur) => (cur || []).filter((b) => b.id !== del.id));
            toast(`${del.ref} removed from the ledger.`, "info");
          } catch (e) {
            toast(e instanceof Error ? e.message : "Delete failed.", "err");
          }
        }}
        title="Delete booking?"
        body={`${del?.ref} from ${del?.name} will be permanently removed. This cannot be undone.`}
      />
    </div>
  );
}
