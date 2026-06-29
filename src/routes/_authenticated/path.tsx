import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { Map as MapIcon, Check, ArrowRight, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getOrGenerateLearningPath, advanceWeek } from "@/lib/learning-path.functions";

type Week = { week: number; title: string; focus: string; objectives: string[]; practice: string[] };

export const Route = createFileRoute("/_authenticated/path")({
  head: () => ({ meta: [{ title: "Learning Path — ArguMind AI" }] }),
  component: PathPage,
});

function PathPage() {
  const getFn = useServerFn(getOrGenerateLearningPath);
  const advFn = useServerFn(advanceWeek);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["learning-path"],
    queryFn: () => getFn({ data: { regenerate: false } }),
  });

  async function regen() {
    await getFn({ data: { regenerate: true } });
    await qc.invalidateQueries({ queryKey: ["learning-path"] });
    toast.success("New plan generated");
  }
  async function next() {
    await advFn({ data: {} });
    await qc.invalidateQueries({ queryKey: ["learning-path"] });
    toast.success("Onward to next week");
  }

  const weeks: Week[] = ((data?.week_plan as { weeks?: Week[] } | undefined)?.weeks) ?? [];
  const current = data?.current_week ?? 1;

  return (
    <AppShell>
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-6 shadow-soft sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary"><MapIcon className="h-4 w-4" /> Personalized Path</div>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Your 5-Week Roadmap</h1>
          </div>
          <Button onClick={regen} variant="outline" size="sm" className="rounded-full"><RefreshCw className="h-3.5 w-3.5" /> Regenerate</Button>
        </div>
        {isLoading && <div className="mt-4 h-32 animate-pulse rounded-2xl bg-muted/60" />}
      </motion.section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {weeks.map((w) => {
          const done = w.week < current;
          const active = w.week === current;
          return (
            <motion.div key={w.week} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: w.week * 0.05 }}
              className={`glass rounded-3xl p-6 shadow-soft ${active ? "ring-2 ring-primary" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Week {w.week}</div>
                {done && <Check className="h-4 w-4 text-emerald-500" />}
              </div>
              <h3 className="mt-2 font-display text-xl font-bold">{w.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{w.focus}</p>
              <div className="mt-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-primary">Objectives</div>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{w.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul>
              </div>
              <div className="mt-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-primary">Practice</div>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{w.practice.map((o, i) => <li key={i}>{o}</li>)}</ul>
              </div>
              {active && (
                <Button onClick={next} size="sm" className="mt-4 rounded-full gradient-primary text-primary-foreground shadow-glow">
                  Mark week complete <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              )}
            </motion.div>
          );
        })}
      </section>
    </AppShell>
  );
}
