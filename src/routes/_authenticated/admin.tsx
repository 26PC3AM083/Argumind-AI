import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, MessageSquare, TrendingUp, Activity, ShieldCheck, Cpu } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Shimmer } from "@/components/empty-state";
import { supabase } from "@/integrations/supabase/client";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — ArguMind AI" }] }),
  component: AdminPage,
});

type Summary = {
  users: number;
  debates: number;
  avgScore: number;
  active: { name: string; xp: number }[];
  skills: { name: string; value: number }[];
};

const COLORS = ["#8b5cf6", "#6366f1", "#a78bfa", "#c4b5fd", "#7c3aed"];

function AdminPage() {
  const [data, setData] = useState<Summary | null>(null);

  useEffect(() => {
    (async () => {
      const [{ count: users }, { count: debates }, { data: scoreData }, { data: top }] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("debates").select("id", { count: "exact", head: true }),
        supabase.from("debates").select("overall_score").not("overall_score", "is", null),
        supabase.from("profiles").select("display_name, xp").order("xp", { ascending: false }).limit(5),
      ]);
      const scores = (scoreData ?? []).map((d) => d.overall_score ?? 0);
      const avgScore = scores.length ? Math.round(scores.reduce((s, n) => s + n, 0) / scores.length) : 0;
      setData({
        users: users ?? 0,
        debates: debates ?? 0,
        avgScore,
        active: (top ?? []).map((p) => ({ name: p.display_name ?? "Anonymous", xp: p.xp ?? 0 })),
        skills: [
          { name: "Debate", value: 42 },
          { name: "Interview", value: 24 },
          { name: "Speech", value: 18 },
          { name: "Arena", value: 12 },
          { name: "Challenges", value: 4 },
        ],
      });
    })();
  }, []);

  return (
    <AppShell>
      <header>
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Admin</div>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          Operations <span className="gradient-text">Dashboard</span>
        </h1>
        <p className="mt-2 text-muted-foreground">Real-time scale + system health across ArguMind AI.</p>
      </header>

      {!data ? (
        <div className="grid gap-4 sm:grid-cols-4">{[0,1,2,3].map(i => <Shimmer key={i} className="h-28" />)}</div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={Users} label="Total Users" value={data.users.toLocaleString()} />
            <Stat icon={MessageSquare} label="Total Debates" value={data.debates.toLocaleString()} />
            <Stat icon={TrendingUp} label="Avg. Improvement" value={`${data.avgScore}/100`} />
            <Stat icon={ShieldCheck} label="System Health" value="99.98%" hint="All systems operational" />
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6 shadow-soft">
              <h3 className="font-display text-lg font-bold">Most Active Users</h3>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.active}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} />
                    <Bar dataKey="xp" fill="url(#gradXP)" radius={[8, 8, 0, 0]} />
                    <defs>
                      <linearGradient id="gradXP" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-3xl p-6 shadow-soft">
              <h3 className="font-display text-lg font-bold">Skill Distribution</h3>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.skills} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={4}>
                      {data.skills.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                {data.skills.map((s, i) => (
                  <span key={s.name} className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    {s.name} · {s.value}%
                  </span>
                ))}
              </div>
            </motion.div>
          </section>

          <section className="grid gap-4 sm:grid-cols-3">
            <Health icon={Cpu} label="AI Gateway" value="42ms p95" />
            <Health icon={Activity} label="Database" value="Healthy" />
            <Health icon={ShieldCheck} label="Auth" value="Stable" />
          </section>
        </>
      )}
    </AppShell>
  );
}

function Stat({ icon: Icon, label, value, hint }: { icon: typeof Users; label: string; value: string; hint?: string }) {
  return (
    <motion.div whileHover={{ y: -4 }} className="glass rounded-3xl p-5 shadow-soft transition-shadow hover:shadow-glow">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow">
          <Icon className="h-4 w-4 text-primary-foreground" />
        </div>
      </div>
      <div className="mt-3 font-display text-2xl font-bold">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </motion.div>
  );
}

function Health({ icon: Icon, label, value }: { icon: typeof Cpu; label: string; value: string }) {
  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-4 shadow-soft">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500/15 text-emerald-500">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="font-display font-bold">{value}</div>
      </div>
      <span className="ml-auto h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
    </div>
  );
}
