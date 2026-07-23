import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown, ChevronUp, RefreshCw, Lightbulb, Bell, Home,
  GraduationCap, CalendarClock, BookMarked, FileLock, Shapes,
  SlidersHorizontal, Library, Fence, FileText, UserCog, UserRound,
  Search, LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

interface Group {
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  children?: { label: string; to?: string; icon?: React.ComponentType<{ size?: number; className?: string }> }[];
}

const GROUPS: Group[] = [
  { label: "Academics", icon: GraduationCap, children: [
    { label: "3.2 Student Attendance V…", to: "/attendance" },
    { label: "4.0 Final Year Project - I" },
  ]},
  { label: "Booking Service", icon: CalendarClock },
  { label: "CFAC", icon: BookMarked },
  { label: "COE", icon: FileLock },
  { label: "Common Service", icon: Shapes },
  { label: "IQAC", icon: SlidersHorizontal },
  { label: "Library", icon: Library },
  { label: "Main Gate", icon: Fence },
  { label: "NDC", icon: FileText },
  { label: "Student Service", icon: UserCog, children: [
    { label: "Bonafide Application" },
    { label: "On-Duty (OD)", to: "/od" },
  ]},
  { label: "User Service", icon: UserRound },
];

export function SideNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { role, signOut } = useAuth();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [q, setQ] = useState("");

  if (!open) return null;

  const filtered = GROUPS.filter((g) => g.label.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div className="fixed inset-0 top-14 z-20 bg-black/30" onClick={onClose} />
      <aside className="fixed left-0 top-14 z-20 h-[calc(100vh-3.5rem)] w-[85vw] max-w-sm overflow-y-auto bg-[color:var(--teal)] text-white">
        <div className="flex items-center gap-3 p-4">
          <IconBtn><RefreshCw size={18} /></IconBtn>
          <IconBtn><Lightbulb size={18} /></IconBtn>
          <IconBtn badge="0"><Bell size={18} /></IconBtn>
          <Link to="/" onClick={onClose}><IconBtn><Home size={18} /></IconBtn></Link>
        </div>
        <div className="px-4 pb-2">
          <div className="flex items-center gap-2 rounded-md bg-white/10 px-3 py-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent text-sm placeholder:text-white/60 focus:outline-none"
            />
            <Search size={18} />
          </div>
        </div>

        {role === "admin" && (
          <Link to="/admin" onClick={onClose} className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 border-y border-white/10">
            <SlidersHorizontal size={20} />
            <span className="text-lg font-medium">Admin Dashboard</span>
          </Link>
        )}

        <nav className="py-2">
          {filtered.map((g) => {
            const Icon = g.icon;
            const isExp = !!expanded[g.label];
            return (
              <div key={g.label}>
                <button
                  onClick={() => g.children ? setExpanded((s) => ({ ...s, [g.label]: !s[g.label] })) : onClose()}
                  className={`flex w-full items-center justify-between px-4 py-3 hover:bg-white/5 ${isExp ? "bg-white/5" : ""}`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={20} />
                    <span className="text-base font-medium">{g.label}</span>
                  </span>
                  {g.children && (isExp ? <ChevronUp size={18} /> : <ChevronDown size={18} />)}
                </button>
                {isExp && g.children && (
                  <div>
                    {g.children.map((c) =>
                      c.to ? (
                        <Link key={c.label} to={c.to} onClick={onClose}
                          className="flex items-center gap-3 pl-12 pr-4 py-2.5 hover:bg-white/10 text-sm">
                          <FileText size={16} />
                          <span className="truncate">{c.label}</span>
                        </Link>
                      ) : (
                        <div key={c.label} className="flex items-center gap-3 pl-12 pr-4 py-2.5 text-sm opacity-90">
                          <FileText size={16} />
                          <span className="truncate">{c.label}</span>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 mt-4">
          <button onClick={() => { signOut(); onClose(); }}
            className="flex w-full items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-sm font-medium">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

function IconBtn({ children, badge }: { children: React.ReactNode; badge?: string }) {
  return (
    <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
      {children}
      {badge && (
        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[color:var(--brand-green)] px-1 text-[10px] font-semibold text-white">
          {badge}
        </span>
      )}
    </div>
  );
}
