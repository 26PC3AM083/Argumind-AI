import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { ArrowRight, Users, Cpu, MessageCircle, Rocket, Briefcase } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { INTERVIEW_MODES, type InterviewModeId } from "@/lib/interview-constants";
import { createInterview, listInterviews } from "@/lib/interview.functions";
import { useQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/interview/")({
  head: () => ({ meta: [{ title: "Interview Coach — ArguMind AI" }] }),
  component: InterviewIndex,
});

const ICONS = { Users, Cpu, MessageCircle, Rocket } as const;

function InterviewIndex() {
  const navigate = useNavigate();
  const create = useServerFn(createInterview);
  const list = useServerFn(listInterviews);
  const [mode, setMode] = useState<InterviewModeId>("hr");
  const [roleTarget, setRoleTarget] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: history } = useQuery({ queryKey: ["interviews"], queryFn: () => list() });

  async function start() {
    setLoading(true);
    try {
      const { id } = await create({ data: { mode, roleTarget: roleTarget.trim() || undefined } });
      navigate({ to: "/interview/$interviewId", params: { interviewId: id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-6 shadow-soft sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Interview Coach</div>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Get interview-ready.</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">Pick a format. AI plays the interviewer — asks follow-ups, challenges weak answers, and scores you at the end.</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {INTERVIEW_MODES.map((m) => {
            const Icon = ICONS[m.icon as keyof typeof ICONS];
            return (
              <button
                key={m.id} onClick={() => setMode(m.id)}
                className={`rounded-2xl border p-4 text-left transition ${mode === m.id ? "border-primary bg-primary/5 shadow-glow" : "glass hover:bg-accent"}`}
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl gradient-primary shadow-glow">
                    <Icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="font-semibold">{m.label}</div>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">{m.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <label className="text-sm font-medium">Target role (optional)</label>
          <Input value={roleTarget} onChange={(e) => setRoleTarget(e.target.value)} placeholder="e.g. Senior Frontend Engineer at Stripe" className="mt-2 h-12 rounded-xl bg-background/60" />
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={start} disabled={loading} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
            {loading ? "Starting…" : "Begin interview"} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </motion.section>

      <section className="glass rounded-3xl p-6 shadow-soft">
        <h3 className="font-display text-lg font-bold">Past interviews</h3>
        {!history || history.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No interviews yet. Start one above.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {history.map((h) => (
              <button
                key={h.id} onClick={() => navigate({ to: "/interview/$interviewId", params: { interviewId: h.id } })}
                className="flex w-full items-center justify-between rounded-xl border bg-background/40 p-3 text-left hover:bg-accent/40"
              >
                <div className="flex items-center gap-3">
                  <Briefcase className="h-4 w-4 text-primary" />
                  <div>
                    <div className="text-sm font-medium capitalize">{h.mode} interview</div>
                    <div className="text-xs text-muted-foreground">{h.role_target ?? "—"} · {new Date(h.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="text-sm font-semibold gradient-text">{h.overall_score ?? "—"}</div>
              </button>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
