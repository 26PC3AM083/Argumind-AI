import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { AppShell } from "@/components/app-sidebar";
import { Progress } from "@/components/ui/progress";
import { getGamificationSummary, getXpHistory, getDebateInsights } from "@/lib/gamification.functions";
import { TrendingUp, Sparkles, Flame, Trophy } from "lucide-react";
import { levelTitle } from "@/lib/arena-constants";

export const Route = createFileRoute("/_authenticated/progress")({
  head: () => ({ meta: [{ title: "Progress — ArguMind AI" }] }),
  component: ProgressPage,
});

type EvalShape = { mind_mirror?: { analytical?: number; emotional?: number; creative?: number; reactive?: number } };

function ProgressPage() {
  const sumFn = useServerFn(getGamificationSummary);
  const xpFn = useServerFn(getXpHistory);
  const insFn = useServerFn(getDebateInsights);
  const { data: gam } = useQuery({ queryKey: ["gamification"], queryFn: () => sumFn() });
  const { data: xp } = useQuery({ queryKey: ["xp-history"], queryFn: () => xpFn() });
  const { data: ins } = useQuery({ queryKey: ["insights"], queryFn: () => insFn() });

  const xpSeries = (() => {
    if (!xp) return [] as { day: string; xp: number; cumulative: number }[];
    const byDay = new Map<string, number>();
    for (const e of xp) {
      const d = new Date(e.created_at).toLocaleDateString();
      byDay.set(d, (byDay.get(d) ?? 0) + e.amount);
    }
    let cum = 0;
    return Array.from(byDay.entries()).map(([day, amount]) => { cum += amount; return { day, xp: amount, cumulative: cum }; });
  })();

  const skillSeries = (ins?.debates ?? []).map((d, i) => ({
    n: `#${i + 1}`,
    logic: d.logic_score ?? 0,
    communication: d.communication_score ?? 0,
    accuracy: d.accuracy_score ?? 0,
  }));

  const lastEval = (ins?.debates ?? []).slice(-1)[0]?.evaluation as EvalShape | undefined;
  const dna = lastEval?.mind_mirror
    ? [
        { axis: "Analytical", v: lastEval.mind_mirror.analytical ?? 0 },
        { axis: "Emotional", v: lastEval.mind_mirror.emotional ?? 0 },
        { axis: "Creative", v: lastEval.mind_mirror.creative ?? 0 },
        { axis: "Reactive", v: lastEval.mind_mirror.reactive ?? 0 },
      ]
    : [];

  const lvl = gam?.profile.level ?? 1;
  const xpVal = gam?.profile.xp ?? 0;
  const xpToNext = 200;
  const xpProgress = ((xpVal % xpToNext) / xpToNext) * 100;

  return (
    <AppShell>
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-6 shadow-soft sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Progress</div>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Level {lvl} · {levelTitle(lvl)}</h1>
        <Progress value={xpProgress} className="mt-4 h-3" />
        <p className="mt-2 text-sm text-muted-foreground">{xpVal % xpToNext}/{xpToNext} XP to Level {lvl + 1}</p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Sparkles} label="Total XP" value={xpVal} />
          <Stat icon={Flame} label="Streak" value={gam?.profile.streak ?? 0} />
          <Stat icon={Trophy} label="Win rate" value={`${ins?.winRate ?? 0}%`} />
          <Stat icon={TrendingUp} label="Velocity" value={`${(ins?.velocity ?? 0) >= 0 ? "+" : ""}${ins?.velocity ?? 0}`} />
        </div>
      </motion.section>

      <section className="glass rounded-3xl p-6 shadow-soft">
        <h3 className="font-display text-lg font-bold">XP Growth (30 days)</h3>
        {xpSeries.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No XP yet. Complete a debate to start the graph.</p>
        ) : (
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={xpSeries}>
                <defs>
                  <linearGradient id="xpFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" hide />
                <YAxis hide />
                <Tooltip />
                <Area dataKey="cumulative" stroke="hsl(var(--primary))" fill="url(#xpFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="glass rounded-3xl p-6 shadow-soft">
          <h3 className="font-display text-lg font-bold">Skill evolution</h3>
          {skillSeries.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No completed debates yet.</p>
          ) : (
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={skillSeries}>
                  <XAxis dataKey="n" hide />
                  <YAxis domain={[0, 100]} hide />
                  <Tooltip />
                  <Line dataKey="logic" stroke="#6366f1" strokeWidth={2} dot={false} />
                  <Line dataKey="communication" stroke="#ec4899" strokeWidth={2} dot={false} />
                  <Line dataKey="accuracy" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
            <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-indigo-500" />Logic</span>
            <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-pink-500" />Communication</span>
            <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" />Accuracy</span>
          </div>
        </section>

        <section className="glass rounded-3xl p-6 shadow-soft">
          <h3 className="font-display text-lg font-bold">Communication DNA (latest)</h3>
          {dna.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Complete a debate to see your thinking profile.</p>
          ) : (
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={dna}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} />
                  <Radar dataKey="v" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.35} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string | number }) {
  return (
    <div className="glass rounded-2xl p-4 text-center shadow-soft">
      <Icon className="mx-auto h-4 w-4 text-primary" />
      <div className="mt-1 gradient-text font-display text-xl font-extrabold">{value}</div>
      <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
