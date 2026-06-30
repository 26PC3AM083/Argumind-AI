import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Award, Download, Share2, Linkedin, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Certificate, type CertificateData } from "@/components/certificate";
import { EmptyState, Shimmer } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/certificates")({
  head: () => ({ meta: [{ title: "Certificates — ArguMind AI" }] }),
  component: CertificatesPage,
});

type Milestone = {
  id: string;
  title: string;
  subtitle: string;
  unlocked: boolean;
  reason: string;
  score?: number;
};

function CertificatesPage() {
  const { user } = Route.useRouteContext();
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [active, setActive] = useState<Milestone | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: profile }, { data: debates }, { data: interviews }, { data: speeches }] = await Promise.all([
        supabase.from("profiles").select("display_name, xp, level").eq("id", user.id).maybeSingle(),
        supabase.from("debates").select("overall_score, status, logic_score").eq("user_id", user.id).eq("status", "completed"),
        supabase.from("interview_sessions").select("overall_score, status").eq("user_id", user.id).eq("status", "completed"),
        supabase.from("speech_sessions").select("overall_score, status").eq("user_id", user.id).eq("status", "completed"),
      ]);
      const display = profile?.display_name ?? user.email?.split("@")[0] ?? "Speaker";
      const debatesArr = debates ?? [];
      const debateAvg = debatesArr.length
        ? Math.round(debatesArr.reduce((s, d) => s + (d.overall_score ?? 0), 0) / debatesArr.length)
        : 0;
      const logicAvg = debatesArr.length
        ? Math.round(debatesArr.reduce((s, d) => s + (d.logic_score ?? 0), 0) / debatesArr.length)
        : 0;
      const interviewAvg = (interviews ?? []).length
        ? Math.round((interviews ?? []).reduce((s, d) => s + (d.overall_score ?? 0), 0) / (interviews ?? []).length)
        : 0;
      const speechAvg = (speeches ?? []).length
        ? Math.round((speeches ?? []).reduce((s, d) => s + (d.overall_score ?? 0), 0) / (speeches ?? []).length)
        : 0;

      setName(display);
      setMilestones([
        {
          id: "debate-completion",
          title: "Debate Completion",
          subtitle: "Awarded for completing AI-judged debates with measurable improvement.",
          unlocked: debatesArr.length >= 1,
          reason: "Complete 1 debate",
          score: debateAvg || undefined,
        },
        {
          id: "communication-improvement",
          title: "Communication Improvement",
          subtitle: "Recognized for sustained growth across multiple sessions.",
          unlocked: debatesArr.length >= 3,
          reason: "Complete 3 debates",
          score: debateAvg || undefined,
        },
        {
          id: "logic-mastery",
          title: "Logic Mastery",
          subtitle: "Demonstrated rigorous reasoning under AI Judge evaluation.",
          unlocked: logicAvg >= 75,
          reason: "Average logic score ≥ 75",
          score: logicAvg || undefined,
        },
        {
          id: "public-speaking",
          title: "Public Speaking Excellence",
          subtitle: "For commanding presence and clarity in simulated audiences.",
          unlocked: (speeches ?? []).length >= 1,
          reason: "Finish 1 public speaking session",
          score: speechAvg || undefined,
        },
        {
          id: "interview-excellence",
          title: "Interview Excellence",
          subtitle: "Composure and structured answers across mock interviews.",
          unlocked: (interviews ?? []).length >= 1,
          reason: "Finish 1 mock interview",
          score: interviewAvg || undefined,
        },
      ]);
      setLoading(false);
    })();
  }, [user.id, user.email]);

  const certData = (m: Milestone): CertificateData => ({
    recipient: name,
    title: m.title,
    subtitle: m.subtitle,
    score: m.score,
    date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    serial: `AM-${user.id.slice(0, 6).toUpperCase()}-${m.id.slice(0, 3).toUpperCase()}`,
  });

  return (
    <AppShell>
      <header>
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Certificates</div>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          Your <span className="gradient-text">AI-verified</span> achievements
        </h1>
        <p className="mt-2 text-muted-foreground">
          Earn certificates as you train. Each one is signed by ArguMind AI and includes a verification code.
        </p>
      </header>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => <Shimmer key={i} className="h-48" />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {milestones.map((m, i) => (
            <motion.button
              key={m.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => m.unlocked ? setActive(m) : toast.info(`Locked — ${m.reason}`)}
              className={`glass group relative overflow-hidden rounded-3xl p-5 text-left shadow-soft transition-shadow hover:shadow-glow ${m.unlocked ? "" : "opacity-60"}`}
            >
              <div className="flex items-start justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-xl gradient-primary shadow-glow">
                  <Award className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${m.unlocked ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                  {m.unlocked ? "Unlocked" : "Locked"}
                </span>
              </div>
              <div className="mt-4 font-display text-lg font-bold">{m.title}</div>
              <div className="mt-1 text-xs text-muted-foreground line-clamp-2">{m.subtitle}</div>
              <div className="mt-3 text-xs font-medium text-primary">
                {m.unlocked ? "Tap to view certificate" : m.reason}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {!loading && milestones.every((m) => !m.unlocked) && (
        <EmptyState
          icon={Sparkles}
          title="No certificates yet"
          message="Complete your first debate to unlock your first AI-signed certificate."
          ctaLabel="Start a debate"
          ctaTo="/debate"
        />
      )}

      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-md"
          onClick={() => setActive(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl">
            <Certificate data={certData(active)} />
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button onClick={() => toast.success("Certificate PDF downloaded (mock)")} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
                <Download className="mr-1 h-4 w-4" /> Download PDF
              </Button>
              <Button variant="outline" onClick={() => toast.success("Share image generated (mock)")} className="rounded-full">
                <Share2 className="mr-1 h-4 w-4" /> Share Image
              </Button>
              <Button variant="outline" onClick={() => toast.success("Shared to LinkedIn (mock)")} className="rounded-full">
                <Linkedin className="mr-1 h-4 w-4" /> Post to LinkedIn
              </Button>
              <Button variant="ghost" onClick={() => setActive(null)} className="rounded-full">Close</Button>
            </div>
          </div>
        </motion.div>
      )}
    </AppShell>
  );
}
