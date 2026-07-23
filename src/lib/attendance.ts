import type { Database } from "@/integrations/supabase/types";

export type AttStatus = "present" | "absent" | "od_internal" | "od_external" | "none";
export type AttendanceRow = Database["public"]["Tables"]["attendance"]["Row"];

export const HOURS = [0, 1, 2, 3, 4, 5, 6, 7] as const; // 0 = Mentor Hour

export function hourLabel(h: number) {
  return h === 0 ? "Mentor Hour" : `Hour ${h}`;
}

export function statusLabel(s: AttStatus) {
  switch (s) {
    case "present": return "Present";
    case "absent": return "Absent";
    case "od_internal": return "OD (internal)";
    case "od_external": return "OD (external)";
    default: return "—";
  }
}

export function statusColor(s: AttStatus) {
  switch (s) {
    case "present": return "bg-[color:var(--att-present)] text-white";
    case "absent": return "bg-[color:var(--att-absent)] text-white";
    case "od_internal": return "bg-[color:var(--od-internal)] text-white";
    case "od_external": return "bg-[color:var(--od-external)] text-white";
    default: return "bg-muted text-muted-foreground";
  }
}

export function percentColor(pct: number) {
  if (pct < 65) return "var(--att-absent)";
  if (pct < 75) return "var(--od-external)";
  return "var(--att-present)";
}

export interface Totals {
  overall: number;
  present: number;
  absent: number;
  odInternal: number;
  odExternal: number;
}

export function tallyRows(rows: AttendanceRow[]): Totals {
  const t: Totals = { overall: rows.length, present: 0, absent: 0, odInternal: 0, odExternal: 0 };
  for (const r of rows) {
    if (r.status === "present") t.present++;
    else if (r.status === "absent") t.absent++;
    else if (r.status === "od_internal") t.odInternal++;
    else if (r.status === "od_external") t.odExternal++;
  }
  return t;
}

export function pct(n: number, d: number) {
  if (d <= 0) return 0;
  return Math.round((n / d) * 10000) / 100;
}
