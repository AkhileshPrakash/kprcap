import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Home — Campus Automation Platform" },
      { name: "description", content: "KPR Institute of Engineering and Technology — student home dashboard." },
    ],
  }),
  component: Home,
});

function Home() {
  const { session, profile, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-background" />;
  if (!session) return <Navigate to="/auth" />;

  return (
    <AppShell title="Home">
      <div className="p-4">
        <div className="rounded-md border bg-white">
          <div className="flex items-stretch p-4 gap-4">
            <div className="flex items-center">
              <div className="text-3xl font-bold text-[color:var(--teal)]">ᛞ</div>
            </div>
            <div className="flex-1 border-r pr-4">
              <div className="font-bold text-[color:var(--teal)] leading-tight">KPR Institute of<br/>Engineering and<br/>Technology</div>
              <div className="mt-1 text-xs text-muted-foreground">Learn Beyond</div>
              <div className="mt-1 text-xs text-[color:var(--brand-green)] font-medium">(Autonomous, NAAC "A")</div>
            </div>
            <div className="flex-1 text-xs leading-snug">
              <div>Avinashi Road, Arasur, Coimbatore.</div>
              <div><b>Pincode:</b> 641 407</div>
              <div><b>Phone:</b> 0422-2635600</div>
              <div><b>Web:</b> kpriet.ac.in</div>
              <div><b>Social:</b> kpriet.ac.in/online</div>
            </div>
          </div>

          <div className="text-center py-6 font-bold text-lg">Campus Automation Platform</div>

          <div className="flex flex-col items-center pb-6">
            <div className="h-28 w-28 rounded-full overflow-hidden bg-muted ring-1 ring-border">
              {profile?.photo_url
                ? <img src={profile.photo_url} className="h-full w-full object-cover" alt="" />
                : <div className="flex h-full w-full items-center justify-center text-3xl text-muted-foreground">
                    {profile?.name?.[0] ?? "?"}
                  </div>}
            </div>
            <div className="mt-3 font-bold">{profile?.roll_number}</div>
            <div className="text-sm">{profile?.name}</div>
            <button className="mt-4 flex items-center gap-2 rounded-md bg-[color:var(--teal)] text-white px-6 py-3 font-medium">
              <Settings size={18}/> Account
            </button>
          </div>

          <div className="mx-3 mb-3 rounded-lg bg-[color:var(--teal)] text-white p-6 text-center">
            <div className="font-bold text-lg">I-BOX</div>
            <div className="mt-2 font-semibold">Online Complaint Management System</div>
            <div className="mt-3 text-sm">If you are facing any kind of sexual harassment</div>
            <div className="mt-1 text-sm font-semibold">(Common for all students and staffs)</div>
            <p className="mt-4 text-sm leading-relaxed text-white/90">
              Our Online Complaint Management System ensures a safe and supportive platform for
              addressing any instances of sexual harassment. Your privacy is our priority, and all your
              details will remain strictly confidential.
            </p>
            <button className="mt-4 rounded-md bg-[color:var(--brand-green)] px-5 py-2.5 text-white font-medium">
              Goto the main page &gt;
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
