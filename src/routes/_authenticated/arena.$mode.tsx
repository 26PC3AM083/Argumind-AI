import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { startArenaDebate } from "@/lib/arena.functions";
import { ARENA_MODES, type ArenaModeId } from "@/lib/arena-constants";
import { DIFFICULTIES } from "@/lib/debate-constants";

export const Route = createFileRoute("/_authenticated/arena/$mode")({
  component: ArenaStart,
});

function ArenaStart() {
  const { mode } = Route.useParams();
  const navigate = useNavigate();
  const start = useServerFn(startArenaDebate);
  const cfg = ARENA_MODES.find((m) => m.id === mode);
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<string>("intermediate");
  const [loading, setLoading] = useState(false);

  if (!cfg) {
    return <div className="grid min-h-screen place-items-center gradient-hero text-sm text-muted-foreground">Unknown mode.</div>;
  }

  async function go() {
    setLoading(true);
    try {
      const { id } = await start({
        data: {
          mode: mode as ArenaModeId,
          difficulty: difficulty as "beginner" | "intermediate" | "advanced" | "expert",
          topic: topic.trim() || undefined,
          round: 1,
        },
      });
      navigate({ to: "/debate/$debateId", params: { debateId: id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to start");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen gradient-hero px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/arena" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Arena
        </Link>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-8 shadow-soft">
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" /> {cfg.label}
          </div>
          <h1 className="font-display text-3xl font-bold">{cfg.label}</h1>
          <p className="mt-1 text-muted-foreground">{cfg.desc}</p>

          <div className="mt-6">
            <label className="text-sm font-medium">Topic (optional — we'll pick one if blank)</label>
            <Input
              value={topic} onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. AI will replace most teachers within 10 years"
              className="mt-2 h-12 rounded-xl bg-background/60"
            />
          </div>

          {mode !== "tournament" && mode !== "survival" && (
            <div className="mt-6">
              <label className="text-sm font-medium">Difficulty</label>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.id} onClick={() => setDifficulty(d.id)}
                    className={`rounded-2xl border p-4 text-left transition ${difficulty === d.id ? "border-primary bg-primary/5 shadow-glow" : "glass hover:bg-accent"}`}
                  >
                    <div className="font-semibold">{d.label}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{d.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(mode === "tournament" || mode === "survival") && (
            <p className="mt-4 text-sm text-muted-foreground">
              {mode === "tournament" ? "Opponent and difficulty are set by the bracket round." : "Difficulty rises each round you survive."}
            </p>
          )}

          {mode === "timed" && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-700 dark:text-amber-300">
              You'll have 60 seconds to answer each AI turn. Faster answers earn bonus XP.
            </div>
          )}

          <div className="mt-8 flex justify-end">
            <Button onClick={go} disabled={loading} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
              {loading ? "Starting…" : "Enter the arena"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
