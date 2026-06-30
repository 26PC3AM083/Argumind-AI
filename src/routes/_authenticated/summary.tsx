import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Sparkles, TrendingUp, Award, MessageSquare, ArrowRight, Flame } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Shimmer, EmptyState } from "@/components/empty-state";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";

export const Route = createFileRoute("/_authenticated/summary")({
  head: () => ({ meta: [{ title: "Achievement Summary — ArguMind AI" }] }),
  component: SummaryPage,
});

type Data = {
  name: string;
  xp: number;
  level: number;
  streak: number;
  debates: { date: string; score: number }[];
  dna: { skill: string; value: number }[];
  certificates: string[];
};

function SummaryPage() {
  const { user } = Route.useRouteContext();
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: profile }, { data: debates }, { data: streak }] = await Promise.all([
        supabase.from("profiles").select("display_name, xp, level").eq("id", user.id).maybeSingle(),
        supabase.from("debates").select("created_at, overall_score, logic_score, communication_score, accuracy_score").eq("user_id", user.id).eq("status", "completed").order("created_at", { ascending: true }),
        supabase.from("streaks").select("current_streak").eq("user_id", user.id).maybeSingle(),
      ]);
      const arr = debates ?? [];
      const avg = (k: "logic_score" | "communication_score" | "accuracy_score") =>
        arr.length ? Math.round(arr.reduce((s, d) => s + ((d[k] as number) ?? 0), 0) / arr.length) : 0;
      const certs: string[] = [];
      if (arr.length >= 1) certs.push("Debate Completion");
      if (arr.length >= 3) certs.push("Communication Improvement");
      if (avg("logic_score") >= 75) certs.push("Logic Mastery");

      setData({
        name: profile?.display_name ?? user.email?.split("@")[0] ?? "Speaker",
        xp: profile?.xp ?? 0,
        level: profile?.level ?? 1,
        streak: streak?.current_streak ?? 0,
        debates: arr.map((d, i) => ({ date: `#${i + 1}`, score: d.overall_score ?? 0 })),
        dna: [
          { skill: "Logic", value: avg("logic_score") },
          { skill: "Communication", value: avg("communication_score") },
          { skill: "Accuracy", value: avg("accuracy_score") },
          { skill: "Persuasion", value: Math.round((avg("communication_score") + avg("logic_score")) / 2) },
          { skill: "Confidence", value: Math.min(100, 40 + arr.length * 6) },
        ],
        certificates: certs,
      });
    })();
  }, [user.id, user.email]);

  if (!data) return <AppShell><Shimmer className="h-64" /></AppShell>;

  const aiSummary = data.debates.length === 0
    ? `${data.name}, your journey starts now. Run your first debate to unlock your Communication DNA.`
    : `${data.name}, you're a Level ${data.level} communicator with ${data.xp} XP across ${data.debates.length} debates. Your strongest skill is ${[...data.dna].sort((a,b)=>b.value-a.value)[0].skill}. Keep your ${data.streak}-day streak alive to reach the next rank.`;

  return (
    <AppShell>
      <header>
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Final Summary</div>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          Your <span className="gradient-text">Achievement Dashboard</span>
        </h1>
        <p className="mt-2 text-muted-foreground">Everything you've built on ArguMind AI in one place.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Sparkles} label="Total XP" value={data.xp.toLocaleString()} />
        <Stat icon={MessageSquare} label="Total Debates" value={data.debates.length.toString()} />
        <Stat icon={Flame} label="Streak" value={`${data.streak} days`} />
        <Stat icon={Award} label="Certificates" value={data.certificates.length.toString()} />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6 shadow-soft">
          <h3 className="font-display text-lg font-bold">Skill Growth</h3>
          <div className="mt-4 h-64">
            {data.debates.length === 0 ? (
              <EmptyState icon={TrendingUp} title="No debates yet" description="Run a debate to start your growth curve." cta={{ label: "Start a debate", to: "/debate" }} />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.debates}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: 12 }} />
                  <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass rounded-3xl p-6 shadow-soft">
          <h3 className="font-display text-lg font-bold">Communication DNA Evolution</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data.dna}>
                <PolarGrid />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="DNA" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.45} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </section>

      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-8 shadow-soft">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          <Sparkles className="h-3 w-3" /> AI-Generated Summary
        </div>
        <p className="mt-4 max-w-3xl font-display text-2xl font-bold leading-snug">{aiSummary}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild className="rounded-full gradient-primary text-primary-foreground shadow-glow">
            <Link to="/certificates">View Certificates <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/resume">Generate Resume</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/demo">Open Demo Mode</Link>
          </Button>
        </div>
      </motion.section>

      <section className="glass rounded-3xl p-6 shadow-soft">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-primary" />
          <h3 className="font-display text-lg font-bold">Certificates Earned</h3>
        </div>
        {data.certificates.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Complete more sessions to unlock AI-verified certificates.</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {data.certificates.map((c) => (
              <span key={c} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{c}</span>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Sparkles; label: string; value: string }) {
  return (
    <motion.div whileHover={{ y: -4 }} className="glass rounded-3xl p-5 shadow-soft transition-shadow hover:shadow-glow">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow">
          <Icon className="h-4 w-4 text-primary-foreground" />
        </div>
      </div>
      <div className="mt-3 font-display text-3xl font-extrabold gradient-text">{value}</div>
    </motion.div>
  );
}
