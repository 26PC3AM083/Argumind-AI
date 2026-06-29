import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { Flame, Sparkles, Check, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getTodayChallenge, completeChallenge } from "@/lib/challenges.functions";
import { createDebate } from "@/lib/debates.functions";

export const Route = createFileRoute("/_authenticated/challenges")({
  head: () => ({ meta: [{ title: "Daily Challenge — ArguMind AI" }] }),
  component: Challenges,
});

function Challenges() {
  const navigate = useNavigate();
  const getFn = useServerFn(getTodayChallenge);
  const completeFn = useServerFn(completeChallenge);
  const createFn = useServerFn(createDebate);
  const { data, isLoading, refetch } = useQuery({ queryKey: ["today-challenge"], queryFn: () => getFn() });

  async function takeOn() {
    const ch = data?.challenge;
    if (!ch) return;
    try {
      const { id } = await createFn({
        data: {
          topic: ch.topic,
          category: ch.category,
          difficulty: "intermediate",
          personality: "professor",
          mode: "practice",
        },
      });
      await completeFn({ data: { challengeId: ch.id } });
      toast.success("+50 XP for taking on today's challenge");
      await refetch();
      navigate({ to: "/debate/$debateId", params: { debateId: id } });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <AppShell>
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-6 shadow-soft sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary"><Flame className="h-4 w-4" /> Today's Challenge</div>
        {isLoading || !data || !data.challenge ? (
          <div className="mt-4 h-24 animate-pulse rounded-2xl bg-muted/60" />
        ) : (
          <>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{data.challenge.topic}</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">{data.challenge.prompt}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="rounded-full glass px-3 py-1 text-xs font-medium">{data.challenge.category}</span>
              <span className="inline-flex items-center gap-1 rounded-full glass px-3 py-1 text-xs font-medium"><Sparkles className="h-3 w-3" /> +{data.challenge.xp_bonus} XP</span>
              {data.completed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600">
                  <Check className="h-3 w-3" /> Completed
                </span>
              )}
            </div>
            <div className="mt-6">
              <Button onClick={takeOn} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
                {data.completed ? "Run it again" : "Take it on"} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </motion.section>
    </AppShell>
  );
}
