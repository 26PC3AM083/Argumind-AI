import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Home,
  MessageSquare,
  TrendingUp,
  Trophy,
  Swords,
  Users,
  User as UserIcon,
  Settings,
  Sparkles,
  Flame,
  Target,
  Brain,
  ArrowRight,
  Play,
  LogOut,
  Quote,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — ArguMind AI" }] }),
  component: Dashboard,
});

type Profile = {
  display_name: string | null;
  xp: number;
  streak: number;
  level: number;
};
type Prefs = {
  focus_skill: string | null;
  confidence_level: string | null;
  onboarded: boolean;
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const skillLabels: Record<string, string> = {
  communication: "Communication",
  debating: "Debating",
  public_speaking: "Public Speaking",
  interview: "Interview Skills",
  leadership: "Leadership",
  critical_thinking: "Critical Thinking",
};

function Dashboard() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ data: p }, { data: pr }] = await Promise.all([
        supabase.from("profiles").select("display_name, xp, streak, level").eq("id", user.id).maybeSingle(),
        supabase.from("user_preferences").select("focus_skill, confidence_level, onboarded").eq("user_id", user.id).maybeSingle(),
      ]);
      if (cancelled) return;
      setProfile(p as Profile | null);
      setPrefs(pr as Prefs | null);
      setLoading(false);
      if (pr && !pr.onboarded) {
        navigate({ to: "/onboarding" as never });
      }
    })();
    return () => { cancelled = true; };
  }, [user.id, navigate]);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  }

  const name = profile?.display_name ?? user.email?.split("@")[0] ?? "there";
  const xp = profile?.xp ?? 0;
  const level = profile?.level ?? 1;
  const streak = profile?.streak ?? 0;
  const xpToNext = 500;
  const xpProgress = Math.min(100, (xp % xpToNext) / xpToNext * 100);

  return (
    <div className="min-h-screen gradient-mesh">
      <div className="mx-auto flex max-w-[1400px] gap-6 p-4 md:p-6">
        <Sidebar onSignOut={signOut} />

        <main className="min-w-0 flex-1 space-y-6">
          {/* Welcome */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-strong overflow-hidden rounded-3xl p-6 shadow-soft sm:p-8"
          >
            <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  {greeting()}
                </div>
                <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                  {greeting()}, <span className="gradient-text">{name}</span>
                </h1>
                <p className="mt-1 text-muted-foreground">
                  Welcome back to ArguMind AI. Your focus today:{" "}
                  <span className="font-medium text-foreground">
                    {skillLabels[prefs?.focus_skill ?? ""] ?? "Communication"}
                  </span>
                  .
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button className="rounded-full gradient-primary text-primary-foreground shadow-glow">
                    <Play className="mr-1 h-4 w-4" /> Start today's mission
                  </Button>
                  <Button variant="outline" className="rounded-full">
                    Browse topics <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-3 gap-3 sm:grid-cols-3 md:w-[340px]"
              >
                <StatChip icon={Flame} label="Streak" value={`${streak}d`} />
                <StatChip icon={Sparkles} label="XP" value={xp.toString()} />
                <StatChip icon={Trophy} label="Level" value={level.toString()} />
              </motion.div>
            </div>
          </motion.section>

          {/* Top cards */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <BigCard
              delay={0.05}
              icon={Target}
              label="Today's Challenge"
              value="Defend AI Ethics"
              hint="5 min · Debate"
            />
            <BigCard
              delay={0.1}
              icon={MessageSquare}
              label="Total Debates"
              value="0"
              hint="Get started today"
            />
            <BigCard
              delay={0.15}
              icon={TrendingUp}
              label="Avg. Score"
              value="—"
              hint="After first session"
            />
            <BigCard
              delay={0.2}
              icon={Trophy}
              label="Current Rank"
              value="Rookie"
              hint="Climb the arena"
            />
          </section>

          {/* XP + Skill */}
          <section className="grid gap-4 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="glass rounded-3xl p-6 shadow-soft lg:col-span-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                    XP Progress
                  </div>
                  <div className="mt-1 font-display text-2xl font-bold">
                    Level {level} · {xp % xpToNext}/{xpToNext} XP
                  </div>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-2xl gradient-primary shadow-glow">
                  <Sparkles className="h-5 w-5 text-primary-foreground" />
                </div>
              </div>
              <Progress value={xpProgress} className="mt-5 h-3" />
              <p className="mt-3 text-sm text-muted-foreground">
                Earn {xpToNext - (xp % xpToNext)} more XP to reach Level {level + 1}.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass rounded-3xl p-6 shadow-soft"
            >
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                AI Recommendation
              </div>
              <div className="mt-2 flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl gradient-primary shadow-glow">
                  <Brain className="h-5 w-5 text-primary-foreground" />
                </div>
                <p className="text-sm leading-relaxed">
                  Start with a 5-minute warm-up debate on a topic you care about. Small reps compound fast.
                </p>
              </div>
              <Button asChild className="mt-4 w-full rounded-full gradient-primary text-primary-foreground shadow-glow">
                <Link to="/debate">Start a debate</Link>
              </Button>
            </motion.div>
          </section>

          {/* Activity + Quote */}
          <section className="grid gap-4 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="glass rounded-3xl p-6 shadow-soft lg:col-span-2"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">Recent activity</h3>
                <Link to="/history" className="text-xs font-medium text-primary hover:underline">
                  See all
                </Link>
              </div>
              {loading ? (
                <div className="mt-6 space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-14 animate-pulse rounded-2xl bg-muted/60" />
                  ))}
                </div>
              ) : (
                <div className="mt-8 grid place-items-center text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl gradient-primary shadow-glow">
                    <Sparkles className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div className="mt-4 font-display text-lg font-semibold">No sessions yet</div>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Your debates, interviews and speaking sessions will appear here as you train.
                  </p>
                  <Button asChild className="mt-5 rounded-full gradient-primary text-primary-foreground shadow-glow">
                    <Link to="/debate">Start your first session</Link>
                  </Button>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass rounded-3xl p-6 shadow-soft"
            >
              <Quote className="h-6 w-6 text-primary" />
              <p className="mt-3 font-display text-lg leading-snug">
                "The single biggest problem in communication is the illusion that it has taken place."
              </p>
              <div className="mt-3 text-sm text-muted-foreground">— George Bernard Shaw</div>
            </motion.div>
          </section>
        </main>
      </div>
    </div>
  );
}

function StatChip({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="glass rounded-2xl p-3 text-center shadow-soft">
      <Icon className="mx-auto h-4 w-4 text-primary" />
      <div className="mt-1 gradient-text font-display text-xl font-extrabold">{value}</div>
      <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

function BigCard({
  icon: Icon,
  label,
  value,
  hint,
  delay = 0,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -4 }}
      className="glass rounded-3xl p-5 shadow-soft transition-shadow hover:shadow-glow"
    >
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow">
          <Icon className="h-4 w-4 text-primary-foreground" />
        </div>
      </div>
      <div className="mt-3 font-display text-2xl font-bold">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
    </motion.div>
  );
}

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/dashboard", label: "New Debate", icon: MessageSquare },
  { to: "/dashboard", label: "Progress", icon: TrendingUp },
  { to: "/dashboard", label: "Achievements", icon: Trophy },
  { to: "/dashboard", label: "Arena", icon: Swords },
  { to: "/dashboard", label: "Leaderboard", icon: Users },
  { to: "/dashboard", label: "Profile", icon: UserIcon },
  { to: "/dashboard", label: "Settings", icon: Settings },
];

function Sidebar({ onSignOut }: { onSignOut: () => void }) {
  return (
    <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-64 shrink-0 flex-col lg:flex">
      <div className="glass-strong flex h-full flex-col rounded-3xl p-4 shadow-soft">
        <Link to="/" className="flex items-center gap-2 px-2 py-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow">
            <Brain className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-bold">
            ArguMind <span className="gradient-text">AI</span>
          </span>
        </Link>

        <nav className="mt-6 flex-1 space-y-1">
          {navItems.map((item, i) => (
            <button
              key={i}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                i === 0
                  ? "gradient-primary text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:bg-accent/40 hover:text-foreground"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <button
          onClick={onSignOut}
          className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </aside>
  );
}
