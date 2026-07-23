import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Sign in — Campus Automation Platform" },
    { name: "description", content: "Sign in to the Campus Automation Platform." },
  ]}),
  component: Auth,
});

function Auth() {
  const nav = useNavigate();
  const { refresh } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roll, setRoll] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"student" | "admin">("student");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin, data: { roll_number: roll, name, role } },
        });
        if (error) throw error;
        toast.success("Account created");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await refresh();
      nav({ to: "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Auth failed");
    } finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[color:var(--teal)] p-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
        <div className="text-center mb-6">
          <div className="font-bold text-[color:var(--teal)] text-lg">Campus Automation Platform</div>
          <div className="text-xs text-muted-foreground">KPR Institute of Engineering and Technology</div>
        </div>
        <div className="flex mb-4 rounded-md border overflow-hidden text-sm">
          <button onClick={() => setMode("signin")} className={`flex-1 py-2 ${mode==="signin"?"bg-[color:var(--teal)] text-white":"bg-white"}`}>Sign in</button>
          <button onClick={() => setMode("signup")} className={`flex-1 py-2 ${mode==="signup"?"bg-[color:var(--teal)] text-white":"bg-white"}`}>Sign up</button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          {mode === "signup" && (
            <>
              <input required value={roll} onChange={e=>setRoll(e.target.value.toUpperCase())} placeholder="Roll number (e.g. 23EC046)" className="w-full rounded-md border px-3 py-2 text-sm" />
              <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" className="w-full rounded-md border px-3 py-2 text-sm" />
              <select value={role} onChange={e=>setRole(e.target.value as "student"|"admin")} className="w-full rounded-md border px-3 py-2 text-sm">
                <option value="student">Student</option>
                <option value="admin">Admin</option>
              </select>
            </>
          )}
          <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" className="w-full rounded-md border px-3 py-2 text-sm" />
          <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (min 6)" minLength={6} className="w-full rounded-md border px-3 py-2 text-sm" />
          <button disabled={busy} className="w-full rounded-md bg-[color:var(--brand-green)] text-white py-2.5 font-medium disabled:opacity-60">
            {busy ? "Please wait…" : (mode === "signin" ? "Sign in" : "Create account")}
          </button>
        </form>
        <div className="mt-4 text-xs text-muted-foreground text-center">
          Demo: sign up as Admin to seed and manage data.
        </div>
      </div>
    </div>
  );
}
