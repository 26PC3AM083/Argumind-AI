import { Link, useLocation } from "@tanstack/react-router";
import {
  Brain, Home, MessageSquare, Swords, Briefcase, Mic, Flame, Trophy,
  TrendingUp, Map, History, LogOut, Award, FileText, ShieldCheck, Presentation, Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/debate", label: "New Debate", icon: MessageSquare },
  { to: "/arena", label: "Arena", icon: Swords },
  { to: "/interview", label: "Interview", icon: Briefcase },
  { to: "/speech", label: "Speech Lab", icon: Mic },
  { to: "/challenges", label: "Daily Challenge", icon: Flame },
  { to: "/achievements", label: "Achievements", icon: Trophy },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/path", label: "Learning Path", icon: Map },
  { to: "/certificates", label: "Certificates", icon: Award },
  { to: "/resume", label: "AI Resume", icon: FileText },
  { to: "/summary", label: "Achievements Hub", icon: Sparkles },
  { to: "/history", label: "History", icon: History },
  { to: "/demo", label: "Demo Mode", icon: Presentation },
  { to: "/admin", label: "Admin", icon: ShieldCheck },
] as const;

export function AppSidebar() {
  const loc = useLocation();
  const navigate = useNavigate();
  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  }
  return (
    <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-64 shrink-0 flex-col lg:flex">
      <div className="glass-strong flex h-full flex-col rounded-3xl p-4 shadow-soft">
        <Link to="/dashboard" className="flex items-center gap-2 px-2 py-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow">
            <Brain className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-bold">
            ArguMind <span className="gradient-text">AI</span>
          </span>
        </Link>
        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
          {items.map((it) => {
            const active = loc.pathname === it.to || loc.pathname.startsWith(it.to + "/");
            return (
              <Link
                key={it.to}
                to={it.to as never}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "gradient-primary text-primary-foreground shadow-glow"
                    : "text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                <it.icon className="h-4 w-4" />
                {it.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={signOut}
          className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </aside>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen gradient-hero">
      <div className="mx-auto flex max-w-[1400px] gap-6 p-4 md:p-6">
        <AppSidebar />
        <main className="min-w-0 flex-1 space-y-6">{children}</main>
      </div>
    </div>
  );
}
