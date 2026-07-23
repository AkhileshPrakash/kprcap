import { useState, type ReactNode } from "react";
import { Header } from "./Header";
import { SideNav } from "./SideNav";

export function AppShell({ title, children, dark }: { title: string; children: ReactNode; dark?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`min-h-screen ${dark ? "bg-[color:var(--dark-panel)] text-white" : "bg-background text-foreground"}`}>
      <Header title={title} onMenu={() => setOpen((o) => !o)} drawerOpen={open} />
      <SideNav open={open} onClose={() => setOpen(false)} />
      <main className="mx-auto max-w-2xl">{children}</main>
    </div>
  );
}
