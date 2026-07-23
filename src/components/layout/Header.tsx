import { Bell, Menu as MenuIcon, Settings, X } from "lucide-react";
import { useAuth } from "@/lib/auth";

interface Props {
  title: string;
  onMenu: () => void;
  drawerOpen: boolean;
}

export function Header({ title, onMenu, drawerOpen }: Props) {
  const { profile } = useAuth();
  return (
    <header className="sticky top-0 z-30 bg-[color:var(--teal)] text-white">
      <div className="flex items-stretch gap-2 p-2">
        <button
          onClick={onMenu}
          className={`flex items-center gap-2 rounded-md px-4 py-2 font-medium text-white transition-colors ${
            drawerOpen ? "bg-red-600" : "bg-[color:var(--brand-green)]"
          }`}
        >
          {drawerOpen ? <X size={20} /> : <MenuIcon size={20} />}
          {drawerOpen ? "Close" : "Menu"}
        </button>
        <div className="flex flex-1 items-center px-2 text-base truncate">{title}</div>
        <button className="relative flex items-center rounded-md bg-[color:var(--teal-dark)] px-4 py-2">
          <Bell size={20} />
          <span className="absolute -top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[color:var(--brand-green)] px-1 text-xs font-semibold">
            0
          </span>
        </button>
        <button className="flex items-center gap-2 rounded-md bg-[color:var(--teal-dark)] px-3 py-2">
          <Settings size={18} />
          <span className="text-sm font-medium truncate max-w-24">{profile?.roll_number ?? "—"}</span>
          <div className="ml-1 h-8 w-8 shrink-0 overflow-hidden rounded-full bg-white/20">
            {profile?.photo_url ? (
              <img src={profile.photo_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs">
                {profile?.name?.[0] ?? "?"}
              </div>
            )}
          </div>
        </button>
      </div>
    </header>
  );
}
