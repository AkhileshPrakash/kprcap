import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trash2, Plus, Pencil, Search, Upload, Users, TrendingUp, CalendarDays, FileText } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [
    { title: "Admin Dashboard — Campus Automation Platform" },
    { name: "description", content: "Manage students, attendance and OD as an administrator." },
  ]}),
  component: AdminPage,
});

interface StudentRow {
  user_id: string; roll_number: string; name: string; email: string; photo_url: string | null;
}

function AdminPage() {
  const { session, role, loading } = useAuth();
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [q, setQ] = useState("");
  const [attCount, setAttCount] = useState(0);
  const [attPresent, setAttPresent] = useState(0);
  const [odCount, setOdCount] = useState(0);
  const [todayPresent, setTodayPresent] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [attLog, setAttLog] = useState<{ roll_number: string; date: string; hour: number; status: string; updated_at: string }[]>([]);
  const [odLog, setOdLog] = useState<{ ticket: number; roll_number: string; purpose: string | null; created_at: string }[]>([]);
  const [editing, setEditing] = useState<StudentRow | null>(null);
  const [creating, setCreating] = useState(false);

  async function loadAll() {
    const today = format(new Date(), "yyyy-MM-dd");
    const [s, aAll, aPresent, aToday, aTodayPresent, o, aLog, oLog] = await Promise.all([
      supabase.from("profiles").select("*").order("roll_number"),
      supabase.from("attendance").select("id", { count: "exact", head: true }),
      supabase.from("attendance").select("id", { count: "exact", head: true }).in("status", ["present","od_internal","od_external"]),
      supabase.from("attendance").select("id", { count: "exact", head: true }).eq("date", today),
      supabase.from("attendance").select("id", { count: "exact", head: true }).eq("date", today).in("status", ["present","od_internal","od_external"]),
      supabase.from("od_requests").select("id", { count: "exact", head: true }),
      supabase.from("attendance").select("roll_number,date,hour,status,updated_at").order("updated_at",{ascending:false}).limit(15),
      supabase.from("od_requests").select("ticket,roll_number,purpose,created_at").order("created_at",{ascending:false}).limit(15),
    ]);
    if (s.error) toast.error(s.error.message);
    setStudents((s.data as StudentRow[]) ?? []);
    setAttCount(aAll.count ?? 0);
    setAttPresent(aPresent.count ?? 0);
    setTodayTotal(aToday.count ?? 0);
    setTodayPresent(aTodayPresent.count ?? 0);
    setOdCount(o.count ?? 0);
    setAttLog(aLog.data ?? []);
    setOdLog(oLog.data ?? []);
  }
  useEffect(() => { if (role === "admin") loadAll(); }, [role]);

  const filtered = useMemo(
    () => students.filter((s) => !q ||
      s.roll_number.toLowerCase().includes(q.toLowerCase()) ||
      s.name.toLowerCase().includes(q.toLowerCase()) ||
      s.email.toLowerCase().includes(q.toLowerCase())),
    [students, q]
  );

  async function del(user_id: string) {
    if (!confirm("Delete this student profile? (auth user remains)")) return;
    const { error } = await supabase.from("profiles").delete().eq("user_id", user_id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    loadAll();
  }

  async function importExcel(file: File) {
    const text = await file.text();
    // CSV: roll_number,name,email,photo_url
    const rows = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const header = rows.shift();
    if (!header?.toLowerCase().includes("roll")) return toast.error("Missing header row");
    const toInsert = rows.map((r) => {
      const [roll_number, name, email, photo_url] = r.split(",");
      return { roll_number, name, email, photo_url: photo_url || null };
    });
    // Admin can only update existing profiles (they must sign up first). We'll upsert profiles.
    const { error } = await supabase.from("profiles").upsert(
      toInsert.map((t) => ({ ...t, user_id: crypto.randomUUID() })),
      { onConflict: "roll_number", ignoreDuplicates: true }
    );
    if (error) return toast.error(error.message);
    toast.success(`Imported ${toInsert.length} rows`);
    loadAll();
  }

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!session) return <Navigate to="/auth" />;
  if (role !== "admin") return (
    <AppShell title="Admin">
      <div className="p-6 text-center">
        <div className="text-lg font-semibold">Admins only</div>
        <p className="text-sm text-muted-foreground mt-1">Your account does not have admin access.</p>
        <Link to="/" className="text-sm text-[color:var(--teal)] underline mt-3 inline-block">Back to home</Link>
      </div>
    </AppShell>
  );

  const avgAtt = attCount ? Math.round((attPresent / attCount) * 100) : 0;

  return (
    <AppShell title="Admin Dashboard">
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Stat icon={<Users size={18}/>} label="Total Students" value={students.length} />
          <Stat icon={<TrendingUp size={18}/>} label="Avg Attendance" value={`${avgAtt}%`} />
          <Stat icon={<CalendarDays size={18}/>} label="Today Present" value={`${todayPresent}/${todayTotal}`} />
          <Stat icon={<FileText size={18}/>} label="Total OD" value={odCount} />
        </div>

        {/* Students */}
        <section className="rounded-md border bg-white">
          <div className="flex items-center gap-2 p-3 border-b">
            <div className="font-semibold flex-1">Students</div>
            <label className="flex items-center gap-1 text-xs rounded-md border px-2 py-1 cursor-pointer">
              <Upload size={14}/> Import CSV
              <input hidden type="file" accept=".csv,.txt" onChange={(e)=>e.target.files?.[0] && importExcel(e.target.files[0])}/>
            </label>
            <button onClick={()=>setCreating(true)} className="flex items-center gap-1 rounded-md bg-[color:var(--brand-green)] px-2 py-1 text-xs text-white">
              <Plus size={14}/> Add
            </button>
          </div>
          <div className="flex items-center gap-2 p-2 border-b">
            <Search size={16} className="opacity-60"/>
            <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search students…" className="flex-1 text-sm focus:outline-none bg-transparent"/>
          </div>
          <div className="divide-y">
            {filtered.map((s) => (
              <div key={s.user_id} className="flex items-center gap-3 p-3">
                <div className="h-10 w-10 rounded-full bg-muted overflow-hidden">
                  {s.photo_url ? <img src={s.photo_url} className="h-full w-full object-cover" alt=""/> : <div className="h-full w-full flex items-center justify-center text-sm">{s.name[0]}</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{s.name} <span className="text-muted-foreground">({s.roll_number})</span></div>
                  <div className="text-xs text-muted-foreground truncate">{s.email}</div>
                </div>
                <button onClick={()=>setEditing(s)} className="p-2 hover:bg-muted rounded-md"><Pencil size={14}/></button>
                <button onClick={()=>del(s.user_id)} className="p-2 hover:bg-muted rounded-md text-red-600"><Trash2 size={14}/></button>
              </div>
            ))}
            {filtered.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">No students yet.</div>}
          </div>
        </section>

        {/* History logs */}
        <section className="rounded-md border bg-white">
          <div className="p-3 border-b font-semibold">Attendance History Log</div>
          <div className="divide-y text-sm">
            {attLog.map((r, i) => (
              <div key={i} className="p-2 flex justify-between">
                <span>{r.roll_number} · {r.date} · H{r.hour}</span>
                <span className="text-muted-foreground">{r.status}</span>
              </div>
            ))}
            {attLog.length === 0 && <div className="p-4 text-center text-muted-foreground">No entries yet.</div>}
          </div>
        </section>

        <section className="rounded-md border bg-white">
          <div className="p-3 border-b font-semibold">OD History</div>
          <div className="divide-y text-sm">
            {odLog.map((r) => (
              <div key={r.ticket} className="p-2">
                <div className="flex justify-between"><span>#{r.ticket} · {r.roll_number}</span><span className="text-muted-foreground">{format(new Date(r.created_at),"dd-MM-yyyy")}</span></div>
                <div className="text-xs text-muted-foreground truncate">{r.purpose}</div>
              </div>
            ))}
            {odLog.length === 0 && <div className="p-4 text-center text-muted-foreground">No OD requests yet.</div>}
          </div>
        </section>
      </div>

      {editing && <StudentDialog student={editing} onClose={()=>{setEditing(null); loadAll();}} />}
      {creating && <StudentDialog student={null} onClose={()=>{setCreating(false); loadAll();}} />}
    </AppShell>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-md border bg-white p-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}

function StudentDialog({ student, onClose }: { student: StudentRow | null; onClose: () => void }) {
  const [name, setName] = useState(student?.name ?? "");
  const [roll, setRoll] = useState(student?.roll_number ?? "");
  const [email, setEmail] = useState(student?.email ?? "");
  const [photo, setPhoto] = useState(student?.photo_url ?? "");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      if (student) {
        const { error } = await supabase.from("profiles").update({ name, roll_number: roll, email, photo_url: photo || null }).eq("user_id", student.user_id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("profiles").insert({ user_id: crypto.randomUUID(), name, roll_number: roll, email, photo_url: photo || null });
        if (error) throw error;
      }
      toast.success("Saved");
      onClose();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-3">
      <div className="w-full max-w-sm rounded-lg bg-white p-4 space-y-3">
        <div className="font-semibold">{student ? "Edit student" : "Add student"}</div>
        <input value={roll} onChange={(e)=>setRoll(e.target.value.toUpperCase())} placeholder="Roll number" className="w-full rounded-md border px-3 py-2 text-sm"/>
        <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Full name" className="w-full rounded-md border px-3 py-2 text-sm"/>
        <input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email" className="w-full rounded-md border px-3 py-2 text-sm"/>
        <input value={photo} onChange={(e)=>setPhoto(e.target.value)} placeholder="Photo URL (optional)" className="w-full rounded-md border px-3 py-2 text-sm"/>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-md border py-2 text-sm">Cancel</button>
          <button disabled={busy} onClick={save} className="flex-1 rounded-md bg-[color:var(--brand-green)] py-2 text-sm text-white disabled:opacity-60">
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
