import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Copy, Sparkles, Briefcase, Brain, MessageSquare, Trophy } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Shimmer } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/resume")({
  head: () => ({ meta: [{ title: "AI Resume — ArguMind AI" }] }),
  component: ResumePage,
});

type Stats = {
  name: string;
  email: string;
  level: number;
  xp: number;
  debates: number;
  avgScore: number;
  logic: number;
  communication: number;
  accuracy: number;
  certificates: string[];
};

function ResumePage() {
  const { user } = Route.useRouteContext();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: profile }, { data: debates }] = await Promise.all([
        supabase.from("profiles").select("display_name, xp, level").eq("id", user.id).maybeSingle(),
        supabase.from("debates").select("overall_score, logic_score, communication_score, accuracy_score").eq("user_id", user.id).eq("status", "completed"),
      ]);
      const arr = debates ?? [];
      const avg = (k: "overall_score" | "logic_score" | "communication_score" | "accuracy_score") =>
        arr.length ? Math.round(arr.reduce((s, d) => s + ((d[k] as number) ?? 0), 0) / arr.length) : 0;
      const certs: string[] = [];
      if (arr.length >= 1) certs.push("Debate Completion");
      if (arr.length >= 3) certs.push("Communication Improvement");
      if (avg("logic_score") >= 75) certs.push("Logic Mastery");
      setStats({
        name: profile?.display_name ?? user.email?.split("@")[0] ?? "Speaker",
        email: user.email ?? "",
        level: profile?.level ?? 1,
        xp: profile?.xp ?? 0,
        debates: arr.length,
        avgScore: avg("overall_score"),
        logic: avg("logic_score"),
        communication: avg("communication_score"),
        accuracy: avg("accuracy_score"),
        certificates: certs,
      });
    })();
  }, [user.id, user.email]);

  const summary = stats ? `${stats.name} is a Level ${stats.level} communicator on ArguMind AI with ${stats.debates} AI-judged debates and an average score of ${stats.avgScore}/100. Strengths: structured reasoning (${stats.logic}), persuasive delivery (${stats.communication}), and factual accuracy (${stats.accuracy}).` : "";

  function copyResume() {
    if (!stats) return;
    const text = [
      `${stats.name}`,
      stats.email,
      "",
      "PROFESSIONAL SUMMARY",
      summary,
      "",
      "COMMUNICATION SKILLS",
      `• Logic & Reasoning: ${stats.logic}/100`,
      `• Persuasion & Clarity: ${stats.communication}/100`,
      `• Factual Accuracy: ${stats.accuracy}/100`,
      "",
      "DEBATE EXPERIENCE",
      `• ${stats.debates} AI-judged debates completed`,
      `• Average score ${stats.avgScore}/100`,
      `• ArguMind Level ${stats.level} · ${stats.xp} XP`,
      "",
      "CERTIFICATIONS",
      ...stats.certificates.map((c) => `• ${c} — ArguMind AI`),
    ].join("\n");
    navigator.clipboard.writeText(text);
    toast.success("Resume copied to clipboard");
  }

  return (
    <AppShell>
      <header>
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">AI Resume Builder</div>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          Your <span className="gradient-text">Communication Resume</span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          ATS-friendly. Generated live from your ArguMind training history.
        </p>
      </header>

      {!stats ? (
        <div className="space-y-3">
          <Shimmer className="h-24" /><Shimmer className="h-48" /><Shimmer className="h-32" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => toast.success("Resume PDF downloaded (mock)")} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
              <Download className="mr-1 h-4 w-4" /> Download PDF
            </Button>
            <Button variant="outline" onClick={copyResume} className="rounded-full">
              <Copy className="mr-1 h-4 w-4" /> Copy as text
            </Button>
          </div>

          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass mx-auto w-full max-w-3xl rounded-3xl p-8 shadow-soft"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="font-display text-3xl font-extrabold">{stats.name}</h2>
                <div className="mt-1 text-sm text-muted-foreground">{stats.email}</div>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <Sparkles className="h-3 w-3" /> ArguMind Level {stats.level} · {stats.xp} XP
                </div>
              </div>
              <FileText className="h-8 w-8 text-primary" />
            </div>

            <Section icon={Brain} title="Professional Summary">
              <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>
            </Section>

            <Section icon={MessageSquare} title="Communication Skills">
              <Skill label="Logic & Reasoning" value={stats.logic} />
              <Skill label="Persuasion & Clarity" value={stats.communication} />
              <Skill label="Factual Accuracy" value={stats.accuracy} />
            </Section>

            <Section icon={Briefcase} title="Debate Experience">
              <ul className="space-y-2 text-sm">
                <li>• {stats.debates} AI-judged debates completed</li>
                <li>• Average overall score: <span className="font-semibold text-foreground">{stats.avgScore}/100</span></li>
                <li>• Trained across multiple AI personalities (Oxford Professor, CEO, Lawyer, etc.)</li>
              </ul>
            </Section>

            <Section icon={Trophy} title="Certifications">
              {stats.certificates.length === 0 ? (
                <p className="text-sm text-muted-foreground">Complete debates to unlock AI certifications.</p>
              ) : (
                <ul className="space-y-1 text-sm">
                  {stats.certificates.map((c) => <li key={c}>• {c} — ArguMind AI</li>)}
                </ul>
              )}
            </Section>

            <Section icon={Sparkles} title="Communication DNA">
              <p className="text-sm text-muted-foreground">
                Logic {stats.logic} · Persuasion {stats.communication} · Accuracy {stats.accuracy} · Overall {stats.avgScore}
              </p>
            </Section>
          </motion.article>
        </>
      )}
    </AppShell>
  );
}

function Section({ icon: Icon, title, children }: { icon: typeof Brain; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="font-display text-sm font-bold uppercase tracking-widest">{title}</h3>
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Skill({ label, value }: { label: string; value: number }) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs"><span>{label}</span><span className="font-semibold">{value}/100</span></div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
        <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} className="h-full gradient-primary" />
      </div>
    </div>
  );
}
