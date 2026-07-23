import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CircleStat } from "@/components/CircleStat";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { HOURS, hourLabel, statusColor, statusLabel, tallyRows, pct, type AttStatus, type AttendanceRow } from "@/lib/attendance";
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Eye, RefreshCw, Users } from "lucide-react";
import { format, addDays, subDays } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/attendance")({
  head: () => ({ meta: [
    { title: "Student Attendance — Campus Automation Platform" },
    { name: "description", content: "Overall, present, absent and OD attendance by course and day." },
  ]}),
  component: AttendancePage,
});

const COURSES = ["U21CYX06", "U21EC701", "U21EC702", "U21EC704"];

function AttendancePage() {
  const { profile, role, session, loading } = useAuth();
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [date, setDate] = useState<Date>(new Date());
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ U21CYX06: true });

  const rollNumber = profile?.roll_number ?? null;

  async function load() {
    if (!rollNumber) return;
    const { data, error } = await supabase.from("attendance")
      .select("*").eq("roll_number", rollNumber).order("date").order("hour");
    if (error) { toast.error(error.message); return; }
    setRows((data as AttendanceRow[]) ?? []);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [rollNumber]);

  const totals = useMemo(() => tallyRows(rows), [rows]);
  const overallPct = pct(totals.present + totals.odInternal + totals.odExternal, totals.overall);
  const presentPct = pct(totals.present, totals.overall);
  const absentPct = pct(totals.absent, totals.overall);
  const odIntPct = pct(totals.odInternal, totals.overall);
  const odExtPct = pct(totals.odExternal, totals.overall);

  const dayRows = useMemo(() => {
    const d = format(date, "yyyy-MM-dd");
    const byHour = new Map<number, AttendanceRow>();
    for (const r of rows) if (r.date === d) byHour.set(r.hour, r);
    return HOURS.map((h) => byHour.get(h) ?? {
      id: `virt-${d}-${h}`, roll_number: rollNumber!, date: d, hour: h,
      status: "none" as AttStatus, course: "NA", faculty: "EC100 PRASAD J", lesson: "NA",
      created_at: "", updated_at: "",
    } as AttendanceRow);
  }, [rows, date, rollNumber]);

  async function updateStatus(row: AttendanceRow, next: AttStatus) {
    if (role !== "admin") return;
    // enforce Mentor Hour rule
    if (row.hour === 0 && (next === "od_internal" || next === "od_external")) {
      toast.error("Mentor Hour can only be Present or Absent"); return;
    }
    if (row.id.startsWith("virt-")) {
      const { error } = await supabase.from("attendance")
        .insert({ roll_number: row.roll_number, date: row.date, hour: row.hour, status: next });
      if (error) { toast.error(error.message); return; }
    } else {
      const { error } = await supabase.from("attendance").update({ status: next }).eq("id", row.id);
      if (error) { toast.error(error.message); return; }
    }
    load();
  }

  if (loading) return <div className="min-h-screen bg-[color:var(--dark-panel)]" />;
  if (!session) return <Navigate to="/auth" />;
  if (!profile) return <div className="min-h-screen bg-[color:var(--dark-panel)]" />;

  const courseTotals = (code: string) => {
    const subset = rows.filter((r) => r.course === code);
    return { total: subset.length, ...tallyRows(subset) };
  };

  return (
    <AppShell title="Student Attend..." dark>
      <div className="p-3 space-y-3">
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2 text-lg font-medium"><Users size={22} /> Student Attendan...</div>
          <button onClick={load} className="rounded-full bg-white/10 p-2"><RefreshCw size={18} /></button>
        </div>

        {/* Overall panel */}
        <div className="rounded-md border border-white/10 bg-[color:var(--dark-card)] p-4">
          <div className="text-white font-medium">Overall - ACY 2026-27 - Odd Sem</div>

          <div className="mt-3 flex items-center gap-4">
            <div className="h-24 w-24 rounded-full overflow-hidden bg-white/10 shrink-0">
              {profile.photo_url
                ? <img src={profile.photo_url} className="h-full w-full object-cover" alt="" />
                : <div className="h-full w-full flex items-center justify-center text-3xl">{profile.name[0]}</div>}
            </div>
            <div>
              <div className="text-white text-2xl font-bold">{profile.roll_number}</div>
              <div className="text-white/80">{profile.name}</div>
            </div>
          </div>

          <div className="mt-4 text-center text-white font-semibold">Color Codes</div>
          <div className="mt-2 flex items-center justify-center gap-2 text-xs text-white">
            <span className="rounded-md px-3 py-1 bg-[color:var(--att-absent)]">&lt; 65%</span>
            <span className="rounded-md px-3 py-1 bg-[color:var(--od-external)]">≥ 65% &lt; 75%</span>
            <span className="rounded-md px-3 py-1 bg-[color:var(--att-present)]">≥ 75%</span>
          </div>

          <div className="mt-5 flex flex-col items-center">
            <CircleStat value={overallPct} label="Overall" size={160} />
            <div className="mt-4 grid grid-cols-2 gap-6">
              <CircleStat value={presentPct} label="Present" size={90} color="var(--att-present)" />
              <CircleStat value={absentPct} label="Absent" size={90} color="var(--att-absent)" />
              <CircleStat value={odIntPct} label="OD (internal)" size={90} color="var(--od-internal)" />
              <CircleStat value={odExtPct} label="OD (external)" size={90} color="var(--od-external)" />
            </div>
          </div>
        </div>

        {/* Courses */}
        {COURSES.map((code) => {
          const t = courseTotals(code);
          const isOpen = !!expanded[code];
          return (
            <div key={code} className="rounded-md border border-white/10 bg-[color:var(--dark-card)]">
              <button onClick={() => setExpanded((s) => ({ ...s, [code]: !s[code] }))}
                className="w-full flex items-center justify-between p-3 text-white font-medium">
                <span>{code}</span>
                <Eye size={18} className="opacity-80" />
              </button>
              <div className="px-3 pb-3 space-y-2">
                <StatBar label="Overall" hours={t.total} pctVal={100} className="bg-[color:var(--att-present)]" />
                <StatBar label="Present" hours={t.present} pctVal={pct(t.present, t.total)} className="bg-[color:var(--att-present)]" />
                <StatBar label="Absent" hours={t.absent} pctVal={pct(t.absent, t.total)} className="bg-[color:var(--att-absent)]" />
                {isOpen && (
                  <>
                    <StatBar label="OD (internal)" hours={t.odInternal} pctVal={pct(t.odInternal, t.total)} className="bg-[color:var(--od-internal)]" />
                    <StatBar label="OD (external)" hours={t.odExternal} pctVal={pct(t.odExternal, t.total)} className="bg-[color:var(--od-external)]" />
                  </>
                )}
              </div>
            </div>
          );
        })}

        {/* Day view */}
        <div className="rounded-md border border-white/10 bg-[color:var(--dark-card)] p-3">
          <div className="flex items-center gap-2 text-white">
            <div className="font-medium">Day View</div>
            <div className="ml-2 flex items-center gap-1 rounded-md bg-white/10 px-3 py-1.5 text-sm">
              <CalIcon size={16}/> {format(date, "EEE, dd/MM/yyyy")}
            </div>
            <button onClick={() => setDate((d) => subDays(d, 1))} className="rounded-md p-1.5"><ChevronLeft size={18}/></button>
            <button onClick={() => setDate(new Date())} className="rounded-md border border-white/30 px-3 py-1 text-sm">Today</button>
            <button onClick={() => setDate((d) => addDays(d, 1))} className="rounded-md p-1.5"><ChevronRight size={18}/></button>
          </div>

          <div className="mt-3 space-y-3">
            {dayRows.map((r) => (
              <div key={r.id} className="rounded-md border border-white/10 bg-[color:var(--dark-panel)] p-3">
                <div className="flex items-center justify-between text-white">
                  <div className="font-medium">{hourLabel(r.hour)}</div>
                  {role === "admin" ? (
                    <select
                      value={r.status}
                      onChange={(e) => updateStatus(r, e.target.value as AttStatus)}
                      className={`text-xs rounded-md px-2 py-1 font-medium ${statusColor(r.status)}`}
                    >
                      <option value="none">—</option>
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      {r.hour !== 0 && <option value="od_internal">OD (internal)</option>}
                      {r.hour !== 0 && <option value="od_external">OD (external)</option>}
                    </select>
                  ) : (
                    <span className={`text-xs rounded-md px-3 py-1 font-medium ${statusColor(r.status)}`}>
                      {statusLabel(r.status)}
                    </span>
                  )}
                </div>
                <dl className="mt-2 grid grid-cols-[80px_1fr] gap-y-1 text-sm text-white/90">
                  <dt className="opacity-80">Course</dt><dd>{r.course}</dd>
                  <dt className="opacity-80">Faculty</dt><dd>{r.faculty}</dd>
                  <dt className="opacity-80">Lesson</dt><dd>{r.lesson}</dd>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function StatBar({ label, hours, pctVal, className }: { label: string; hours: number; pctVal: number; className: string }) {
  return (
    <div className={`flex items-center justify-between rounded-md px-3 py-2 text-white ${className}`}>
      <div className="font-medium">{label}</div>
      <div className="text-sm">{hours} Hours ({pctVal}%)</div>
    </div>
  );
}
