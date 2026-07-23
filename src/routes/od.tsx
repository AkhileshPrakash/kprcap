import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, RefreshCw, Filter, Eye, MoreVertical, Search, FileText, X } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/od")({
  head: () => ({ meta: [
    { title: "Students OD — Campus Automation Platform" },
    { name: "description", content: "Create and view On-Duty (OD) passes." },
  ]}),
  component: ODPage,
});

interface ODRow {
  id: string; ticket: number; user_id: string; roll_number: string;
  category: "internal" | "external"; category_detail: string | null;
  address: string | null; purpose: string | null; event_activity: string | null;
  status: "pending" | "approved" | "rejected"; acy: string | null; sem: string | null; created_at: string;
  od_dates: { od_date: string }[];
}

function ODPage() {
  const { session, profile, loading } = useAuth();
  const [rows, setRows] = useState<ODRow[]>([]);
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);

  async function load() {
    const { data, error } = await supabase.from("od_requests")
      .select("*, od_dates(od_date)").order("created_at", { ascending: false });
    if (error) { toast.error(error.message); return; }
    setRows((data as unknown as ODRow[]) ?? []);
  }
  useEffect(() => { load(); }, []);

  if (loading) return <div className="min-h-screen bg-[color:var(--dark-panel)]" />;
  if (!session) return <Navigate to="/auth" />;

  const filtered = rows.filter((r) =>
    !q || String(r.ticket).includes(q) || (r.purpose ?? "").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <AppShell title="Students OD" dark>
      <div className="p-3 space-y-3">
        <div className="flex items-center gap-2 text-white">
          <FileText size={22} />
          <div className="text-lg font-medium mr-2">Stu...</div>
          <div className="flex-1 flex items-center gap-2 rounded-md bg-white/10 px-3 py-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search"
              className="flex-1 bg-transparent text-sm placeholder:text-white/60 focus:outline-none" />
            <Search size={16} />
          </div>
          <button className="h-10 w-10 rounded-full bg-[color:var(--brand-green)]/30 flex items-center justify-center text-[color:var(--brand-green)]">
            <Filter size={18} />
          </button>
          <button onClick={load} className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center">
            <RefreshCw size={18}/>
          </button>
          <button onClick={() => setCreating(true)} className="h-10 w-10 rounded-full bg-[color:var(--od-internal)] flex items-center justify-center">
            <Plus size={20}/>
          </button>
        </div>

        {filtered.length === 0 && (
          <div className="rounded-md border border-white/10 bg-[color:var(--dark-card)] p-6 text-center text-white/70">
            No OD requests yet. Tap the <b>+</b> to create one.
          </div>
        )}

        {filtered.map((r) => (
          <div key={r.id} className="rounded-md border border-white/10 bg-[color:var(--dark-card)] p-3 text-white">
            <Row k="Ticket" v={<span>{r.ticket}</span>} />
            <Row k="Status" v={<span className="rounded-md bg-[color:var(--att-present)]/25 text-[color:var(--att-present)] px-3 py-0.5 text-sm">Approved</span>} />
            <Row k="ACY" v={<span className="flex items-center gap-2">{r.acy} <span className="rounded bg-[color:var(--od-internal)]/40 text-white text-xs px-2 py-0.5">{r.sem}</span></span>} />
            <Row k="User" v={
              <div className="flex flex-col items-start gap-1">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full overflow-hidden bg-white/10">
                    {profile?.photo_url ? <img src={profile.photo_url} className="h-full w-full object-cover" alt="" /> : null}
                  </div>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-xs">{r.roll_number}</span>
                  <span className="rounded bg-[color:var(--od-internal)]/40 px-1.5 py-0.5 text-xs">M</span>
                  <span className="rounded bg-[color:var(--od-external)]/40 px-1.5 py-0.5 text-xs">STU</span>
                </div>
                <div className="font-bold">{profile?.name}</div>
              </div>
            } />
            <Row k="All Availed" v={<span>Internal: 0, External: {r.od_dates?.length ?? 0}</span>} />
            <Row k="Category" v={
              <div className="space-y-1">
                <span className="inline-block rounded-md bg-[color:var(--od-external)] px-3 py-1 text-sm text-white">
                  {r.category === "external" ? "External (My Dept.)" : "Internal"}
                </span>
                {r.category_detail && <div className="text-sm opacity-90">{r.category_detail}</div>}
                {r.address && <div className="text-sm opacity-90">{r.address}</div>}
              </div>
            } />
            <Row k="Purpose" v={<span>{r.purpose}</span>} />
            <Row k="Event | Activity" v={<span>{r.event_activity}</span>} />
            <Row k="Dates" v={
              <div className="grid grid-cols-3 gap-2">
                {(r.od_dates ?? []).map((d) => (
                  <span key={d.od_date} className="rounded-md bg-white/10 px-2 py-1 text-center text-xs">
                    {format(new Date(d.od_date), "dd-MM-yyyy")}
                  </span>
                ))}
              </div>
            } />
            <div className="mt-3 flex justify-end gap-2">
              <button className="flex items-center gap-1 rounded-md border border-white/20 px-3 py-1.5 text-sm text-[color:var(--od-internal)]">
                <Eye size={14}/> Details
              </button>
              <button className="flex items-center gap-1 rounded-md border border-white/20 px-3 py-1.5 text-sm text-white/80">
                <MoreVertical size={14}/> Options
              </button>
            </div>
          </div>
        ))}
      </div>

      {creating && <CreateOD onClose={() => { setCreating(false); load(); }} />}
    </AppShell>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 py-2 border-t border-white/5 first:border-t-0">
      <div className="text-white/70 text-sm">{k}</div>
      <div className="text-sm">{v}</div>
    </div>
  );
}

function CreateOD({ onClose }: { onClose: () => void }) {
  const { user, profile } = useAuth();
  const [category, setCategory] = useState<"internal"|"external">("external");
  const [detail, setDetail] = useState("External (My Dept.)");
  const [address, setAddress] = useState("");
  const [purpose, setPurpose] = useState("");
  const [event, setEvent] = useState("");
  const [datesText, setDatesText] = useState(format(new Date(), "yyyy-MM-dd"));
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!user || !profile) return;
    setBusy(true);
    try {
      const ticket = Math.floor(Math.random() * 9000) + 1000;
      const { data: od, error } = await supabase.from("od_requests").insert({
        ticket, user_id: user.id, roll_number: profile.roll_number,
        category, category_detail: detail, address, purpose, event_activity: event,
        status: "approved",
      }).select().single();
      if (error) throw error;
      const dates = datesText.split(/[\s,]+/).filter(Boolean);
      if (dates.length) {
        const { error: e2 } = await supabase.from("od_dates").insert(
          dates.map((d) => ({ od_id: od!.id, od_date: d }))
        );
        if (e2) throw e2;
      }
      toast.success("OD created and auto-approved");
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/60 p-3">
      <div className="w-full max-w-md rounded-lg bg-white text-foreground p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="font-semibold">Create OD Pass</div>
          <button onClick={onClose}><X size={18}/></button>
        </div>
        <label className="text-sm">Category</label>
        <select value={category} onChange={(e)=>setCategory(e.target.value as "internal"|"external")} className="w-full rounded-md border px-3 py-2 text-sm">
          <option value="external">External</option>
          <option value="internal">Internal</option>
        </select>
        <input value={detail} onChange={(e)=>setDetail(e.target.value)} placeholder="Category detail" className="w-full rounded-md border px-3 py-2 text-sm" />
        <textarea value={address} onChange={(e)=>setAddress(e.target.value)} placeholder="Address" className="w-full rounded-md border px-3 py-2 text-sm" rows={2} />
        <input value={purpose} onChange={(e)=>setPurpose(e.target.value)} placeholder="Purpose" className="w-full rounded-md border px-3 py-2 text-sm" />
        <input value={event} onChange={(e)=>setEvent(e.target.value)} placeholder="Event | Activity" className="w-full rounded-md border px-3 py-2 text-sm" />
        <label className="text-sm">Dates (comma or space separated YYYY-MM-DD)</label>
        <textarea value={datesText} onChange={(e)=>setDatesText(e.target.value)} rows={2} className="w-full rounded-md border px-3 py-2 text-sm" />
        <button disabled={busy} onClick={submit} className="w-full rounded-md bg-[color:var(--brand-green)] text-white py-2.5 font-medium disabled:opacity-60">
          {busy ? "Saving…" : "Create (auto-approved)"}
        </button>
      </div>
    </div>
  );
}
