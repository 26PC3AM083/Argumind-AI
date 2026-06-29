import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { Trophy, Sparkles, Flame, Star, Brain, Crown, Gem, Briefcase, Mic, Shield, Lock } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Progress } from "@/components/ui/progress";
import { getGamificationSummary } from "@/lib/gamification.functions";

export const Route = createFileRoute("/_authenticated/achievements")({
  head: () => ({ meta: [{ title: "Achievements — ArguMind AI" }] }),
  component: Achievements,
});

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  trophy: Trophy, sparkles: Sparkles, flame: Flame, star: Star, brain: Brain,
  crown: Crown, gem: Gem, briefcase: Briefcase, mic: Mic, shield: Shield,
};

function Achievements() {
  const getFn = useServerFn(getGamificationSummary);
  const { data } = useQuery({ queryKey: ["gamification"], queryFn: () => getFn() });
  const unlockedCodes = new Set((data?.unlocked ?? []).map((u) => u.code));
  const items = data?.achievements ?? [];

  return (
    <AppShell>
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-6 shadow-soft sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Achievements</div>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{unlockedCodes.size} of {items.length} unlocked</h1>
        <Progress value={items.length ? Math.round((unlockedCodes.size / items.length) * 100) : 0} className="mt-4 h-3" />
      </motion.section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((a, i) => {
          const Icon = ICONS[a.icon] ?? Trophy;
          const unlocked = unlockedCodes.has(a.code);
          return (
            <motion.div
              key={a.code}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`glass rounded-2xl p-5 shadow-soft ${unlocked ? "" : "opacity-60"}`}
            >
              <div className="flex items-start gap-3">
                <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${unlocked ? "gradient-primary shadow-glow" : "bg-muted"}`}>
                  {unlocked ? <Icon className="h-6 w-6 text-primary-foreground" /> : <Lock className="h-5 w-5 text-muted-foreground" />}
                </div>
                <div className="min-w-0">
                  <div className="font-display text-lg font-bold">{a.title}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{a.description}</div>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full glass px-2 py-0.5 text-[11px] font-medium">
                    <Sparkles className="h-3 w-3" /> +{a.xp_reward} XP
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </section>
    </AppShell>
  );
}
